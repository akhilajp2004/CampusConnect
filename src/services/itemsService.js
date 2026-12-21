import {
  supabase,
  isSupabaseConfigured,
  getSupabaseConfigMessage,
} from '../lib/supabase.js';

const ITEM_COLUMNS =
  'id, type, name, title, category, description, location, status, created_at, claimed_by, claimed_contact, claimed_at';

function assertClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(getSupabaseConfigMessage());
  }
  return supabase;
}

export function mapRowToItem(row) {
  return {
    id: row.id,
    type: row.type,
    name: row.name ?? row.title ?? '',
    category: row.category,
    description: row.description,
    location: row.location,
    status: row.status,
    createdAt: row.created_at,
    claimedBy: row.claimed_by ?? null,
    claimedContact: row.claimed_contact ?? null,
    claimedAt: row.claimed_at ?? null,
  };
}

export function formatDatabaseError(error, fallbackMessage) {
  if (!error) return fallbackMessage;
  if (typeof error === 'string') return error;

  if (error.code === '42P01') {
    return 'The "items" table does not exist in Supabase yet. Run supabase/schema.sql in your Supabase SQL Editor.';
  }

  if (error.code === '42703') {
    return 'Your Supabase "items" table is missing expected columns (such as "type"). Run supabase/migrate_existing_items.sql in the Supabase SQL Editor to add them without losing data.';
  }

  if (error.code === '42501') {
    return 'Database permission denied for table "items". Run supabase/migrate_existing_items.sql in your Supabase SQL Editor to apply grants and Row Level Security policies.';
  }

  if (error.code === '23514') {
    return 'Submitted data did not pass database validation checks. Please review the form fields and try again.';
  }

  return error.message || fallbackMessage;
}

export async function fetchItems() {
  const client = assertClient();

  const { data, error } = await client
    .from('items')
    .select(ITEM_COLUMNS)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(
      formatDatabaseError(error, 'Unable to load reported items from Supabase.')
    );
  }

  return (data ?? []).map(mapRowToItem);
}

export async function createItem({ type, name, category, description, location }) {
  const client = assertClient();
  const trimmedName = name.trim();

  const insertPayload = {
    type,
    name: trimmedName,
    title: trimmedName,
    category: category.trim(),
    description: description.trim(),
    location: location.trim(),
    status: type,
    claimed_by: null,
    claimed_contact: null,
    claimed_at: null,
  };

  const { data, error } = await client
    .from('items')
    .insert([insertPayload])
    .select(ITEM_COLUMNS)
    .single();

  if (error) {
    throw new Error(
      formatDatabaseError(error, 'Unable to submit your report to Supabase.')
    );
  }

  return mapRowToItem(data);
}

export async function claimItem(itemId, { claimantName, claimantContact }) {
  const client = assertClient();

  const { data, error } = await client
    .from('items')
    .update({
      status: 'claimed',
      claimed_by: claimantName.trim(),
      claimed_contact: claimantContact.trim(),
      claimed_at: new Date().toISOString(),
    })
    .eq('id', itemId)
    .eq('type', 'found')
    .eq('status', 'found')
    .select(ITEM_COLUMNS)
    .maybeSingle();

  if (error) {
    throw new Error(
      formatDatabaseError(error, 'Unable to record this claim in Supabase.')
    );
  }

  if (!data) {
    throw new Error(
      'This item could not be claimed. It may have already been claimed or removed.'
    );
  }

  return mapRowToItem(data);
}

export async function deleteItem(itemId) {
  const client = assertClient();

  const { data, error } = await client
    .from('items')
    .delete()
    .eq('id', itemId)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new Error(
      formatDatabaseError(error, 'Unable to remove this item from Supabase.')
    );
  }

  if (!data) {
    throw new Error('This item was already removed from the database.');
  }

  return data.id;
}

export function subscribeToItems({ onInsert, onUpdate, onDelete }) {
  if (!isSupabaseConfigured || !supabase) {
    return () => {};
  }

  const channel = supabase
    .channel('campusconnect-items-changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'items' },
      (payload) => {
        if (payload.eventType === 'INSERT' && payload.new && onInsert) {
          onInsert(mapRowToItem(payload.new));
        } else if (payload.eventType === 'UPDATE' && payload.new && onUpdate) {
          onUpdate(mapRowToItem(payload.new));
        } else if (payload.eventType === 'DELETE' && payload.old?.id && onDelete) {
          onDelete(payload.old.id);
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
