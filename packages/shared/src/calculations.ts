import type { RunningBillLineInput } from './types.js';

const safe = (value: number) => Number.isFinite(value) ? value : 0;
const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export function boqAmount(quantity: number, rate: number) {
  return round2(safe(quantity) * safe(rate));
}

export function boqProgress(completedQuantity: number, quantity: number) {
  if (quantity <= 0) return 0;
  return Math.min(100, Math.max(0, round2((safe(completedQuantity) / quantity) * 100)));
}

export function measurementQuantity(length = 0, width = 0, height = 0, dimensions = 2 | 3) {
  return dimensions === 3 ? round2(length * width * height) : round2(length * width);
}

export function delayDays(plannedEnd?: Date | string, actualEndOrToday: Date | string = new Date()) {
  if (!plannedEnd) return 0;
  const planned = new Date(plannedEnd);
  const actual = new Date(actualEndOrToday);
  const diff = Math.ceil((actual.getTime() - planned.getTime()) / 86_400_000);
  return Math.max(0, diff);
}

export function runningBillLine(input: RunningBillLineInput) {
  const allowed = safe(input.boqQuantity) + safe(input.approvedVariationQuantity ?? 0);
  const totalQuantity = round2(safe(input.previousQuantity) + safe(input.currentQuantity));
  if (totalQuantity > allowed) {
    throw new Error(`Bill quantity ${totalQuantity} exceeds approved quantity ${allowed}`);
  }
  return {
    totalQuantity,
    previousAmount: round2(safe(input.previousQuantity) * safe(input.rate)),
    currentAmount: round2(safe(input.currentQuantity) * safe(input.rate)),
    cumulativeAmount: round2(totalQuantity * safe(input.rate)),
    remainingQuantity: round2(allowed - totalQuantity),
  };
}

export function calculateBillTotals(input: {
  subtotal: number;
  vat?: number;
  tax?: number;
  advanceRecovery?: number;
  retention?: number;
  discount?: number;
  otherDeduction?: number;
}) {
  const gross = round2(safe(input.subtotal) + safe(input.vat ?? 0));
  const deductions = round2(
    safe(input.tax ?? 0) + safe(input.advanceRecovery ?? 0) + safe(input.retention ?? 0) +
    safe(input.discount ?? 0) + safe(input.otherDeduction ?? 0)
  );
  return { gross, deductions, netPayable: round2(gross - deductions) };
}

export function advanceRecovery(currentBillAmount: number, recoveryPercentage: number, remainingAdvance: number) {
  const requested = round2(safe(currentBillAmount) * safe(recoveryPercentage) / 100);
  return Math.min(requested, Math.max(0, safe(remainingAdvance)));
}

export function retentionAmount(billAmount: number, retentionPercentage: number, remainingRetentionCap?: number) {
  const amount = round2(safe(billAmount) * safe(retentionPercentage) / 100);
  return remainingRetentionCap == null ? amount : Math.min(amount, Math.max(0, remainingRetentionCap));
}

export function inventoryClosing(input: { opening: number; receive: number; returned: number; issue: number; waste: number; adjustment: number }) {
  return round2(input.opening + input.receive + input.returned - input.issue - input.waste + input.adjustment);
}

export function projectProfit(revenue: number, totalCost: number) {
  const profit = round2(safe(revenue) - safe(totalCost));
  return { profit, margin: revenue > 0 ? round2(profit / revenue * 100) : 0 };
}
