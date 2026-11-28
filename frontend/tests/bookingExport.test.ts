import assert from 'node:assert/strict';
import test from 'node:test';
import { calendarFile, csvFile } from '../src/bookingExport.ts';

const bookings = [{
  id: 'booking-1', chargerId: 1,
  startsAt: '2026-11-30T12:00:00+01:00', endsAt: '2026-11-30T13:00:00+01:00',
}];
const chargers = [{ id: 1, name: '=North, "Main"', location: 'London' }];

test('calendar export keeps UTC event times and escapes separators', () => {
  const output = calendarFile(bookings, chargers, new Date('2026-11-28T00:00Z'));
  assert.ok(output.includes('UID:booking-1@green-charge\r\n'));
  assert.ok(output.includes('DTSTAMP:20261128T000000Z\r\n'));
  assert.ok(output.includes('DTSTART:20261130T110000Z\r\nDTEND:20261130T120000Z\r\n'));
  assert.ok(output.includes('SUMMARY:=North\\, "Main"\r\n'));
  assert.ok(output.endsWith('END:VEVENT\r\nEND:VCALENDAR\r\n'));
});

test('CSV localizes headings and quotes spreadsheet formula inputs', () => {
  const output = csvFile(bookings, chargers, 'pl');
  assert.ok(output.startsWith('\uFEFF"Ładowarka","Lokalizacja"'));
  assert.ok(output.includes('"\'=North, ""Main""","London","2026-11-30T11:00:00.000Z"'));
});
