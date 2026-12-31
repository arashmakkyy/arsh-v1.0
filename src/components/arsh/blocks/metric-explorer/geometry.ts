import type { MetricDef, RangeDef, RangeId } from "./types";

export const END_DATE = new Date(Date.UTC(2026, 8, 22));

export const RANGES: RangeDef[] = [
  { id: "30D", days: 30, windowLabel: "Aug 24 – Sep 22", vsLabel: "vs 30 days ago", lastLabel: "last 30 days" },
  { id: "90D", days: 90, windowLabel: "Jun 25 – Sep 22", vsLabel: "vs 90 days ago", lastLabel: "last 90 days" },
  { id: "12M", days: 364, windowLabel: "Sep 24, 2025 – Sep 22, 2026", vsLabel: "vs 12 months ago", lastLabel: "last 12 months" },
];

const money = (v: number) => `$${v.toFixed(2)}M`;
const count = (v: number) => Math.floor(v).toLocaleString("en-US");
const pct = (v: number) => `${v.toFixed(1)}%`;

export const METRICS: MetricDef[] = [
  {
    id: "mrr",
    label: "MRR",
    tabLabel: "MRR",
    definition: "Monthly recurring revenue from active subscriptions, before refunds and credits.",
    changeKind: "percent",
    format: money,
    formatTick: money,
    domains: { "30D": [1.22, 1.3], "90D": [1.1, 1.3], "12M": [0.75, 1.35] },
  },
  {
    id: "accounts",
    label: "Active accounts",
    tabLabel: "Accounts",
    definition: "Paying workspaces with at least one member active in the last 7 days.",
    changeKind: "percent",
    format: count,
    formatTick: count,
    domains: { "30D": [2150, 2350], "90D": [2000, 2400], "12M": [1200, 2400] },
  },
  {
    id: "activation",
    label: "Activation rate",
    tabLabel: "Activation",
    definition: "New workspaces that invite a teammate within 7 days, trailing 28 days.",
    changeKind: "points",
    format: pct,
    formatTick: (v) => (Number.isInteger(v) ? `${v}%` : `${v.toFixed(1)}%`),
    domains: { "30D": [36, 44], "90D": [36, 44], "12M": [35, 45] },
  },
  {
    id: "nrr",
    label: "Net revenue retention",
    tabLabel: "NRR",
    definition: "Revenue kept and expanded from customers of a year ago, trailing 12 months.",
    changeKind: "points",
    format: pct,
    formatTick: (v) => `${Math.round(v)}%`,
    domains: { "30D": [112, 116], "90D": [112, 116], "12M": [104, 120] },
  },
];

export function dateAt(range: RangeDef, index: number): Date {
  const d = new Date(END_DATE);
  d.setUTCDate(d.getUTCDate() - range.days + index);
  return d;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDate(d: Date, year = false): string {
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}${year ? `, ${d.getUTCFullYear()}` : ""}`;
}

export function formatChange(metric: MetricDef, current: number, previous: number): string {
  const delta =
    metric.changeKind === "points" ? current - previous : (current / previous - 1) * 100;
  const sign = delta < 0 ? "−" : "+";
  const body = Math.abs(delta).toFixed(1);
  return metric.changeKind === "points" ? `${sign}${body} pts` : `${sign}${body}%`;
}

export function changeIsUp(current: number, previous: number): boolean {
  return current >= previous;
}

/** Chart plot geometry, measured from the reference at 610×180. */
export const PLOT = { left: 52, rightPad: 6, top: 8.5, bottom: 152.5, height: 180 };

export function xAt(width: number, count: number, index: number): number {
  const plotW = width - PLOT.left - PLOT.rightPad;
  return PLOT.left + ((index - 1) / (count - 2)) * plotW;
}

export function yAt(domain: [number, number], value: number): number {
  const [lo, hi] = domain;
  return PLOT.bottom - ((value - lo) / (hi - lo)) * (PLOT.bottom - PLOT.top);
}

export function linePath(width: number, domain: [number, number], values: number[]): string {
  return values
    .map((v, i) => `${i === 0 ? "M" : "L"}${xAt(width, values.length, i).toFixed(1)} ${yAt(domain, v).toFixed(1)}`)
    .join("");
}

export function sparkPath(values: number[]): string {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  return values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * 100;
      const y = 30 - ((v - lo) / (hi - lo || 1)) * 28;
      return `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join("");
}

/** X-axis tick indices per range, matching the reference label cadence. */
export function xTicks(rangeId: RangeId, count: number): number[] {
  if (rangeId === "30D") return [1, 8, 15, 22, 29];
  if (rangeId === "90D") return [5, 19, 33, 47, 61, 75, 89];
  return [8, 100, 190, 281].filter((i) => i < count);
}

export function xTickLabel(range: RangeDef, index: number): string {
  const d = dateAt(range, index);
  if (range.id === "12M") return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  return formatDate(d);
}
