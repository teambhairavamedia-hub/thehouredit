import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Browser-side Supabase client, scoped by the anon key and whatever row level
 * security policies the project has. Safe to ship to the client.
 *
 * Returns null when the environment is not configured, so callers can degrade
 * rather than throwing on a page that has nothing to do with Supabase.
 */
let browserClient = null;

export function getSupabaseBrowserClient() {
  if (!url || !anonKey) return null;
  if (!browserClient) {
    browserClient = createClient(url, anonKey);
  }
  return browserClient;
}

export const isSupabaseConfigured = Boolean(url && anonKey);
