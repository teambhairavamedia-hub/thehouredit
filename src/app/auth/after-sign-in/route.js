import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/**
 * Where a fresh sign-in lands.
 *
 * `next` is attacker-controllable, so it is only honoured when it is a path on
 * this site. A bare startsWith('/') test is not enough: "//evil.com" and
 * "/\evil.com" both pass it, and both resolve to another origin once handed to
 * the URL constructor — a classic open redirect.
 */
function safeInternalPath(next) {
  if (typeof next !== 'string' || !next.startsWith('/')) return null;
  if (next.startsWith('//') || next.startsWith('/\\')) return null;
  return next;
}

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);

  const next = safeInternalPath(searchParams.get('next'));
  if (next) {
    return NextResponse.redirect(new URL(next, origin));
  }

  /* No explicit destination: admins go to the dashboard, everyone else home. */
  if (await isAdmin()) {
    return NextResponse.redirect(new URL('/admin', origin));
  }

  return NextResponse.redirect(new URL('/', origin));
}
