import type { DeltaInfo, MetricTickerLabels, TickerMetric } from "./types";

export function formatValue(metric: TickerMetric, value: number, locale: string): string {
  const format = metric.format ?? { maximumFractionDigits: 0 };
  return new Intl.NumberFormat(locale, format).format(value);
}

function trimNumber(value: number, digits: number, locale: string): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

/** Builds the delta pill content for a change from `prev` to `next`. */
export function buildDelta(
  metric: TickerMetric,
  prev: number,
  next: number,
  locale: string,
  labels: MetricTickerLabels,
  count: number,
): DeltaInfo | null {
  const diff = next - prev;
  if (diff === 0) return null;
  const direction = diff > 0 ? 1 : -1;
  const mode = metric.delta ?? "percent";
  let text: string;
  let magnitude: number;
  if (mode === "percent") {
    magnitude = prev !== 0 ? Math.abs(diff / prev) * 100 : 0;
    text = `${trimNumber(magnitude, 1, locale)}%`;
  } else if (metric.format?.style === "percent") {
    const digits = metric.format.maximumFractionDigits ?? 0;
    magnitude = Math.abs(diff) * 100;
    text = `${trimNumber(magnitude, digits, locale)} ${labels.points}`;
  } else {
    magnitude = Math.abs(diff);
    text = formatValue(metric, magnitude, locale);
  }
  const roundedZero = Number.parseFloat(text.replace(/[^0-9.]/g, "")) === 0;
  const goodDirection = (metric.positive ?? "up") === "up" ? 1 : -1;
  const tone = roundedZero ? "neutral" : direction === goodDirection ? "good" : "bad";
  const word = direction > 0 ? labels.up : labels.down;
  return { direction, tone, text, ariaText: `${word} ${text}`, count, flashing: true };
}

export function trendOf(history: readonly number[]): -1 | 0 | 1 {
  if (history.length < 2) return 0;
  const first = history[0] ?? 0;
  const last = history[history.length - 1] ?? first;
  if (last > first) return 1;
  if (last < first) return -1;
  return 0;
}

export interface SparkGeometry {
  line: string;
  area: string;
  endX: number;
  endY: number;
}

/** Sparkline path in a 216x56 box, 4px vertical padding. */
export function sparkGeometry(history: readonly number[]): SparkGeometry {
  const width = 216;
  const height = 56;
  const pad = 4;
  const min = Math.min(...history);
  const max = Math.max(...history);
  const span = max - min || 1;
  const points = history.map((value, index) => {
    const x = history.length > 1 ? (index / (history.length - 1)) * width : width;
    const y = pad + (1 - (value - min) / span) * (height - pad * 2);
    return [x, y] as const;
  });
  const line = points
    .map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  const last = points[points.length - 1] ?? [width, height / 2];
  return {
    line,
    area: `${line} L${width} ${height} L0 ${height} Z`,
    endX: last[0],
    endY: last[1],
  };
}
