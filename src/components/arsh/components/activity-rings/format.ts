import type { ActivityRingsMetric } from "./types";

const formatters = [
  new Intl.NumberFormat("en-US", { numberingSystem: "latn", minimumFractionDigits: 0, maximumFractionDigits: 0 }),
  new Intl.NumberFormat("en-US", { numberingSystem: "latn", minimumFractionDigits: 1, maximumFractionDigits: 1 }),
] as const;

const BUILT_IN = ["var(--ring-1)", "var(--ring-2)", "var(--ring-3)"] as const;

/** Finite, non-negative amount or zero. */
export function safeAmount(value: number | undefined): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, value) : 0;
}

/** Raw ratio of value to goal. A non-positive goal counts as zero progress. */
export function goalRatio(value: number | undefined, goal: number): number {
  if (!Number.isFinite(goal) || goal <= 0) return 0;
  return safeAmount(value) / goal;
}

/** Rounded percentage of goal reached. */
export function goalPercent(value: number | undefined, goal: number): number {
  return Math.round(goalRatio(value, goal) * 100);
}

/** Mean completion across metrics, each capped at 100%. */
export function averagePercent(metrics: ActivityRingsMetric[], values: Record<string, number>): number {
  if (metrics.length === 0) return 0;
  const total = metrics.reduce((sum, metric) => sum + Math.min(1, goalRatio(values[metric.id], metric.goal)), 0);
  return Math.round((total / metrics.length) * 100);
}

export function decimalsFor(value: number): 0 | 1 {
  return Number.isFinite(value) && Math.abs(value - Math.round(value)) > 1e-9 ? 1 : 0;
}

/** Locale-stable amount text: whole numbers stay whole, fractions keep one decimal. */
export function formatAmount(value: number, decimals = decimalsFor(value)): string {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  return formatters[decimals === 1 ? 1 : 0].format(safe);
}

/** Formats an in-flight counter value with the target's decimal places. */
export function formatCount(value: number, decimals: 0 | 1): string {
  return formatters[decimals].format(Math.max(0, Number.isFinite(value) ? value : 0));
}

/** Built-in indigo, amber, and sage palette, cycling when there are more than three metrics. */
export function resolveMetricColors(metrics: ActivityRingsMetric[]): string[] {
  return metrics.map((metric, index) => metric.color ?? BUILT_IN[index % BUILT_IN.length] ?? BUILT_IN[0]);
}

export function truncate(text: string, max: number): string {
  const chars = [...text];
  if (chars.length <= max) return text;
  return `${chars.slice(0, Math.max(1, max - 1)).join("").trimEnd()}…`;
}
