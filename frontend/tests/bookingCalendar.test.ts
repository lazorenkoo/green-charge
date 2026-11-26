import assert from 'node:assert/strict';
import test from 'node:test';
import { groupBookings } from '../src/bookingCalendar.ts';

const booking = {
  id: 'first',
  chargerId: 1,
  startsAt: '2026-07-01T22:30:00Z',
  endsAt: '2026-07-01T23:30:00Z',
};

test('includes both UK dates when a booking crosses local midnight', () => {
  assert.deepEqual(groupBookings([booking]), {
    '2026-07-01': [booking],
    '2026-07-02': [booking],
  });
});

test('excludes the next date when a booking ends exactly at local midnight', () => {
  const atMidnight = { ...booking, startsAt: '2026-07-01T22:00:00Z', endsAt: '2026-07-01T23:00:00Z' };
  assert.deepEqual(groupBookings([atMidnight]), { '2026-07-01': [atMidnight] });
});
