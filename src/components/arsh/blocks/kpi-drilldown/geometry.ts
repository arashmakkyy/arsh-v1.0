import type { Kpi, KpiRange } from "./types";

export const RANGES: { value: KpiRange; label: string; days: number }[] = [
  { value: "7", label: "7 days", days: 7 },
  { value: "30", label: "30 days", days: 30 },
  { value: "90", label: "90 days", days: 90 },
];

export interface Windows {
  current: number[];
  previous: number[];
  value: number;
  previousValue: number;
  /** Percent for totals, points for rates. */
  change: number;
}

export function windows(kpi: Kpi, days: number): Windows {
  const s = kpi.series;
  const current = s.slice(-days);
  const previous = s.slice(-2 * days, -days);
  const value = current[current.length - 1] ?? 0;
  const previousValue = previous[previous.length - 1] ?? value;
  const change =
    kpi.kind === "rate" ? value - previousValue : (value / previousValue - 1) * 100;
  return { current, previous, value, previousValue, change };
}

/** Linear resample to a fixed point count so ranges morph in place. */
export function resample(values: number[], count: number): number[] {
  if (values.length < 2) return Array(count).fill(values[0] ?? 0);
  return Array.from({ length: count }, (_, i) => {
    const t = (i / (count - 1)) * (values.length - 1);
    const lo = Math.floor(t);
    const hi = Math.min(values.length - 1, lo + 1);
    return values[lo]! + (values[hi]! - values[lo]!) * (t - lo);
  });
}

export function linePath(points: { x: number; y: number }[]): string {
  return points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join("");
}

export function areaPath(points: { x: number; y: number }[], baseY: number): string {
  if (!points.length) return "";
  const last = points[points.length - 1]!;
  return `${linePath(points)}L${last.x.toFixed(2)},${baseY}L0,${baseY}Z`;
}

export function formatValue(kpi: Kpi, v: number): string {
  switch (kpi.format) {
    case "eur-k":
      return `€${(v / 1000).toFixed(1)}k`;
    case "eur":
      return `€${v.toFixed(1)}`;
    case "count":
      return Math.round(v).toLocaleString("en-US");
    case "percent":
      return `${v.toFixed(1)}%`;
  }
}

/** Signed change text: "+3.3%", "−0.2 pts", "0.0 pts" (nbsp before pts). */
export function formatChange(kpi: Kpi, change: number): string {
  const rounded = Math.round(change * 10) / 10;
  const sign = rounded > 0 ? "+" : rounded < 0 ? "−" : "";
  const num = Math.abs(rounded).toFixed(1);
  return kpi.kind === "rate" ? `${sign}${num} pts` : `${sign}${num}%`;
}

/** Whether a change reads as good, bad, or flat (arrow + color). */
export function changeTone(kpi: Kpi, change: number): "good" | "bad" | "flat" {
  const rounded = Math.round(change * 10) / 10;
  if (rounded === 0) return "flat";
  const up = rounded > 0;
  return up !== Boolean(kpi.lowerIsBetter) ? "good" : "bad";
}

export function dateAt(endIso: string, daysAgo: number): Date {
  const d = new Date(`${endIso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDate(d: Date): string {
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}
