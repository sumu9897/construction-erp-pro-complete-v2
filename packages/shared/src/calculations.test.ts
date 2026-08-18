import { describe, expect, it } from 'vitest';
import { advanceRecovery, calculateBillTotals, inventoryClosing, runningBillLine } from './calculations';

describe('construction financial rules', () => {
  it('calculates RA bill quantities and amount', () => {
    expect(runningBillLine({boqQuantity: 10000, previousQuantity: 3000, currentQuantity: 500, rate: 100}))
      .toEqual({totalQuantity:3500, previousAmount:300000, currentAmount:50000, cumulativeAmount:350000, remainingQuantity:6500});
  });

  it('rejects quantity beyond approved BOQ', () => {
    expect(() => runningBillLine({boqQuantity: 100, previousQuantity: 90, currentQuantity: 20, rate: 10})).toThrow();
  });

  it('caps advance recovery', () => expect(advanceRecovery(2_000_000, 10, 150_000)).toBe(150_000));

  it('calculates net payable', () => expect(calculateBillTotals({subtotal:1_000_000, advanceRecovery:100_000, retention:50_000}).netPayable).toBe(850_000));

  it('calculates stock closing', () => expect(inventoryClosing({opening:10,receive:20,returned:2,issue:8,waste:1,adjustment:-1})).toBe(22));
});
