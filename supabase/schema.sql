-- CampusConnect Lost & Found Portal - Supabase PostgreSQL Schema
-- Run this script in Supabase Dashboard -> SQL Editor (or via the Supabase MCP/CLI).

create extension if not exists pgcrypto;

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('lost', 'found')),
  name text not null check (char_length(btrim(name)) between 3 and 80),
  category text not null check (char_length(btrim(category)) between 1 and 60),
  description text not null check (char_length(btrim(description)) between 10 and 500),
  location text not null check (char_length(btrim(location)) between 3 and 120),
  status text not null check (status in ('lost', 'found', 'claimed')),
  created_at timestamptz not null default now(),
  claimed_by text check (claimed_by is null or char_length(btrim(claimed_by)) between 2 and 80),
  claimed_contact text check (claimed_contact is null or char_length(btrim(claimed_contact)) between 4 and 100),
  claimed_at timestamptz,
  constraint items_status_consistency check (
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
  )
);

-- Indexes for fast ordering and filtering
create index if not exists idx_items_created_at on public.items (created_at desc);
create index if not exists idx_items_status on public.items (status);
create index if not exists idx_items_type on public.items (type);

-- Enable Row Level Security
alter table public.items enable row level security;

-- Grant table and sequence privileges to Supabase API roles (required on newer projects)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.items to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Drop existing policies so this script is safe to re-run
drop policy if exists "Public can view all items" on public.items;
drop policy if exists "Public can report lost and found items" on public.items;
drop policy if exists "Public can claim unclaimed found items" on public.items;
drop policy if exists "Public can delete items" on public.items;

-- NOTE: CampusConnect currently has no login/auth screen, so these policies allow
-- public campus portal access using the anon key while still enforcing strict state
-- transitions. For production deployments, add Supabase Auth and restrict updates/
-- deletes to item owners or campus admins.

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

-- Enable Supabase Realtime updates for public.items (idempotent)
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
