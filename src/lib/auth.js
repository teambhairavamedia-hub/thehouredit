import { cache } from 'react';
import { auth, currentUser } from '@clerk/nextjs/server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import {
  ADMIN_ACCESS_DENIED_PATH,
  buildSignInRedirectUrl,
  evaluateAdminAccess,
  parseAdminEmails,
  sanitizeInternalPath,
} from '@/lib/auth-helpers';

let warnedDefaultAdminEmails = false;

export function getAdminEmails() {
  const env = process.env.ADMIN_EMAILS;
  if ((!env || !env.trim()) && !warnedDefaultAdminEmails) {
    warnedDefaultAdminEmails = true;
    console.warn(
      '[auth] ADMIN_EMAILS is not set; falling back to default admin allowlist. Configure ADMIN_EMAILS explicitly in your environment.',
    );
  }
  return parseAdminEmails(env);
}

/**
 * Resolves the current request pathname from Clerk's middleware URL header
 * (when available) so unauthenticated redirects return the visitor to the exact
 * page they requested (e.g. /admin/bookings or /admin/events) after signing in.
 */
async function resolveReturnPath(fallbackPath) {
  try {
    const headerStore = await headers();
    const candidates = [
      headerStore.get('x-clerk-clerk-url'),
      headerStore.get('x-url'),
      headerStore.get('next-url'),
    ].filter(Boolean);

    for (const rawUrl of candidates) {
      if (rawUrl.startsWith('/')) {
        const fromPath = sanitizeInternalPath(rawUrl);
        if (fromPath) return fromPath;
        continue;
      }
      try {
        const parsed = new URL(rawUrl);
        const fromHeader = sanitizeInternalPath(
          `${parsed.pathname}${parsed.search}`,
          parsed.origin,
        );
        if (fromHeader) return fromHeader;
      } catch {
        // Ignore malformed header values and check next candidate
      }
    }
  } catch {
    // Outside a request context — fall back to caller's default
  }
  return sanitizeInternalPath(fallbackPath) || '/';
}

/**
 * Per-request memoized admin access check.
 *
 * Uses Clerk's default `treatPendingAsSignedOut: true` so pending sessions
 * (e.g. incomplete MFA or required session tasks) are NEVER treated as signed
 * in or authorized. React `cache()` ensures a layout + page enforcing
 * `requireAdmin()` share a single Clerk lookup per request.
 */
export const resolveAdminAccess = cache(async () => {
  let authResult;
  try {
    authResult = await auth();
  } catch (err) {
    console.error('[auth] Clerk auth() failed:', err?.message || err);
    return { status: 'error', userId: null, user: null, sessionStatus: null };
  }

  if (!authResult?.userId) {
    if (authResult?.sessionStatus === 'pending') {
      console.warn(
        '[auth] Session is pending required Clerk verification/task; access denied until completed.',
      );
      return {
        status: 'pending',
        userId: null,
        user: null,
        sessionStatus: 'pending',
      };
    }
    return {
      status: 'unauthenticated',
      userId: null,
      user: null,
      sessionStatus: authResult?.sessionStatus ?? null,
    };
  }

  let user;
  try {
    user = await currentUser();
  } catch (err) {
    console.error('[auth] Clerk currentUser() failed:', err?.message || err);
    return {
      status: 'error',
      userId: authResult.userId,
      user: null,
      sessionStatus: authResult.sessionStatus ?? null,
    };
  }

  const access = evaluateAdminAccess({
    authResult,
    user,
    adminEmails: getAdminEmails(),
  });

  if (access.status === 'forbidden') {
    console.warn(
      '[auth] Authenticated user denied admin access (no verified email matched ADMIN_EMAILS).',
    );
  }

  return access;
});

export async function getOptionalUser() {
  try {
    const { userId } = await auth();
    if (!userId) return null;
    return await currentUser();
  } catch (err) {
    console.error('[auth] getOptionalUser failed:', err?.message || err);
    return null;
  }
}

export async function requireUser(returnPath = '/account') {
  const authResult = await auth();
  if (!authResult?.userId) {
    const target = await resolveReturnPath(returnPath);
    redirect(
      buildSignInRedirectUrl(target, {
        pending: authResult?.sessionStatus === 'pending',
      }),
    );
  }

  const user = await currentUser();
  if (!user) {
    const target = await resolveReturnPath(returnPath);
    redirect(buildSignInRedirectUrl(target));
  }

  return user;
}

export async function isAdmin() {
  const access = await resolveAdminAccess();
  return access.status === 'authorized';
}

/**
 * Enforces admin authentication + authorization in Server Components/Layouts.
 *
 * - Unauthenticated or pending session -> redirects to sign-in / task flow
 *   with a safe `redirect_url` back to the requested admin page (never 404).
 * - Clerk backend failure -> throws an error (surfaces 500 instead of masking
 *   an outage or key misconfiguration as a 404).
 * - Authenticated non-admin -> redirects to /admin-access, which says which
 *   account they are signed in with. This used to be a stealth 404, which made
 *   a wrong-account sign-in look like a missing dashboard; it hid nothing, as a
 *   signed-out visit to /admin already redirects to sign-in.
 */
export async function requireAdmin(returnPath = '/admin') {
  const access = await resolveAdminAccess();

  if (access.status === 'authorized') {
    return access.user;
  }

  if (access.status === 'unauthenticated' || access.status === 'pending') {
    const target = await resolveReturnPath(returnPath);
    redirect(
      buildSignInRedirectUrl(target, {
        pending: access.status === 'pending',
      }),
    );
  }

  if (access.status === 'error') {
    throw new Error('Authentication service unavailable while verifying admin access.');
  }

  redirect(ADMIN_ACCESS_DENIED_PATH);
}

/**
 * Enforces admin authentication + authorization in Route Handlers (`/api/admin/*`).
 *
 * Returns distinct HTTP semantics:
 * - 401 when unauthenticated or pending required session verification
 * - 403 when authenticated but not an allowlisted admin
 * - 503 when Clerk backend verification fails
 */
export async function requireAdminApi() {
  const access = await resolveAdminAccess();

  if (access.status === 'authorized') {
    return { ok: true, user: access.user, response: null };
  }

  if (access.status === 'unauthenticated' || access.status === 'pending') {
    return {
      ok: false,
      user: null,
      response: NextResponse.json(
        {
          error:
            access.status === 'pending'
              ? 'Complete session verification before accessing admin endpoints.'
              : 'Authentication required.',
        },
        { status: 401 },
      ),
    };
  }

  if (access.status === 'error') {
    return {
      ok: false,
      user: null,
      response: NextResponse.json(
        { error: 'Authentication service unavailable.' },
        { status: 503 },
      ),
    };
  }

  return {
    ok: false,
    user: null,
    response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
  };
}
