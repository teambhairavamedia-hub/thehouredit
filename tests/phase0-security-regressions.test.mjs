import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {
  evaluateEventBookability,
  evaluateFreeReservationEligibility,
  getMaxSelectableSeats,
  resolveEventRow,
} from '../src/lib/reservation-validation.js';
import {
  buildAdminEventUpdate,
  parseDurationMinutes,
  parsePrice,
  parseSeatsTotal,
} from '../src/lib/admin-event-validation.js';
import {
  CANONICAL_BOOKING_PURPOSES,
  normalizeBookingPurpose,
} from '../src/lib/booking-purpose.js';
import {
  formatDateIST,
  formatEventFullDateIST,
  formatEventLongDateIST,
  formatEventShortDateIST,
  formatShortDateWithYearIST,
} from '../src/lib/dates.js';
import {
  buildBookingInquiryEmail,
  buildPaymentConfirmationEmail,
  buildRsvpConfirmationEmail,
  escapeHtml,
} from '../src/lib/email.js';
import {
  evaluateWebhookRequest,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from '../src/lib/razorpay.js';
import {
  checkRateLimit,
  enforceRateLimits,
  getClientIp,
  resetRateLimitStore,
} from '../src/lib/rate-limit.js';

const ROOT = process.cwd();

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

/* --------------------------------------------------------------------------
   1. Paid & Expired Event Free-Seat Bypass Regression
   -------------------------------------------------------------------------- */

function makeMockSupabase(rows) {
  return {
    from() {
      let filterField = null;
      let filterValue = null;
      const chain = {
        select() {
          return chain;
        },
        eq(field, value) {
          filterField = field;
          filterValue = value;
          return chain;
        },
        async maybeSingle() {
          const match = rows.find((r) => r[filterField] === filterValue) || null;
          return { data: match, error: null };
        },
      };
      return chain;
    },
  };
}

test('resolveEventRow never falls back to raw eventId when slug does not exist (paid/expired bypass regression)', async () => {
  const paidId = '123e4567-e89b-12d3-a456-426614174000';
  const mockDb = makeMockSupabase([
    {
      id: paidId,
      slug: 'paid-evening-session',
      title: 'Paid Evening Session',
      price: 1500,
      status: 'published',
      starts_at: '2099-08-10T14:00:00.000Z',
      time_label: '7:30 PM – 9:00 PM',
    },
  ]);

  // Attack payload: real paid eventId + bogus slug
  const attack = await resolveEventRow(mockDb, {
    eventId: paidId,
    slug: 'non-existent-slug',
  });
  assert.equal(attack.event, null);
  assert.equal(attack.status, 404);

  // Attack payload: mismatched eventId and slug pointing to different rows
  const mismatch = await resolveEventRow(mockDb, {
    eventId: '999e4567-e89b-12d3-a456-426614174999',
    slug: 'paid-evening-session',
  });
  assert.equal(mismatch.event, null);
  assert.equal(mismatch.status, 404);

  // Invalid UUID rejected cleanly
  const badUuid = await resolveEventRow(mockDb, { eventId: 'not-a-uuid' });
  assert.equal(badUuid.event, null);
  assert.equal(badUuid.status, 400);
});

test('evaluateFreeReservationEligibility blocks paid, expired, draft, and cancelled events', () => {
  const baseEvent = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    title: 'Morning Flow',
    price: 0,
    status: 'published',
    starts_at: '2099-08-10T04:30:00.000Z',
  };

  assert.equal(evaluateFreeReservationEligibility(baseEvent).ok, true);

  const paid = evaluateFreeReservationEligibility({ ...baseEvent, price: 499 });
  assert.equal(paid.ok, false);
  assert.equal(paid.status, 402);

  const expired = evaluateFreeReservationEligibility({
    ...baseEvent,
    starts_at: '2020-01-01T10:00:00.000Z',
  });
  assert.equal(expired.ok, false);
  assert.equal(expired.status, 410);

  const draft = evaluateFreeReservationEligibility({ ...baseEvent, status: 'draft' });
  assert.equal(draft.ok, false);
  assert.equal(draft.status, 404);

  const cancelled = evaluateFreeReservationEligibility({ ...baseEvent, status: 'cancelled' });
  assert.equal(cancelled.ok, false);
  assert.equal(cancelled.status, 410);
});

test('evaluateEventBookability blocks draft, cancelled, and expired events', () => {
  const baseEvent = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    status: 'published',
    starts_at: '2099-08-10T04:30:00.000Z',
  };

  assert.equal(evaluateEventBookability(baseEvent).ok, true);
  assert.equal(evaluateEventBookability({ ...baseEvent, status: 'draft' }).status, 404);
  assert.equal(evaluateEventBookability({ ...baseEvent, status: 'cancelled' }).status, 410);
  assert.equal(
    evaluateEventBookability({ ...baseEvent, starts_at: '2020-01-01T10:00:00.000Z' }).status,
    410,
  );
});

/* --------------------------------------------------------------------------
   2. Razorpay Webhook Fail-Closed Verification
   -------------------------------------------------------------------------- */

test('evaluateWebhookRequest fails closed when payments disabled or webhook secret missing', () => {
  const rawBody = JSON.stringify({ event: 'payment.captured' });
  const secret = 'whsec_test_secret_123';
  const validSig = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

  // Payments disabled -> 503 even with valid secret/signature
  const disabled = evaluateWebhookRequest({
    paymentsEnabled: false,
    webhookSecret: secret,
    signature: validSig,
    rawBody,
  });
  assert.equal(disabled.ok, false);
  assert.equal(disabled.status, 503);

  // Payments enabled, secret unset/blank -> 503 (never bypass verification!)
  const noSecret = evaluateWebhookRequest({
    paymentsEnabled: true,
    webhookSecret: '',
    signature: validSig,
    rawBody,
  });
  assert.equal(noSecret.ok, false);
  assert.equal(noSecret.status, 503);

  // Missing signature header -> 400
  const noSig = evaluateWebhookRequest({
    paymentsEnabled: true,
    webhookSecret: secret,
    signature: null,
    rawBody,
  });
  assert.equal(noSig.ok, false);
  assert.equal(noSig.status, 400);

  // Bad signature (including different length) -> 401
  const badSig = evaluateWebhookRequest({
    paymentsEnabled: true,
    webhookSecret: secret,
    signature: 'short_invalid_sig',
    rawBody,
  });
  assert.equal(badSig.ok, false);
  assert.equal(badSig.status, 401);

  // Valid signature when enabled + secret configured -> 200
  const valid = evaluateWebhookRequest({
    paymentsEnabled: true,
    webhookSecret: secret,
    signature: validSig,
    rawBody,
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.status, 200);
});

test('verifyWebhookSignature and verifyPaymentSignature reject length-mismatched signatures cleanly', () => {
  assert.equal(verifyWebhookSignature('{"a":1}', 'abc', 'secret_key'), false);
  assert.equal(
    verifyPaymentSignature({
      orderId: 'order_123',
      paymentId: 'pay_456',
      signature: 'short',
      customSecret: 'secret_key',
    }),
    false,
  );
});

test('payment routes stay gated by PAYMENTS_ENABLED and fail-closed webhook guard', () => {
  const webhookSrc = readRepoFile('src/app/api/payments/webhook/route.js');
  assert.match(webhookSrc, /evaluateWebhookRequest\(/);
  assert.match(webhookSrc, /PAYMENTS_ENABLED === 'true'/);

  const verifySrc = readRepoFile('src/app/api/payments/verify-payment/route.js');
  assert.match(verifySrc, /PAYMENTS_ENABLED !== 'true'/);

  const createSrc = readRepoFile('src/app/api/payments/create-order/route.js');
  assert.match(createSrc, /PAYMENTS_ENABLED === 'true'/);
  assert.match(createSrc, /evaluateEventBookability\(/);
});

/* --------------------------------------------------------------------------
   3. Public Event Route Restricts Draft & Cancelled Events
   -------------------------------------------------------------------------- */

test('public /events/[slug] page filters strictly for published events', () => {
  const eventPageSrc = readRepoFile('src/app/(site)/events/[slug]/page.jsx');
  assert.match(eventPageSrc, /\.eq\(['"]slug['"],\s*slug\)[\s\S]*?\.eq\(['"]status['"],\s*['"]published['"]\)/);
});

/* --------------------------------------------------------------------------
   4. Admin Event PUT Validation & seats_total Handling
   -------------------------------------------------------------------------- */

test('buildAdminEventUpdate normalises blank seats_total to null and rejects invalid inputs', () => {
  assert.deepEqual(parseSeatsTotal(''), { ok: true, value: null });
  assert.deepEqual(parseSeatsTotal('   '), { ok: true, value: null });
  assert.deepEqual(parseSeatsTotal(null), { ok: true, value: null });
  assert.deepEqual(parseSeatsTotal('25'), { ok: true, value: 25 });
  assert.equal(parseSeatsTotal(0).ok, false);
  assert.equal(parseSeatsTotal(-5).ok, false);
  assert.equal(parseSeatsTotal(3.5).ok, false);
  assert.equal(parseSeatsTotal('abc').ok, false);

  assert.equal(parsePrice(-10).ok, false);
  assert.deepEqual(parsePrice(0), { ok: true, value: 0 });
  assert.deepEqual(parsePrice('499.5'), { ok: true, value: 499.5 });

  assert.equal(parseDurationMinutes(0).ok, false);
  assert.equal(parseDurationMinutes(2000).ok, false);
  assert.deepEqual(parseDurationMinutes(90), { ok: true, value: 90 });

  const blankSeats = buildAdminEventUpdate({ seats_total: '' });
  assert.equal(blankSeats.ok, true);
  assert.equal(blankSeats.updates.seats_total, null);

  const negativePrice = buildAdminEventUpdate({ price: -100 });
  assert.equal(negativePrice.ok, false);
  assert.equal(negativePrice.status, 422);

  const badSlug = buildAdminEventUpdate({ slug: 'Bad Slug!' });
  assert.equal(badSlug.ok, false);
  assert.equal(badSlug.status, 422);

  const nonFormatCategory = buildAdminEventUpdate({ category: 'events', format: 'workshop' });
  assert.equal(nonFormatCategory.ok, true);
  assert.equal(nonFormatCategory.updates.format, 'regular');
});

/* --------------------------------------------------------------------------
   5. Email HTML Escaping & Event Details Inclusion
   -------------------------------------------------------------------------- */

test('email templates escape HTML injection and include event details in RSVP confirmation', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');

  const rsvp = buildRsvpConfirmationEmail({
    name: '<img src=x onerror=alert(1)>',
    eventTitle: 'Sound Bath & Breathwork',
    startsAt: '2026-08-10T18:45:00.000Z', // 00:15 IST on 11 Aug 2026
    timeLabel: '7:00 PM – 8:30 PM',
    seats: 2,
  });

  assert.equal(rsvp.subject, "You're In — Sound Bath & Breathwork");
  assert.doesNotMatch(rsvp.html, /<img src=x/);
  assert.match(rsvp.html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(rsvp.html, /Sound Bath &amp; Breathwork/);
  assert.match(rsvp.html, /Tuesday, 11 August 2026/);
  assert.match(rsvp.html, /7:00 PM – 8:30 PM/);
  assert.match(rsvp.html, /The Hour Edit, Erandwane, Pune/);

  const payment = buildPaymentConfirmationEmail({
    name: '<b>Guest</b>',
    eventTitle: 'Jazz\r\nBcc:evil@example.com',
    startsAt: '2026-08-10T14:00:00.000Z',
    timeLabel: '7:30 PM – 9:30 PM',
    seats: 1,
    amountPaid: 1200,
    paymentId: 'pay_123',
    orderId: 'order_456',
  });
  assert.doesNotMatch(payment.subject, /[\r\n]/);
  assert.doesNotMatch(payment.html, /<b>Guest<\/b>/);
  assert.match(payment.html, /&lt;b&gt;Guest&lt;\/b&gt;/);

  const inquiry = buildBookingInquiryEmail({
    name: '<a href="https://evil.test">Click</a>',
    purpose: '<script>steal()</script>',
  });
  assert.doesNotMatch(inquiry.html, /<script>steal/);
  assert.doesNotMatch(inquiry.html, /<a href="https:\/\/evil\.test">/);
});

/* --------------------------------------------------------------------------
   6. Seat Selection Limits
   -------------------------------------------------------------------------- */

test('getMaxSelectableSeats bounds options to remaining seats and caps at 10', () => {
  assert.equal(getMaxSelectableSeats(null), 10);
  assert.equal(getMaxSelectableSeats(undefined), 10);
  assert.equal(getMaxSelectableSeats(25), 10);
  assert.equal(getMaxSelectableSeats(3), 3);
  assert.equal(getMaxSelectableSeats(1), 1);
  assert.equal(getMaxSelectableSeats(0), 0);
  assert.equal(getMaxSelectableSeats(-2), 0);
});

/* --------------------------------------------------------------------------
   7. SpaceExplorer Booking Deep-Link Alignment
   -------------------------------------------------------------------------- */

test('all SpaceExplorer purposes and legacy aliases map to canonical Step 1 booking options', () => {
  const spaceExplorerSrc = readRepoFile('src/components/SpaceExplorer.jsx');
  const purposes = [...spaceExplorerSrc.matchAll(/purpose:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.ok(purposes.length > 0, 'Expected SpaceExplorer to define configuration purposes');

  for (const purpose of purposes) {
    assert.ok(
      CANONICAL_BOOKING_PURPOSES.includes(purpose),
      `SpaceExplorer purpose "${purpose}" must match a Step 1 booking tile`,
    );
  }

  // Legacy query params still resolve cleanly
  assert.equal(normalizeBookingPurpose('Workshop'), 'Workshops');
  assert.equal(normalizeBookingPurpose('Photoshoot'), 'Photoshoots');
  assert.equal(normalizeBookingPurpose('Exhibition'), 'Exhibitions');
  assert.equal(normalizeBookingPurpose('Corporate'), 'Corporate Meetings');
  assert.equal(normalizeBookingPurpose('Celebration'), 'Events');
  assert.equal(normalizeBookingPurpose('Performance'), 'Events');
  assert.equal(normalizeBookingPurpose('Podcast'), 'Other');
  assert.equal(normalizeBookingPurpose('Dance'), 'Dance');
  assert.equal(normalizeBookingPurpose('InvalidValue'), '');
});

/* --------------------------------------------------------------------------
   8. IST Date Formatting Consistency
   -------------------------------------------------------------------------- */

test('IST date formatters render Pune calendar dates accurately across UTC day boundaries', () => {
  // 2026-08-10T18:45:00.000Z is 2026-08-11 00:15 IST
  const earlyMorningIST = '2026-08-10T18:45:00.000Z';
  assert.equal(formatEventLongDateIST(earlyMorningIST), 'Tuesday, 11 August 2026');
  assert.equal(formatEventFullDateIST(earlyMorningIST), 'Tue, 11 Aug 2026');
  assert.equal(formatEventShortDateIST(earlyMorningIST), '11 Aug');
  assert.equal(formatShortDateWithYearIST(earlyMorningIST), '11 Aug 2026');

  // Plain YYYY-MM-DD date input stays on the exact selected calendar date
  assert.equal(
    formatDateIST('2026-08-15', { day: 'numeric', month: 'long', year: 'numeric' }),
    '15 August 2026',
  );
});

/* --------------------------------------------------------------------------
   9. In-Memory Sliding-Window Rate Limiting
   -------------------------------------------------------------------------- */

test('checkRateLimit enforces window limits and recovers once window expires', () => {
  resetRateLimitStore('test:bucket');
  const start = 1_700_000_000_000;

  assert.equal(
    checkRateLimit({ namespace: 'test:bucket', key: '1.2.3.4', limit: 2, windowMs: 60_000, now: start }).ok,
    true,
  );
  assert.equal(
    checkRateLimit({ namespace: 'test:bucket', key: '1.2.3.4', limit: 2, windowMs: 60_000, now: start + 1000 }).ok,
    true,
  );

  const blocked = checkRateLimit({
    namespace: 'test:bucket',
    key: '1.2.3.4',
    limit: 2,
    windowMs: 60_000,
    now: start + 2000,
  });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.remaining, 0);
  assert.ok(blocked.retryAfterSeconds >= 58);

  // After window elapses, requests are allowed again
  const recovered = checkRateLimit({
    namespace: 'test:bucket',
    key: '1.2.3.4',
    limit: 2,
    windowMs: 60_000,
    now: start + 61_000,
  });
  assert.equal(recovered.ok, true);

  // enforceRateLimits returns a 429 Response with Retry-After header when exceeded
  resetRateLimitStore('test:enforce');
  assert.equal(
    enforceRateLimits([{ namespace: 'test:enforce', key: 'ip1', limit: 1, windowMs: 60_000, now: start }]),
    null,
  );
  const limitedRes = enforceRateLimits([
    { namespace: 'test:enforce', key: 'ip1', limit: 1, windowMs: 60_000, now: start + 1000 },
  ]);
  assert.ok(limitedRes instanceof Response);
  assert.equal(limitedRes.status, 429);
  assert.ok(Number(limitedRes.headers.get('Retry-After')) > 0);
  resetRateLimitStore('test:enforce');

  // Public write API routes all enforce rate limiting
  for (const routeFile of [
    'src/app/api/events/reserve/route.js',
    'src/app/api/booking/route.js',
    'src/app/api/contact/route.js',
    'src/app/api/payments/create-order/route.js',
    'src/app/api/payments/verify-payment/route.js',
  ]) {
    const src = readRepoFile(routeFile);
    assert.match(src, /enforceRateLimits\(/, `${routeFile} must enforce rate limiting`);
  }

  // Client IP extraction prefers first x-forwarded-for entry
  const fakeReq = {
    headers: new Headers({ 'x-forwarded-for': '203.0.113.10, 10.0.0.1' }),
  };
  assert.equal(getClientIp(fakeReq), '203.0.113.10');

  resetRateLimitStore('test:bucket');
});
