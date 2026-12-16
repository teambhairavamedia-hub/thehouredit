import assert from 'node:assert/strict';
import test from 'node:test';

import {
  DEFAULT_ADMIN_EMAILS,
  buildSignInRedirectUrl,
  evaluateAdminAccess,
  getVerifiedUserEmails,
  isUserEmailAdmin,
  parseAdminEmails,
  sanitizeInternalPath,
} from '../src/lib/auth-helpers.js';

test('parseAdminEmails parses comma, semicolon, newline, whitespace and accidental quotes', () => {
  assert.deepEqual(
    parseAdminEmails(' "Admin@TheHourEdit.com", \'team@example.com\' ; admin@thehouredit.com\nops@example.com '),
    ['admin@thehouredit.com', 'team@example.com', 'ops@example.com'],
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
