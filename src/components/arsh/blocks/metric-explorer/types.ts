export type MetricId = "mrr" | "accounts" | "activation" | "nrr";
export type RangeId = "30D" | "90D" | "12M";

export interface MetricDef {
  id: MetricId;
  label: string;
  tabLabel: string;
  definition: string;
  /** "percent" metrics report change in points, others in percent. */
  changeKind: "percent" | "points";
  format: (value: number) => string;
  formatTick: (value: number) => string;
  /** Fixed y-axis domain per range: [min, max]. */
  domains: Record<RangeId, [number, number]>;
}

export interface RangeDef {
  id: RangeId;
  days: number;
  windowLabel: string;
  vsLabel: string;
  lastLabel: string;
}

export interface MetricExplorerLabels {
  title: string;
  updated: string;
  thisPeriod: string;
  previousPeriod: string;
  closeChart: string;
  chartRange: string;
  metricTabs: string;
  days30: string;
  closedAnnouncement: string;
}

export const DEFAULT_LABELS: MetricExplorerLabels = {
  title: "Growth metrics",
  updated: "Updated Sep 22, 2026",
  thisPeriod: "This period",
  previousPeriod: "Previous period",
  closeChart: "Close chart",
  chartRange: "Chart range",
  metricTabs: "Metric",
  days30: "30 days",
  closedAnnouncement: "Chart closed. 4 metrics shown.",
};

export interface MetricExplorerProps {
  labels?: Partial<MetricExplorerLabels>;
  className?: string;
}
