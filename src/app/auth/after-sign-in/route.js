import { NextResponse } from 'next/server';
import { resolveAdminAccess } from '@/lib/auth';
import {
  resolveAfterSignInRedirect,
  resolveRequestOrigin,
  sanitizeInternalPath,
} from '@/lib/auth-helpers';

export const dynamic = 'force-dynamic';

/**
 * Where a fresh sign-in lands.
 *
 * `next` / `redirect_url` are attacker-controllable, so they are validated via
 * sanitizeInternalPath against this request's origin — rejecting "//evil.com",
 * "/\evil.com", and foreign origins while still allowing safe relative or
 * same-origin URLs.
 *
 * Access is evaluated via `resolveAdminAccess()` so pending Clerk sessions
 * resume their required verification tasks, authorized admins land on `/admin`
 * (or their requested destination), and non-admins are never bounced straight
 * into an `/admin` 404 right after signing in.
 */
export async function GET(request) {
  const origin = resolveRequestOrigin(request);
  const { searchParams } = new URL(request.url);

  const requested = searchParams.get('next') || searchParams.get('redirect_url');
  const nextPath = sanitizeInternalPath(requested, origin);

  const access = await resolveAdminAccess();
  const destination = resolveAfterSignInRedirect({
    accessStatus: access.status,
    nextPath,
  });

  return NextResponse.redirect(new URL(destination, origin));
}
