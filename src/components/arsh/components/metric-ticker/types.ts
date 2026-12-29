import type { CSSProperties } from "react";

export interface TickerMetric {
  id: string;
  label: string;
  value: number;
  format?: Intl.NumberFormatOptions;
  delta?: "percent" | "absolute";
  positive?: "up" | "down";
  history?: readonly number[];
  caption?: string;
}

export interface MetricTickerLabels {
  trendingUp: string;
  trendingDown: string;
  holdingSteady: string;
  low: string;
  high: string;
  /** Panel caption when a metric has no caption of its own. */
  lastUpdates: (count: number) => string;
  up: string;
  down: string;
  points: string;
}

export const DEFAULT_LABELS: MetricTickerLabels = {
  trendingUp: "Trending up",
  trendingDown: "Trending down",
  holdingSteady: "Holding steady",
  low: "Low",
  high: "High",
  lastUpdates: (count) => `Last ${count} updates`,
  up: "up",
  down: "down",
  points: "pts",
};

export interface MetricTickerProps {
  metrics: readonly TickerMetric[];
  overflow?: "marquee" | "scroll";
  speed?: number;
  flashDuration?: number;
  historyLength?: number;
  locale?: string;
  label?: string;
  labels?: Partial<MetricTickerLabels>;
  className?: string;
  style?: CSSProperties;
}

export type DeltaTone = "good" | "bad" | "neutral";

export interface DeltaInfo {
  direction: -1 | 0 | 1;
  tone: DeltaTone;
  text: string;
  ariaText: string;
  count: number;
  flashing: boolean;
}
