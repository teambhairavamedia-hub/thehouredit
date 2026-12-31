import assert from 'node:assert/strict';
import test from 'node:test';

import {
  DEFAULT_ADMIN_EMAILS,
  buildSignInRedirectUrl,
  evaluateAdminAccess,
  getVerifiedUserEmails,
  isAdminPath,
  isUserEmailAdmin,
  parseAdminEmails,
  resolveAfterSignInRedirect,
  resolveRequestOrigin,
  sanitizeInternalPath,
} from '../src/lib/auth-helpers.js';

test('parseAdminEmails parses comma, semicolon, newline, whitespace and accidental quotes', () => {
  assert.deepEqual(
    parseAdminEmails(' "Admin@TheHourEdit.com", \'team@example.com\' ; admin@thehouredit.com\nops@example.com '),
    ['admin@thehouredit.com', 'team@example.com', 'ops@example.com'],
  );
});

test('parseAdminEmails accepts space- and tab-separated lists', () => {
  assert.deepEqual(
    parseAdminEmails('owner@example.com  Staff@Example.com\tops@example.com'),
    ['owner@example.com', 'staff@example.com', 'ops@example.com'],
  );
});

test('parseAdminEmails falls back to defaults when unset or blank', () => {
  assert.deepEqual(parseAdminEmails(undefined), DEFAULT_ADMIN_EMAILS);
  assert.deepEqual(parseAdminEmails('   '), DEFAULT_ADMIN_EMAILS);
  assert.deepEqual(parseAdminEmails('""'), DEFAULT_ADMIN_EMAILS);
});

test('getVerifiedUserEmails ignores unverified addresses and deduplicates verified ones', () => {
  const user = {
    emailAddresses: [
      { emailAddress: 'unverified@thehouredit.com', verification: { status: 'unverified' } },
      { emailAddress: 'missing-verif@thehouredit.com' },
      { emailAddress: 'Admin@TheHourEdit.com', verification: { status: 'verified' } },
    ],
    primaryEmailAddress: {
      emailAddress: 'admin@thehouredit.com',
      verification: { status: 'verified' },
    },
  };

  assert.deepEqual(getVerifiedUserEmails(user), ['admin@thehouredit.com']);
});

test('isUserEmailAdmin denies unverified allowlisted email and grants verified allowlisted email', () => {
  const allowlist = ['admin@thehouredit.com'];

  const unverifiedClaim = {
    emailAddresses: [
      { emailAddress: 'admin@thehouredit.com', verification: { status: 'unverified' } },
    ],
  };
  assert.equal(isUserEmailAdmin(unverifiedClaim, allowlist), false);

  const verifiedAdmin = {
    emailAddresses: [
      { emailAddress: 'ADMIN@THEHOUREDIT.COM', verification: { status: 'verified' } },
    ],
  };
  assert.equal(isUserEmailAdmin(verifiedAdmin, allowlist), true);

  const verifiedMember = {
    emailAddresses: [
      { emailAddress: 'guest@example.com', verification: { status: 'verified' } },
    ],
  };
  assert.equal(isUserEmailAdmin(verifiedMember, allowlist), false);
});

test('sanitizeInternalPath allows safe relative and same-origin URLs and rejects open redirects', () => {
  const origin = 'https://thehouredit.com';

  assert.equal(sanitizeInternalPath('/admin', origin), '/admin');
  assert.equal(sanitizeInternalPath('/admin/bookings?status=new', origin), '/admin/bookings?status=new');
  assert.equal(
    sanitizeInternalPath('https://thehouredit.com/admin/events?tab=1#top', origin),
    '/admin/events?tab=1#top',
  );

  assert.equal(sanitizeInternalPath('//evil.com/admin', origin), null);
  assert.equal(sanitizeInternalPath('/\\evil.com/admin', origin), null);
  assert.equal(sanitizeInternalPath('https://evil.com/admin', origin), null);
  assert.equal(sanitizeInternalPath('javascript:alert(1)', origin), null);
  assert.equal(sanitizeInternalPath('/admin\r\nSet-Cookie: x=1', origin), null);
  assert.equal(sanitizeInternalPath('', origin), null);
  assert.equal(sanitizeInternalPath(null, origin), null);
});

test('buildSignInRedirectUrl preserves safe return path and pending flag', () => {
  assert.equal(
    buildSignInRedirectUrl('/admin/bookings'),
    '/?auth=true&redirect_url=%2Fadmin%2Fbookings',
  );
  assert.equal(
    buildSignInRedirectUrl('/admin/events', { pending: true }),
    '/?auth=true&session_task=pending&redirect_url=%2Fadmin%2Fevents',
  );
  assert.equal(
    buildSignInRedirectUrl('//evil.com'),
    '/?auth=true',
  );
});

test('evaluateAdminAccess enforces strict separation of unauthenticated, pending, forbidden, and authorized', () => {
  const adminEmails = ['admin@thehouredit.com'];
  const verifiedAdminUser = {
    id: 'user_admin',
    emailAddresses: [
      { emailAddress: 'admin@thehouredit.com', verification: { status: 'verified' } },
    ],
  };
  const unverifiedAdminUser = {
    id: 'user_spoof',
    emailAddresses: [
      { emailAddress: 'admin@thehouredit.com', verification: { status: 'unverified' } },
    ],
  };
  const regularUser = {
    id: 'user_guest',
    emailAddresses: [
      { emailAddress: 'guest@example.com', verification: { status: 'verified' } },
    ],
  };

  assert.equal(
    evaluateAdminAccess({
      authResult: { userId: null, sessionStatus: null },
      user: null,
      adminEmails,
    }).status,
    'unauthenticated',
  );

  // Pending Clerk session (e.g. MFA / session task incomplete) MUST NEVER be authorized
  assert.equal(
    evaluateAdminAccess({
      authResult: { userId: null, sessionStatus: 'pending' },
      user: verifiedAdminUser,
      adminEmails,
    }).status,
    'pending',
  );

  assert.equal(
    evaluateAdminAccess({
      authResult: { userId: 'user_spoof', sessionStatus: 'active' },
      user: unverifiedAdminUser,
      adminEmails,
    }).status,
    'forbidden',
  );

  assert.equal(
    evaluateAdminAccess({
      authResult: { userId: 'user_guest', sessionStatus: 'active' },
      user: regularUser,
      adminEmails,
    }).status,
    'forbidden',
  );

  const authorized = evaluateAdminAccess({
    authResult: { userId: 'user_admin', sessionStatus: 'active' },
    user: verifiedAdminUser,
    adminEmails,
  });
  assert.equal(authorized.status, 'authorized');
  assert.equal(authorized.user.id, 'user_admin');
});

test('isAdminPath matches /admin and nested admin routes without false positives', () => {
  assert.equal(isAdminPath('/admin'), true);
  // The no-access page must never count as admin, or a non-admin would loop
  assert.equal(isAdminPath('/admin-access'), false);
  assert.equal(isAdminPath('/admin/bookings'), true);
  assert.equal(isAdminPath('/admin/events?status=draft'), true);
  assert.equal(isAdminPath('/admin#top'), true);
  assert.equal(isAdminPath('/administrator'), false);
  assert.equal(isAdminPath('/account'), false);
  assert.equal(isAdminPath('/'), false);
});

test('resolveAfterSignInRedirect handles authorized, pending, forbidden, unauthenticated, error, and self-loop paths', () => {
  // Authorized admin defaults to /admin or honours safe nextPath
  assert.equal(
    resolveAfterSignInRedirect({ accessStatus: 'authorized', nextPath: null }),
    '/admin',
  );
  assert.equal(
    resolveAfterSignInRedirect({ accessStatus: 'authorized', nextPath: '/admin/bookings' }),
    '/admin/bookings',
  );
  // Prevent self-loop on /auth/after-sign-in or /sso-callback
  assert.equal(
    resolveAfterSignInRedirect({ accessStatus: 'authorized', nextPath: '/auth/after-sign-in' }),
    '/admin',
  );
  assert.equal(
    resolveAfterSignInRedirect({ accessStatus: 'authorized', nextPath: '/sso-callback?code=1' }),
    '/admin',
  );

  // Pending Clerk session must resume session task flow, never silently land on /
  assert.equal(
    resolveAfterSignInRedirect({ accessStatus: 'pending', nextPath: '/admin/events' }),
    '/?auth=true&session_task=pending&redirect_url=%2Fadmin%2Fevents',
  );
  assert.equal(
    resolveAfterSignInRedirect({ accessStatus: 'pending', nextPath: null }),
    '/?auth=true&session_task=pending&redirect_url=%2Fauth%2Fafter-sign-in',
  );

  // Signed-in non-admin who asked for the dashboard is told why on /admin-access
  // (never dropped into an /admin 404); with no destination they go home, and a
  // non-admin nextPath still works
  assert.equal(
    resolveAfterSignInRedirect({ accessStatus: 'forbidden', nextPath: '/admin' }),
    '/admin-access',
  );
  assert.equal(
    resolveAfterSignInRedirect({ accessStatus: 'forbidden', nextPath: '/admin/bookings' }),
    '/admin-access',
  );
  assert.equal(
    resolveAfterSignInRedirect({ accessStatus: 'forbidden', nextPath: null }),
    '/',
  );
  assert.equal(
    resolveAfterSignInRedirect({ accessStatus: 'forbidden', nextPath: '/account' }),
    '/account',
  );

  // Unauthenticated visitor asking for /admin goes to sign-in with return path
  assert.equal(
    resolveAfterSignInRedirect({ accessStatus: 'unauthenticated', nextPath: '/admin/messages' }),
    '/?auth=true&redirect_url=%2Fadmin%2Fmessages',
  );
  assert.equal(
    resolveAfterSignInRedirect({ accessStatus: 'unauthenticated', nextPath: null }),
    '/',
  );

  // Auth service error fails safely to /
  assert.equal(
    resolveAfterSignInRedirect({ accessStatus: 'error', nextPath: '/admin' }),
    '/',
  );
});

test('resolveRequestOrigin honours valid reverse-proxy headers and rejects injected hosts', () => {
  assert.equal(
    resolveRequestOrigin({
      url: 'http://127.0.0.1:3000/auth/after-sign-in',
      headers: new Headers({
        'x-forwarded-host': 'www.thehouredit.com',
        'x-forwarded-proto': 'https',
      }),
    }),
    'https://www.thehouredit.com',
  );

  assert.equal(
    resolveRequestOrigin({
      url: 'https://www.thehouredit.com/auth/after-sign-in',
      headers: new Headers({
        'x-forwarded-host': 'evil.com/path@hack',
        'x-forwarded-proto': 'javascript',
      }),
    }),
    'https://www.thehouredit.com',
  );

  assert.equal(
    resolveRequestOrigin({
      url: 'http://localhost:3000/auth/after-sign-in',
      headers: new Headers(),
    }),
    'http://localhost:3000',
  );
});
