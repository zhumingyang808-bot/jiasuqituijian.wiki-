export type BillingCycle = 'monthly' | 'yearly' | 'onetime' | 'custom';

export interface PriceCalcInput {
  price: number | null;
  billingCycle: BillingCycle;
  trafficGb: number | null;
  /** Only set when a yearly plan has confirmed monthly refresh count (e.g. 12) */
  yearlyRefreshMonths?: number | null;
  multiplier?: number | null;
  discountRate?: number | null; // e.g. 0.8 for 20% off
}

export interface PriceCalcResult {
  valid: boolean;
  effectivePrice: number | null;
  monthlyEquivalent: number | null;
  totalTrafficGb: number | null;
  usableTrafficGb: number | null;
  pricePerGb: number | null;
  note: string;
}

/**
 * 统一计费模块：严格区分月付、年付折合月均、年付首付、一次性总价。
 * 未知流量不按 0GB 算，不参与每 GB 排序；倍率、折扣仅在明确提供时参与计算。
 */
export function calculatePlanMetrics(input: PriceCalcInput): PriceCalcResult {
  const { price, billingCycle, trafficGb, yearlyRefreshMonths, multiplier, discountRate } = input;

  if (price === null || !Number.isFinite(price) || price <= 0) {
    return {
      valid: false,
      effectivePrice: null,
      monthlyEquivalent: null,
      totalTrafficGb: null,
      usableTrafficGb: null,
      pricePerGb: null,
      note: '价格数据缺失或无效',
    };
  }

  const safeDiscount =
    discountRate !== undefined &&
    discountRate !== null &&
    Number.isFinite(discountRate) &&
    discountRate > 0 &&
    discountRate <= 1
      ? discountRate
      : 1;

  const effectivePrice = round2(price * safeDiscount);
  const safeMultiplier =
    multiplier !== undefined && multiplier !== null && Number.isFinite(multiplier) && multiplier > 0
      ? multiplier
      : 1;

  if (billingCycle === 'monthly') {
    const validTraffic = trafficGb !== null && Number.isFinite(trafficGb) && trafficGb > 0 ? trafficGb : null;
    const usable = validTraffic !== null ? round2(validTraffic / safeMultiplier) : null;
    const perGb = usable !== null && usable > 0 ? round4(effectivePrice / usable) : null;
    return {
      valid: true,
      effectivePrice,
      monthlyEquivalent: effectivePrice,
      totalTrafficGb: validTraffic,
      usableTrafficGb: usable,
      pricePerGb: perGb,
      note: validTraffic === null ? '月度流量未标注，不参与每 GB 单价计算' : '按月付实付金额 ÷ 月度可用流量核算',
    };
  }

  if (billingCycle === 'yearly') {
    const monthlyEquivalent = round2(effectivePrice / 12);
    const validMonthlyTraffic =
      trafficGb !== null && Number.isFinite(trafficGb) && trafficGb > 0 ? trafficGb : null;
    const confirmedMonths =
      yearlyRefreshMonths !== undefined &&
      yearlyRefreshMonths !== null &&
      Number.isFinite(yearlyRefreshMonths) &&
      yearlyRefreshMonths > 0
        ? yearlyRefreshMonths
        : null;

    if (validMonthlyTraffic !== null && confirmedMonths !== null) {
      const totalTrafficGb = round2(validMonthlyTraffic * confirmedMonths);
      const usable = round2(totalTrafficGb / safeMultiplier);
      const perGb = usable > 0 ? round4(effectivePrice / usable) : null;
      return {
        valid: true,
        effectivePrice,
        monthlyEquivalent,
        totalTrafficGb,
        usableTrafficGb: usable,
        pricePerGb: perGb,
        note: `按年付实付金额 ÷ 全年确认流量（${confirmedMonths} 次刷新）核算`,
      };
    }

    return {
      valid: true,
      effectivePrice,
      monthlyEquivalent,
      totalTrafficGb: null,
      usableTrafficGb: null,
      pricePerGb: null,
      note: '年付需以全年总价结算，全年刷新次数未全部明确时不反推全年每 GB 单价',
    };
  }

  if (billingCycle === 'onetime') {
    const validTraffic = trafficGb !== null && Number.isFinite(trafficGb) && trafficGb > 0 ? trafficGb : null;
    const usable = validTraffic !== null ? round2(validTraffic / safeMultiplier) : null;
    const perGb = usable !== null && usable > 0 ? round4(effectivePrice / usable) : null;
    return {
      valid: true,
      effectivePrice,
      monthlyEquivalent: null,
      totalTrafficGb: validTraffic,
      usableTrafficGb: usable,
      pricePerGb: perGb,
      note: '按一次性总价 ÷ 一次性总流量核算，不折算为月付价格',
    };
  }

  return {
    valid: true,
    effectivePrice,
    monthlyEquivalent: null,
    totalTrafficGb: trafficGb !== null && Number.isFinite(trafficGb) && trafficGb > 0 ? trafficGb : null,
    usableTrafficGb: null,
    pricePerGb: null,
    note: '特殊计费周期，以服务商结算页为准，不参与常规月付单价排序',
  };
}

export function round2(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

export function round4(val: number): number {
  return Math.round((val + Number.EPSILON) * 10000) / 10000;
}

export function formatYuan(val: number | null): string {
  if (val === null || !Number.isFinite(val)) return '—';
  return Number.isInteger(val) ? `¥${val}` : `¥${val.toFixed(2)}`;
}

export function formatPerGb(val: number | null): string {
  if (val === null || !Number.isFinite(val)) return '不参与排序';
  return `¥${val.toFixed(3)}/GB`;
}

export function formatCycleLabel(cycle: BillingCycle): string {
  switch (cycle) {
    case 'monthly':
      return '月付';
    case 'yearly':
      return '年付';
    case 'onetime':
      return '一次性不限时';
    case 'custom':
      return '按结算页周期';
  }
}

/**
 * 成本计算器纯函数：支持单元测试与浏览器工具共用，严格防护 NaN/Infinity/负数/非法字符串。
 */
export function computeCustomBudgetCost(params: {
  amountRaw: unknown;
  trafficRaw: unknown;
  cycle: BillingCycle;
  discountPercentRaw?: unknown;
  multiplierRaw?: unknown;
  usageRatioPercentRaw?: unknown;
}) {
  const amount = Number(params.amountRaw);
  const traffic = Number(params.trafficRaw);
  const discountPercent =
    params.discountPercentRaw === undefined || params.discountPercentRaw === ''
      ? 100
      : Number(params.discountPercentRaw);
  const multiplier =
    params.multiplierRaw === undefined || params.multiplierRaw === ''
      ? 1
      : Number(params.multiplierRaw);
  const usageRatio =
    params.usageRatioPercentRaw === undefined || params.usageRatioPercentRaw === ''
      ? 100
      : Number(params.usageRatioPercentRaw);

  if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000) {
    return { ok: false as const, error: '请输入大于 0 且不超过 1,000,000 的有效金额' };
  }
  if (!Number.isFinite(traffic) || traffic <= 0 || traffic > 10_000_000) {
    return { ok: false as const, error: '请输入大于 0 且不超过 10,000,000 GB 的有效流量' };
  }
  if (!Number.isFinite(discountPercent) || discountPercent <= 0 || discountPercent > 100) {
    return { ok: false as const, error: '折扣比例须在 1%–100% 之间（如 80 表示 8 折）' };
  }
  if (!Number.isFinite(multiplier) || multiplier <= 0 || multiplier > 100) {
    return { ok: false as const, error: '流量倍率须在 0.1–100 之间' };
  }
  if (!Number.isFinite(usageRatio) || usageRatio <= 0 || usageRatio > 100) {
    return { ok: false as const, error: '预计利用率须在 1%–100% 之间' };
  }

  const effectiveAmount = round2(amount * (discountPercent / 100));
  const usableTrafficGb = round2(traffic / multiplier);
  const actualConsumedGb = round2(usableTrafficGb * (usageRatio / 100));

  if (usableTrafficGb <= 0 || actualConsumedGb <= 0) {
    return { ok: false as const, error: '有效可用流量过低，请检查倍率与利用率设置' };
  }

  const nominalPerGb = round4(effectiveAmount / usableTrafficGb);
  const actualPerGb = round4(effectiveAmount / actualConsumedGb);
  const monthlyEquivalent =
    params.cycle === 'yearly'
      ? round2(effectiveAmount / 12)
      : params.cycle === 'monthly'
        ? effectiveAmount
        : null;

  return {
    ok: true as const,
    cycle: params.cycle,
    effectiveAmount,
    monthlyEquivalent,
    usableTrafficGb,
    actualConsumedGb,
    nominalPerGb,
    actualPerGb,
    annualProjection: params.cycle === 'monthly' ? round2(effectiveAmount * 12) : params.cycle === 'yearly' ? effectiveAmount : null,
  };
}
