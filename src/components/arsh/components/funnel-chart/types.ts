import type { Ref } from "react";

export interface FunnelStage {
  key: string;
  label: string;
  /** Total for the step; use without segments. */
  value?: number;
  /** Per-segment counts keyed by segment key; use with segments. */
  values?: Record<string, number>;
}

export interface FunnelSegment {
  key: string;
  label: string;
}

export type FunnelView = "total" | "split" | (string & {});
export type FunnelOrientation = "auto" | "horizontal" | "vertical";

export interface FunnelChartProps {
  stages: FunnelStage[];
  segments?: FunnelSegment[];
  label: string;
  unit?: string;
  view?: FunnelView;
  flow?: boolean;
  orientation?: FunnelOrientation;
  height?: number;
  formatValue?: (value: number) => string;
  activeIndex?: number | null;
  onActiveChange?: (index: number | null) => void;
  emptyLabel?: string;
  ref?: Ref<HTMLElement>;
  className?: string;
}
