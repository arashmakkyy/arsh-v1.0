import type { MetricId, RangeId } from "./types";

/** Deterministic 200-day sample series ending 11 Nov 2026. */
export const END = new Date(2026, 10, 11);
export const DAYS = 200;

const seed = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const gauss = (i: number, at: number, width: number) =>
  Math.exp(-((i - at) ** 2) / (2 * width * width));


/** Anchored daily visitors, Sep 13 – Nov 11 (previous + current 30d windows). */
const ANCHORED_PREV = [1223, 1590, 1560, 1500, 1508, 1610, 1217, 1223, 1655, 1577, 1545, 1617, 1665, 1275, 1315, 1715, 1648, 1655, 1650, 1702, 1325, 1302, 1698, 1662, 1590, 1595, 1685, 1260, 1252, 1677];
const ANCHORED_CUR = [1580, 1540, 1605, 1645, 1258, 1298, 1685, 1627, 3788, 2622, 2183, 1515, 1412, 1808, 1760, 1688, 1705, 1802, 1345, 1338, 1783, 2928, 2510, 2338, 2183, 1555, 1510, 1867, 1745, 1720];

function buildVisitors(): number[] {
  const raw: number[] = [];
  for (let i = 0; i < DAYS; i++) {
    const trend = 1120 + i * 1.45;
    const weekly = Math.sin((i % 7) * 0.9) * 90;
    const noise = (seed(i) - 0.5) * 180;
    // Launch spike 21 Oct (index 178) and a second wave 3 Nov (index 191).
    const spikes = gauss(i, 178, 0.72) * 1720 + gauss(i, 180, 1.3) * 460
      + gauss(i, 191, 0.95) * 860 + gauss(i, 193, 1.6) * 380
      + gauss(i, 120, 2) * 500 + gauss(i, 62, 2.2) * 420
      - gauss(i, 173, 1.2) * 330 - gauss(i, 182, 1.2) * 310 - gauss(i, 189, 1) * 290;
    raw.push(Math.max(420, trend + weekly + noise + spikes));
  }
  const scaleWindow = (from: number, to: number, target: number) => {
    const sum = raw.slice(from, to).reduce((a, b) => a + b, 0);
    for (let i = from; i < to; i++) raw[i] = ((raw[i] ?? 0) / sum) * target;
  };
  for (let i = 0; i < 30; i++) {
    raw[DAYS - 60 + i] = ANCHORED_PREV[i]!;
    raw[DAYS - 30 + i] = ANCHORED_CUR[i]!;
  }
  scaleWindow(DAYS - 30, DAYS, 55333); // Oct 13 – Nov 11
  scaleWindow(DAYS - 60, DAYS - 30, 45490); // previous period
  return raw;
}

export const VISITORS = buildVisitors();

export interface Window { from: number; to: number; label: string; short: string }

export function rangeWindow(range: RangeId): Window {
  switch (range) {
    case "7d": return { from: DAYS - 7, to: DAYS, label: "Last 7 days", short: "7 days" };
    case "90d": return { from: DAYS - 90, to: DAYS, label: "Last 90 days", short: "90 days" };
    case "mtd": return { from: DAYS - 11, to: DAYS, label: "Month to date", short: "MTD" };
    case "lastMonth": return { from: DAYS - 42, to: DAYS - 11, label: "Last month", short: "Last month" };
    default: return { from: DAYS - 30, to: DAYS, label: "Last 30 days", short: "30 days" };
  }
}

export const dayDate = (i: number) => new Date(END.getFullYear(), END.getMonth(), END.getDate() - (DAYS - 1 - i));
export const fmtDay = (i: number) =>
  dayDate(i).toLocaleDateString("en-US", { month: "short", day: "numeric" });

export interface MetricDef {
  id: MetricId; label: string; invert?: boolean;
  format: (v: number) => string;
}
export const fmtInt = (v: number) => Math.round(v).toLocaleString("en-US");
export const fmtDur = (s: number) => `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, "0")}s`;

export const METRICS: MetricDef[] = [
  { id: "visitors", label: "Visitors", format: fmtInt },
  { id: "pageviews", label: "Page views", format: fmtInt },
  { id: "signups", label: "Signups", format: fmtInt },
  { id: "bounce", label: "Bounce rate", invert: true, format: (v) => `${v.toFixed(1)}%` },
  { id: "duration", label: "Visit duration", format: fmtDur },
];

/** Daily values for a metric at site/filter scale 1 (web, unfiltered). */
export function dailySeries(metric: MetricId, pvRatio: number, conv: number, bounce: number, duration: number): number[] {
  return VISITORS.map((v, i) => {
    const wobble = 1 + (seed(i * 3 + 7) - 0.5) * 0.05;
    switch (metric) {
      case "visitors": return v;
      case "pageviews": return v * pvRatio * wobble;
      case "signups": return v * conv * (1 + (seed(i * 5 + 1) - 0.5) * 0.22);
      case "bounce": return bounce + (seed(i * 7 + 2) - 0.5) * 5 - gauss(i, 178, 1.2) * 3;
      case "duration": return duration * (1 + (seed(i * 11 + 3) - 0.5) * 0.14);
    }
  });
}

export function aggregate(values: number[], metric: MetricId, from: number, to: number): number {
  const slice = values.slice(Math.max(0, from), to);
  const sum = slice.reduce((a, b) => a + b, 0);
  return metric === "bounce" || metric === "duration" ? sum / Math.max(1, slice.length) : sum;
}
