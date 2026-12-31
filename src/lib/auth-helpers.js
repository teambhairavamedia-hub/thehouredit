/**
 * Pure authentication & authorization helpers.
 *
 * Kept free of Next.js and Clerk runtime imports so every decision path
 * (allowlist parsing, verified-email matching, pending-session handling,
 * open-redirect sanitisation, and access evaluation) is directly unit-testable.
 */

/** Where a signed-in account without admin access is sent from /admin. */
export const ADMIN_ACCESS_DENIED_PATH = '/admin-access';

export const DEFAULT_ADMIN_EMAILS = [
  'admin@thehouredit.com',
  'thehouredit.office@gmail.com',
];

function stripSurroundingQuotes(value) {
  let result = String(value || '').trim();
  while (
    result.length >= 2 &&
    ((result.startsWith('"') && result.endsWith('"')) ||
      (result.startsWith("'") && result.endsWith("'")))
  ) {
    result = result.slice(1, -1).trim();
  }
  return result;
}

/**
 * Parses an ADMIN_EMAILS string into a deduplicated list of lowercase email
 * addresses. Addresses may be separated by commas, semicolons, new lines or
 * spaces — an email address cannot contain any of them, and a space-separated
 * list used to be read as one long address that matched nobody. Tolerates
 * accidental surrounding quotes (common when pasting into hosting dashboards).
 */
export function parseAdminEmails(envValue) {
  const cleaned = stripSurroundingQuotes(envValue);
  const rawList = cleaned
    ? cleaned.split(/[,;\s]+/)
    : DEFAULT_ADMIN_EMAILS;

  const seen = new Set();
  const emails = [];
  for (const entry of rawList) {
    const normalized = stripSurroundingQuotes(entry).toLowerCase();
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      emails.push(normalized);
    }
  }
  return emails;
}

/**
 * Extracts ONLY verified email addresses from a Clerk user object.
 *
 * Unverified addresses are deliberately ignored so attaching an allowlisted
 * email without proving ownership can never grant admin access.
 */
export function getVerifiedUserEmails(user) {
  if (!user || typeof user !== 'object') return [];

  const seen = new Set();
  const verified = [];

  const pushIfVerified = (entry) => {
    if (!entry || typeof entry !== 'object') return;
    if (entry.verification?.status !== 'verified') return;
    const address = String(entry.emailAddress || '').trim().toLowerCase();
    if (address && !seen.has(address)) {
      seen.add(address);
      verified.push(address);
    }
  };

  if (Array.isArray(user.emailAddresses)) {
    for (const entry of user.emailAddresses) {
      pushIfVerified(entry);
    }
  }
  if (user.primaryEmailAddress) {
    pushIfVerified(user.primaryEmailAddress);
  }

  return verified;
}

/**
 * Returns true iff the Clerk user owns at least one verified email address in
 * the admin allowlist.
 */
export function isUserEmailAdmin(user, adminEmails) {
  if (!user || !Array.isArray(adminEmails) || adminEmails.length === 0) {
    return false;
  }
  const allowlist = new Set(
    adminEmails.map((email) => String(email || '').trim().toLowerCase()).filter(Boolean),
  );
  if (allowlist.size === 0) return false;

  const verifiedEmails = getVerifiedUserEmails(user);
  return verifiedEmails.some((email) => allowlist.has(email));
}

/**
 * Validates and normalises a post-sign-in destination so it can only point at
 * an internal path on this origin.
 *
 * Rejects protocol-relative URLs ("//evil.com"), backslash variants
 * ("/\evil.com"), javascript: URIs, and foreign origins. Accepts same-origin
 * absolute URLs when `origin` is provided (which is what Clerk's
 * redirect_url query param carries) and returns their path + query + hash.
 */
export function sanitizeInternalPath(rawPath, origin) {
  if (typeof rawPath !== 'string') return null;
  const trimmed = rawPath.trim();
  if (!trimmed) return null;

  // Reject control characters that could confuse parsers or header writers
  if (/[\r\n\0]/.test(trimmed)) return null;

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return null;
    try {
      const base = origin || 'https://example.invalid';
      const parsed = new URL(trimmed, base);
      if (parsed.origin !== new URL(base).origin) return null;
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
      return null;
    }
  }

  if (origin) {
    try {
      const expectedOrigin = new URL(origin).origin;
      const parsed = new URL(trimmed);
      if (parsed.origin !== expectedOrigin) return null;
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Builds the in-app sign-in redirect URL (`/?auth=true&redirect_url=...`).
 */
export function buildSignInRedirectUrl(returnPath, { pending = false } = {}) {
  const params = new URLSearchParams();
  params.set('auth', 'true');
  if (pending) {
    params.set('session_task', 'pending');
  }
  const safePath = sanitizeInternalPath(returnPath);
  if (safePath) {
    params.set('redirect_url', safePath);
  }
  return `/?${params.toString()}`;
}

/**
 * Evaluates admin access from Clerk's strict `auth()` result (with Clerk v7's
 * default `treatPendingAsSignedOut: true`) and resolved user record.
 *
 * Pending sessions are NEVER treated as active or authorized.
 */
export function evaluateAdminAccess({ authResult, user, adminEmails }) {
  const sessionStatus = authResult?.sessionStatus ?? null;
  const userId = authResult?.userId ?? null;

  if (!userId) {
    if (sessionStatus === 'pending') {
      return { status: 'pending', userId: null, user: null, sessionStatus };
    }
    return { status: 'unauthenticated', userId: null, user: null, sessionStatus };
  }

  if (!user) {
    return { status: 'unauthenticated', userId, user: null, sessionStatus };
  }

  if (isUserEmailAdmin(user, adminEmails)) {
    return { status: 'authorized', userId, user, sessionStatus };
  }

  return { status: 'forbidden', userId, user, sessionStatus };
}

/**
 * Returns true if a sanitized internal path targets the /admin area.
 */
export function isAdminPath(path) {
  if (typeof path !== 'string') return false;
  return (
    path === '/admin' ||
    path.startsWith('/admin/') ||
    path.startsWith('/admin?') ||
    path.startsWith('/admin#')
  );
}

function isAuthBouncePath(path) {
  if (typeof path !== 'string') return false;
  return (
    path === '/auth/after-sign-in' ||
    path.startsWith('/auth/after-sign-in?') ||
    path.startsWith('/auth/after-sign-in#') ||
    path === '/sso-callback' ||
    path.startsWith('/sso-callback?') ||
    path.startsWith('/sso-callback#')
  );
}

/**
 * Resolves the post-sign-in redirect target for `/auth/after-sign-in` without
 * introducing redirect loops or sending signed-in non-admins into a 404.
 */
export function resolveAfterSignInRedirect({ accessStatus, nextPath = null }) {
  const safeNext =
    typeof nextPath === 'string' && nextPath.startsWith('/') && !isAuthBouncePath(nextPath)
      ? nextPath
      : null;

  if (accessStatus === 'authorized') {
    return safeNext || '/admin';
  }

  if (accessStatus === 'pending') {
    return buildSignInRedirectUrl(safeNext || '/auth/after-sign-in', { pending: true });
  }

  if (accessStatus === 'forbidden') {
    if (safeNext && !isAdminPath(safeNext)) {
      return safeNext;
    }
    /* Asked for the dashboard with an account that isn't an admin: say so,
       rather than dropping them on the homepage with no explanation. */
    if (safeNext && isAdminPath(safeNext)) {
      return ADMIN_ACCESS_DENIED_PATH;
    }
    return '/';
  }

  if (accessStatus === 'unauthenticated') {
    if (safeNext && isAdminPath(safeNext)) {
      return buildSignInRedirectUrl(safeNext);
    }
    return safeNext || '/';
  }

  // accessStatus === 'error' or unknown: fail safely to home
  return '/';
}

/**
 * Resolves the public origin for a Request, honouring valid reverse-proxy
 * headers (`x-forwarded-host` / `x-forwarded-proto`) while rejecting malformed
 * Host values.
 */
export function resolveRequestOrigin(request) {
  const url = new URL(request.url);
  const forwardedHost = request.headers?.get?.('x-forwarded-host')?.split(',')[0]?.trim();
  const forwardedProto = request.headers?.get?.('x-forwarded-proto')?.split(',')[0]?.trim();

  if (forwardedHost && /^[a-z0-9.-]+(?::\d{1,5})?$/i.test(forwardedHost)) {
    const proto =
      forwardedProto === 'http' || forwardedProto === 'https'
        ? forwardedProto
        : url.protocol.replace(':', '');
    return `${proto}://${forwardedHost}`;
  }

  return url.origin;
}
