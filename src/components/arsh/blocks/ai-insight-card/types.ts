import type { ReactNode } from "react";

export interface InsightMetric {
  label: string;
  period: string;
  value: number;
  previous: number;
  comparisonLabel?: string;
  series: number[];
  previousSeries: number[];
  points: string[];
  legend?: { current: string; previous: string };
  format?: (value: number) => string;
  lowerIsBetter?: boolean;
}

export interface InsightDriver {
  id: string;
  label: string;
  delta: number;
  point: number;
}

export interface InsightSegment {
  text: string;
  driver?: string;
}

export interface Insight {
  segments: InsightSegment[];
  drivers: InsightDriver[];
}

export interface InsightFollowUp {
  id: string;
  label: string;
  insight?: Insight;
}

export interface InsightMeta {
  label: string;
  icon?: ReactNode;
}

export interface InsightLabels {
  explain?: string;
  stop?: string;
  hide?: string;
  retry?: string;
  error?: string;
}

export interface AiInsightCardProps {
  metric?: InsightMetric;
  insight?: Insight;
  followUps?: InsightFollowUp[];
  explain?: (request: {
    metric: InsightMetric;
    followUp?: InsightFollowUp;
    signal: AbortSignal;
  }) => Promise<Insight>;
  onExplain?: (followUp?: InsightFollowUp) => void;
  autoPlay?: boolean;
  thinkingLabel?: string;
  source?: InsightMeta | null;
  model?: InsightMeta | null;
  labels?: InsightLabels;
  className?: string;
}

export const formatMoneyK = (value: number) =>
  `$${Math.abs(value).toFixed(1)}k`;

export const signedMoneyK = (value: number) =>
  `${value < 0 ? "−" : "+"}$${Math.abs(value).toFixed(1)}k`;
