import assert from 'node:assert/strict';
import test from 'node:test';

import {
  formatPaymentStatus,
  formatSpaceGuests,
  getReservationStatusMeta,
} from '../src/lib/admin-display.js';
import { isEventExpired, puneInputToIso, toPuneInputValue } from '../src/lib/dates.js';
import { isUuid } from '../src/lib/invoice.js';

test('puneInputToIso and toPuneInputValue round-trip Pune IST timestamps accurately', () => {
  const iso = puneInputToIso('2026-12-20T19:00');
  assert.equal(iso, '2026-12-20T13:30:00.000Z');
  assert.equal(toPuneInputValue(iso), '2026-12-20T19:00');
  assert.equal(puneInputToIso('not-a-date'), null);
});

test('isEventExpired flags past dates and keeps future dates active', () => {
  assert.equal(isEventExpired('2020-01-01T10:00:00.000Z'), true);
  assert.equal(isEventExpired('2099-01-01T10:00:00.000Z'), false);
});

test('isUuid validates event and reservation identifiers strictly', () => {
  assert.equal(isUuid('123e4567-e89b-12d3-a456-426614174000'), true);
  assert.equal(isUuid('not-a-uuid'), false);
  assert.equal(isUuid(''), false);
  assert.equal(isUuid(null), false);
});

test('formatPaymentStatus distinguishes paid, pending, failed, refunded, and free RSVPs', () => {
  assert.deepEqual(formatPaymentStatus('paid', 750), {
    status: 'paid',
    label: 'Paid',
    detail: 'Paid ₹750',
    tone: 'paid',
  });
  assert.equal(formatPaymentStatus('pending', 750).detail, 'Pending Payment');
  assert.equal(formatPaymentStatus('failed', 750).detail, 'Payment Failed');
  assert.equal(formatPaymentStatus('refunded', 750).detail, 'Refunded');
  assert.equal(formatPaymentStatus('free', 0).detail, 'Free RSVP');
  assert.equal(formatPaymentStatus(null, 0).detail, 'Free RSVP');
});

test('getReservationStatusMeta returns distinct labels and tones for each reservation status', () => {
  assert.equal(getReservationStatusMeta('confirmed').tone, 'confirmed');
  assert.equal(getReservationStatusMeta('attended').tone, 'confirmed');
  assert.equal(getReservationStatusMeta('reserved').tone, 'pending');
  assert.equal(getReservationStatusMeta('cancelled').tone, 'cancelled');
});

test('formatSpaceGuests avoids duplicate words like "20 people guests" or "Just me guests"', () => {
  assert.equal(formatSpaceGuests('20 people'), '20 people');
  assert.equal(formatSpaceGuests('Just me'), 'Just me');
  assert.equal(formatSpaceGuests('10–25'), '10–25 guests');
  assert.equal(formatSpaceGuests(''), 'Guests TBD');
  assert.equal(formatSpaceGuests(null), 'Guests TBD');
});
