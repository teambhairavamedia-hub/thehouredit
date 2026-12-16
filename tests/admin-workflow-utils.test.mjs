import assert from 'node:assert/strict';
import test from 'node:test';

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
