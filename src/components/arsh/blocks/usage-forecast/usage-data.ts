export type MetricId = "api" | "storage" | "seats";

export interface Metric {
  id: MetricId;
  label: string;
  /** Suffix rendered after values, e.g. "M", " TB", " seats". */
  unit: string;
  decimals: number;
  budget: number;
  budgetStep: number;
  budgetMin: number;
  budgetMax: number;
  axisMin: number;
  axisMax: number;
  axisTicks: number[];
  /** Cost per unit of forecast usage above budget. */
  rate: number;
  rateLabel: string;
  /** Daily readings Sep 1–22 (today). */
  actual: number[];
  /** Forecast readings Sep 23–30 with likely-range bounds. */
  forecast: number[];
  bandLo: number[];
  bandHi: number[];
}

export const TODAY = 22;
export const PERIOD_DAYS = 30;

export const METRICS: Metric[] = [
  {
    id: "api",
    label: "API calls",
    unit: "M",
    decimals: 1,
    budget: 38,
    budgetStep: 0.5,
    budgetMin: 20,
    budgetMax: 50,
    axisMin: 0,
    axisMax: 50,
    axisTicks: [0, 10, 20, 30, 40, 50],
    rate: 200,
    rateLabel: "At $0.20 per 1k calls",
    actual: [1.7, 3.3, 5.0, 6.7, 7.4, 8.1, 9.8, 11.5, 13.1, 14.8, 16.5, 17.3, 18.1, 19.9, 21.6, 23.4, 25.1, 27.0, 27.7, 28.5, 30.4, 32.3],
    forecast: [34.1, 36.0, 37.9, 38.7, 39.5, 41.4, 43.3, 45.245],
    bandLo: [33.7, 35.3, 36.9, 37.5, 38.2, 39.9, 41.6, 43.3],
    bandHi: [34.8, 37.0, 39.2, 40.3, 41.4, 43.6, 45.8, 47.9],
  },
  {
    id: "storage",
    label: "Storage",
    unit: " TB",
    decimals: 2,
    budget: 4,
    budgetStep: 0.1,
    budgetMin: 3,
    budgetMax: 4.5,
    axisMin: 2,
    axisMax: 4.5,
    axisTicks: [2, 2.5, 3, 3.5, 4, 4.5],
    rate: 0,
    rateLabel: "Within budget",
    actual: [3.15, 3.18, 3.21, 3.25, 3.26, 3.27, 3.31, 3.34, 3.37, 3.25, 3.28, 3.3, 3.31, 3.34, 3.37, 3.4, 3.44, 3.48, 3.49, 3.5, 3.54, 3.57],
    forecast: [3.61, 3.64, 3.68, 3.69, 3.7, 3.74, 3.77, 3.81],
    bandLo: [3.57, 3.58, 3.6, 3.59, 3.59, 3.61, 3.63, 3.65],
    bandHi: [3.66, 3.73, 3.79, 3.83, 3.87, 3.92, 3.98, 4.04],
  },
  {
    id: "seats",
    label: "Seats",
    unit: " seats",
    decimals: 0,
    budget: 200,
    budgetStep: 1,
    budgetMin: 160,
    budgetMax: 240,
    axisMin: 140,
    axisMax: 240,
    axisTicks: [140, 160, 180, 200, 220, 240],
    rate: 24,
    rateLabel: "At $24 per seat",
    actual: [186, 187, 189, 190, 190, 190, 191, 193, 194, 195, 195, 195, 196, 197, 198, 199, 201, 202, 202, 202, 203, 205],
    forecast: [206, 207, 208, 209, 209, 210, 211, 212.17],
    bandLo: [205, 206, 206, 206, 206, 206, 207, 208],
    bandHi: [208, 210, 211, 212, 213, 215, 217, 218],
  },
];

export const ALERT_THRESHOLDS = [50, 80, 100] as const;

export function formatValue(metric: Metric, value: number): string {
  return value.toFixed(metric.decimals);
}

export function formatAxisTick(metric: Metric, value: number): string {
  if (metric.id === "api") return value === 0 ? "0" : `${value}M`;
  if (metric.id === "storage") return `${Number(value.toFixed(1))} TB`;
  return `${value}`;
}

/** All daily values Sep 1–30: measured then forecast. */
export function series(metric: Metric): number[] {
  return [...metric.actual, ...metric.forecast];
}

/**
 * Fractional day (Sep 1 = 1) where `values` first reaches `target`,
 * linearly interpolated between days; null when never reached.
 * Day 0 is the period start (value `startValue`).
 */
export function crossingDay(values: number[], target: number, startValue: number): number | null {
  let prevDay = 0;
  let prev = startValue;
  for (let i = 0; i < values.length; i++) {
    const day = i + 1;
    const value = values[i]!;
    if (value >= target) {
      if (prev >= target) return prevDay;
      const span = value - prev;
      return span > 0 ? prevDay + (target - prev) / span : day;
    }
    prevDay = day;
    prev = value;
  }
  return null;
}

/** First whole day whose reading reaches `target`, or null. */
export function reachedDay(values: number[], target: number): number | null {
  const index = values.findIndex((value) => value >= target);
  return index === -1 ? null : index + 1;
}

export function formatBudget(metric: Metric, budget: number): string {
  if (metric.id === "storage") return budget.toFixed(1);
  const text = budget.toFixed(metric.decimals);
  return metric.id === "api" ? text.replace(/\.0$/, "") : text;
}
