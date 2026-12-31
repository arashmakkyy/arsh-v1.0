export interface RevenueMonth {
  label: string;
  short: string;
  year: number;
  month: number; // 0-11
  newMrr: number; // $k
  expansion: number; // $k
  churn: number; // $k, positive magnitude
  netNew: number; // $k
  mrr: number; // $k, end of month
}

// Seeded sample series: Sep 2024 – Aug 2026 (values in $k).
const RAW: Array<[number, number, number, number]> = [
  [47.4, 14.9, 24.0, 38.3], [54.8, 17.1, 21.0, 50.9], [46.6, 15.8, 22.6, 39.8],
  [41.2, 17.9, 24.6, 34.5], [53.1, 16.8, 23.3, 46.6], [54.1, 18.0, 39.1, 33.0],
  [64.7, 17.2, 34.5, 47.4], [54.6, 20.0, 24.9, 49.7], [58.0, 19.5, 25.3, 52.2],
  [58.2, 19.0, 25.1, 52.1], [47.7, 21.0, 27.0, 41.7], [52.9, 19.5, 31.1, 41.3],
  [67.6, 20.1, 27.7, 60.0], [63.3, 29.7, 29.8, 63.2], [61.0, 31.6, 29.5, 63.1],
  [47.0, 31.3, 29.6, 48.7], [67.2, 32.8, 33.6, 66.4], [68.3, 28.2, 31.1, 65.4],
  [72.5, 31.5, 34.1, 69.9], [71.9, 31.7, 35.7, 67.9], [70.8, 30.2, 36.4, 64.6],
  [72.0, 31.3, 32.2, 71.1], [66.0, 30.1, 37.9, 58.2], [63.4, 33.6, 35.4, 61.6],
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const START_MRR = 1269.4; // Aug 2024, $k

export const REVENUE_MONTHS: RevenueMonth[] = (() => {
  let mrr = START_MRR;
  return RAW.map(([newMrr, expansion, churn, netNew], i) => {
    mrr += netNew;
    const month = (8 + i) % 12;
    const year = 2024 + Math.floor((8 + i) / 12);
    return { label: `${MONTHS[month]} ${year}`, short: MONTHS[month] ?? "", year, month, newMrr, expansion, churn, netNew, mrr };
  });
})();

// Aggregates for the 24 months before the seeded series (comparison base).
export const PRIOR_24 = { netAvg: 32.7, churnRate: 1.88 };

export function rangeLabel(start: number, end: number): string {
  const a = REVENUE_MONTHS[start];
  const b = REVENUE_MONTHS[end];
  if (!a || !b) return "";
  if (a.year === b.year) return `${a.short} – ${b.short} ${b.year}`;
  return `${a.label} – ${b.label}`;
}

export interface Kpis {
  mrr: number;
  mrrChange: number; // %
  mrrSince: string;
  netAvg: number;
  netChange: number; // %
  churnRate: number; // %
  churnDelta: number; // pts
  prevLabel: string;
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);
const churnRateOf = (ms: RevenueMonth[]) => avg(ms.map((m) => (m.churn / (m.mrr - m.netNew)) * 100));

export function computeKpis(start: number, end: number): Kpis {
  const sel = REVENUE_MONTHS.slice(start, end + 1);
  const n = sel.length;
  const prev = REVENUE_MONTHS.slice(Math.max(0, start - n), start);
  const last = sel[sel.length - 1];
  const before = start > 0 ? REVENUE_MONTHS[start - 1] : undefined;
  const baseMrr = before ? before.mrr : START_MRR;
  const since = before ? before.label : "Aug 2024";
  const netAvg = avg(sel.map((m) => m.netNew));
  const churnRate = churnRateOf(sel);
  const prevNet = prev.length === n ? avg(prev.map((m) => m.netNew)) : PRIOR_24.netAvg;
  const prevChurn = prev.length === n ? churnRateOf(prev) : PRIOR_24.churnRate;
  return {
    mrr: last ? last.mrr : 0,
    mrrChange: ((last ? last.mrr : 0) / baseMrr - 1) * 100,
    mrrSince: since,
    netAvg,
    netChange: (netAvg / prevNet - 1) * 100,
    churnRate,
    churnDelta: churnRate - prevChurn,
    prevLabel: `vs previous ${n} months`,
  };
}

export const fmtK = (v: number) => {
  const s = Math.abs(v).toFixed(1).replace(/\.0$/, "");
  return `${v < 0 ? "−" : ""}$${s}k`;
};
export const fmtMrr = (v: number) => `$${(v / 1000).toFixed(2)}M`;
export const fmtPct = (v: number) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(1)}%`;
