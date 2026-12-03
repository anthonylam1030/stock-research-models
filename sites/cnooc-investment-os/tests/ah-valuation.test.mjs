import assert from 'node:assert/strict';
import test from 'node:test';
import { ahValuation } from '../lib/ah-valuation.ts';

test('A price converts CNY to HKD before applying the 38.63% discount', () => {
  const result = ahValuation(40, 25, 1.1);
  assert.ok(Math.abs(result.referenceHkd - 27.0028) < 1e-9);
  assert.ok(Math.abs(result.currentDiscountPct - 43.1818181818) < 1e-8);
  assert.ok(Math.abs(result.discountToReferencePct - (1 - 25 / 27.0028) * 100) < 1e-9);
});
test('H price above reference produces a premium; invalid prices never calculate', () => {
  assert.ok(ahValuation(40, 30, 1.1).discountToReferencePct < 0);
  for (const invalid of [0, -1, NaN, Infinity]) {
    assert.equal(ahValuation(invalid, 25, 1.1), null);
    assert.equal(ahValuation(40, invalid, 1.1), null);
    assert.equal(ahValuation(40, 25, invalid), null);
  }
});
