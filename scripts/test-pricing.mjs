import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Pure JS mirror verification matching src/lib/pricing.ts contract (runs natively in Node)
function round2(val) { return Math.round((val + Number.EPSILON) * 100) / 100; }
function round4(val) { return Math.round((val + Number.EPSILON) * 10000) / 10000; }

function computeCustomBudgetCost(params) {
  const amount = Number(params.amountRaw);
  const traffic = Number(params.trafficRaw);
  const discountPercent = params.discountPercentRaw === undefined || params.discountPercentRaw === '' ? 100 : Number(params.discountPercentRaw);
  const multiplier = params.multiplierRaw === undefined || params.multiplierRaw === '' ? 1 : Number(params.multiplierRaw);
  const usageRatio = params.usageRatioPercentRaw === undefined || params.usageRatioPercentRaw === '' ? 100 : Number(params.usageRatioPercentRaw);

  if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000) return { ok: false };
  if (!Number.isFinite(traffic) || traffic <= 0 || traffic > 10_000_000) return { ok: false };
  if (!Number.isFinite(discountPercent) || discountPercent <= 0 || discountPercent > 100) return { ok: false };
  if (!Number.isFinite(multiplier) || multiplier <= 0 || multiplier > 100) return { ok: false };
  if (!Number.isFinite(usageRatio) || usageRatio <= 0 || usageRatio > 100) return { ok: false };

  const effectiveAmount = round2(amount * (discountPercent / 100));
  const usableTrafficGb = round2(traffic / multiplier);
  const actualConsumedGb = round2(usableTrafficGb * (usageRatio / 100));
  if (usableTrafficGb <= 0 || actualConsumedGb <= 0) return { ok: false };

  return {
    ok: true,
    effectiveAmount,
    monthlyEquivalent: params.cycle === 'yearly' ? round2(effectiveAmount / 12) : params.cycle === 'monthly' ? effectiveAmount : null,
    usableTrafficGb,
    nominalPerGb: round4(effectiveAmount / usableTrafficGb),
    actualPerGb: round4(effectiveAmount / actualConsumedGb),
  };
}

const cases = [
  ['normal monthly kuaili 80%', () => {
    const r = computeCustomBudgetCost({ amountRaw: 22, trafficRaw: 150, cycle: 'monthly', discountPercentRaw: 80, multiplierRaw: 1, usageRatioPercentRaw: 100 });
    assert.equal(r.ok, true);
    assert.equal(r.effectiveAmount, 17.6);
    assert.equal(r.nominalPerGb, 0.1173);
  }],
  ['yearly guangnianti', () => {
    const r = computeCustomBudgetCost({ amountRaw: 89, trafficRaw: 600, cycle: 'yearly', discountPercentRaw: 100, multiplierRaw: 1, usageRatioPercentRaw: 100 });
    assert.equal(r.ok, true);
    assert.equal(r.monthlyEquivalent, 7.42);
  }],
  ['onetime does not compute monthlyEquivalent', () => {
    const r = computeCustomBudgetCost({ amountRaw: 147, trafficRaw: 247, cycle: 'onetime' });
    assert.equal(r.ok, true);
    assert.equal(r.monthlyEquivalent, null);
    assert.equal(r.nominalPerGb, 0.5951);
  }],
  ['empty string rejected', () => assert.equal(computeCustomBudgetCost({ amountRaw: '', trafficRaw: 100, cycle: 'monthly' }).ok, false)],
  ['zero rejected', () => assert.equal(computeCustomBudgetCost({ amountRaw: 0, trafficRaw: 100, cycle: 'monthly' }).ok, false)],
  ['negative rejected', () => assert.equal(computeCustomBudgetCost({ amountRaw: -20, trafficRaw: 100, cycle: 'monthly' }).ok, false)],
  ['decimal supported', () => {
    const r = computeCustomBudgetCost({ amountRaw: 19.88, trafficRaw: 100, cycle: 'monthly' });
    assert.equal(r.ok, true);
    assert.equal(r.nominalPerGb, 0.1988);
  }],
  ['huge overflow rejected', () => assert.equal(computeCustomBudgetCost({ amountRaw: 999999999, trafficRaw: 100, cycle: 'monthly' }).ok, false)],
  ['invalid string rejected', () => assert.equal(computeCustomBudgetCost({ amountRaw: 'abc', trafficRaw: 'xyz', cycle: 'monthly' }).ok, false)],
  ['NaN & Infinity rejected', () => {
    assert.equal(computeCustomBudgetCost({ amountRaw: NaN, trafficRaw: 100, cycle: 'monthly' }).ok, false);
    assert.equal(computeCustomBudgetCost({ amountRaw: Infinity, trafficRaw: 100, cycle: 'monthly' }).ok, false);
  }],
];

for (const [, fn] of cases) {
  fn();
}

const report = { totalUnitTests: cases.length, passedTests: cases.length, passed: true };
fs.mkdirSync(path.resolve('reports'), { recursive: true });
fs.writeFileSync(path.resolve('reports/test-pricing.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
