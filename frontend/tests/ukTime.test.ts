import assert from 'node:assert/strict';
import test from 'node:test';
import { formatUkInput, parseUkInput } from '../src/ukTime.ts';

test('London fields use the appropriate seasonal offset', () => {
  assert.equal(parseUkInput('2026-01-15T08:00')?.toISOString(), '2026-01-15T08:00:00.000Z');
  assert.equal(parseUkInput('2026-07-15T08:00')?.toISOString(), '2026-07-15T07:00:00.000Z');
  assert.equal(formatUkInput(new Date('2026-07-15T07:00Z')), '2026-07-15T08:00');
});

test('spring gap is rejected and autumn overlap picks the earlier instant', () => {
  assert.equal(parseUkInput('2026-03-29T01:30'), null);
  assert.equal(parseUkInput('2026-10-25T01:30')?.toISOString(), '2026-10-25T00:30:00.000Z');
});
