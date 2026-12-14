import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { sanitizeInternalPath } from '@/lib/auth-helpers';

export const dynamic = 'force-dynamic';

/**
 * Where a fresh sign-in lands.
 *
 * `next` is attacker-controllable, so it is validated via sanitizeInternalPath
 * against this request's origin — rejecting "//evil.com", "/\evil.com", and
 * foreign origins while still allowing safe relative or same-origin URLs.
 */
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);

  const next = sanitizeInternalPath(searchParams.get('next'), origin);
  if (next) {
    return NextResponse.redirect(new URL(next, origin));
  }

  /* No explicit destination: admins go to the dashboard, everyone else home. */
  if (await isAdmin()) {
    return NextResponse.redirect(new URL('/admin', origin));
  }

  return NextResponse.redirect(new URL('/', origin));
}
