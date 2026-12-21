import { createClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL;
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabaseUrl = typeof rawUrl === 'string' ? rawUrl.trim() : '';
const supabaseAnonKey = typeof rawAnonKey === 'string' ? rawAnonKey.trim() : '';

const hasValidUrl =
  supabaseUrl.length > 0 &&
  !supabaseUrl.includes('YOUR_PROJECT_REF') &&
  /^https?:\/\//i.test(supabaseUrl);

const hasValidAnonKey =
  supabaseAnonKey.length > 0 && !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY');

export const isSupabaseConfigured = hasValidUrl && hasValidAnonKey;

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
      },
    })
  : null;

export function getSupabaseConfigMessage() {
  return 'Supabase is not configured yet. Copy .env.example to .env.local, add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, and run supabase/schema.sql in your Supabase SQL Editor.';
}
