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
let warnedAboutAnonFallback = false;

/**
 * A time limit for a server-side query: `.abortSignal(queryTimeout())`.
 *
 * A paused or unreachable Supabase project makes queries hang rather than
 * fail; without a limit, an admin page waits until the platform kills the
 * function. Aborted queries come back as an ordinary `error`, which every
 * admin page already reports in its "could not load" banner.
 */
export function queryTimeout(ms = 8000) {
  return AbortSignal.timeout(ms);
}

export function getSupabaseServerClient() {
  const key = serviceRoleKey || anonKey;
  if (!url || !key) return null;

  /* Every table has RLS on with no policies granted to anon, so falling back to
     the anon key does not fail — it silently returns empty result sets, and the
     site quietly serves placeholder events and empty account pages as though
     that were the truth. Say so once, loudly, rather than letting a missing
     environment variable look like "no bookings yet". */
  if (!serviceRoleKey && !warnedAboutAnonFallback) {
    warnedAboutAnonFallback = true;
    console.error(
      '[supabase] SUPABASE_SERVICE_ROLE_KEY is not set. Falling back to the anon key, which RLS blocks from every table — reads will come back empty and writes will fail.',
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
