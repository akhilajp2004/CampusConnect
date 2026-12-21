-- CampusConnect Lost & Found Portal - Safe Non-Destructive Migration
-- Fixes:
--   42703: column items.type does not exist (and any other missing columns)
--   42501: permission denied for table items (missing GRANTs / RLS policies)
--
-- Safe to run on an existing public.items table:
--   - Does NOT drop public.items
--   - Preserves all existing rows and existing id column type
--   - Safe to re-run (idempotent)

create extension if not exists pgcrypto;

-- 1. Create table only if it does not exist yet
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'lost',
  name text not null default 'Untitled Item',
  category text not null default 'Other',
  description text not null default 'No description provided.',
  location text not null default 'Campus',
  status text not null default 'lost',
  created_at timestamptz not null default now(),
  claimed_by text,
  claimed_contact text,
  claimed_at timestamptz
);

-- 2. Add any missing columns to an existing public.items table without dropping data
alter table public.items add column if not exists type text;
alter table public.items add column if not exists name text;
alter table public.items add column if not exists category text;
alter table public.items add column if not exists description text;
alter table public.items add column if not exists location text;
alter table public.items add column if not exists status text;
alter table public.items add column if not exists created_at timestamptz default now();
alter table public.items add column if not exists claimed_by text;
alter table public.items add column if not exists claimed_contact text;
alter table public.items add column if not exists claimed_at timestamptz;

-- 3. Backfill NULLs on pre-existing rows so they remain valid and visible in the UI
update public.items
set
  type = case
    when type in ('lost', 'found') then type
    when status in ('lost', 'found') then status
    when status = 'claimed' or claimed_by is not null or claimed_at is not null then 'found'
    else 'lost'
  end
where type is null or type not in ('lost', 'found');

update public.items
set
  status = case
    when status in ('lost', 'found', 'claimed') then status
    when claimed_by is not null and claimed_contact is not null then 'claimed'
    else type
  end
where status is null or status not in ('lost', 'found', 'claimed');

update public.items
set
  name = coalesce(nullif(btrim(name), ''), 'Untitled Item'),
  category = coalesce(nullif(btrim(category), ''), 'Other'),
  description = coalesce(nullif(btrim(description), ''), 'No description provided.'),
  location = coalesce(nullif(btrim(location), ''), 'Campus'),
  created_at = coalesce(created_at, now())
where
  name is null or btrim(name) = ''
  or category is null or btrim(category) = ''
  or description is null or btrim(description) = ''
  or location is null or btrim(location) = ''
  or created_at is null;

-- 4. Set safe defaults & NOT NULL constraints on required columns
alter table public.items alter column type set default 'lost';
alter table public.items alter column type set not null;

alter table public.items alter column name set not null;
alter table public.items alter column category set default 'Other';
alter table public.items alter column category set not null;
alter table public.items alter column description set not null;
alter table public.items alter column location set not null;

alter table public.items alter column status set default 'lost';
alter table public.items alter column status set not null;

alter table public.items alter column created_at set default now();
alter table public.items alter column created_at set not null;

-- 5. Add check constraints using NOT VALID so existing legacy rows are never rejected,
--    while all new inserts and updates are strictly validated.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'items_type_check' and conrelid = 'public.items'::regclass
  ) then
    alter table public.items
      add constraint items_type_check
      check (type in ('lost', 'found')) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'items_status_check' and conrelid = 'public.items'::regclass
  ) then
    alter table public.items
      add constraint items_status_check
      check (status in ('lost', 'found', 'claimed')) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'items_name_len_check' and conrelid = 'public.items'::regclass
  ) then
    alter table public.items
      add constraint items_name_len_check
      check (char_length(btrim(name)) between 3 and 80) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'items_category_len_check' and conrelid = 'public.items'::regclass
  ) then
    alter table public.items
      add constraint items_category_len_check
      check (char_length(btrim(category)) between 1 and 60) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'items_description_len_check' and conrelid = 'public.items'::regclass
  ) then
    alter table public.items
      add constraint items_description_len_check
      check (char_length(btrim(description)) between 10 and 500) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'items_location_len_check' and conrelid = 'public.items'::regclass
  ) then
    alter table public.items
      add constraint items_location_len_check
      check (char_length(btrim(location)) between 3 and 120) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'items_status_consistency' and conrelid = 'public.items'::regclass
  ) then
    alter table public.items
      add constraint items_status_consistency
      check (
        (
          status = type
          and claimed_by is null
          and claimed_contact is null
          and claimed_at is null
        )
        or (
          status = 'claimed'
          and type = 'found'
          and claimed_by is not null
          and claimed_contact is not null
          and claimed_at is not null
        )
      ) not valid;
  end if;
end $$;

-- 6. Indexes for fast ordering and filtering
create index if not exists idx_items_created_at on public.items (created_at desc);
create index if not exists idx_items_status on public.items (status);
create index if not exists idx_items_type on public.items (type);

-- 7. Fix 42501 permissions: grant schema, table, and sequence privileges to API roles
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.items to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- 8. Enable Row Level Security and apply portal policies (idempotent)
alter table public.items enable row level security;

drop policy if exists "Public can view all items" on public.items;
drop policy if exists "Public can report lost and found items" on public.items;
drop policy if exists "Public can claim unclaimed found items" on public.items;
drop policy if exists "Public can delete items" on public.items;

create policy "Public can view all items"
  on public.items
  for select
  to anon, authenticated
  using (true);

create policy "Public can report lost and found items"
  on public.items
  for insert
  to anon, authenticated
  with check (
    status = type
    and claimed_by is null
    and claimed_contact is null
    and claimed_at is null
  );

create policy "Public can claim unclaimed found items"
  on public.items
  for update
  to anon, authenticated
  using (type = 'found' and status = 'found')
  with check (
    type = 'found'
    and status = 'claimed'
    and claimed_by is not null
    and claimed_contact is not null
    and claimed_at is not null
  );

create policy "Public can delete items"
  on public.items
  for delete
  to anon, authenticated
  using (true);

-- 9. Enable Supabase Realtime updates for public.items (idempotent)
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'items'
    ) then
      execute 'alter publication supabase_realtime add table public.items';
    end if;
  end if;
end $$;
