import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Server-side Supabase client.
 *
 * Prefers the service role key so route handlers can write to tables that are
 * closed to the public, and falls back to the anon key when only that is set.
 * The service role key must never be exposed to the browser — it is read from a
 * non-NEXT_PUBLIC variable and this module is imported by server code only.
 */
export function getSupabaseServerClient() {
  const key = serviceRoleKey || anonKey;
  if (!url || !key) return null;

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
