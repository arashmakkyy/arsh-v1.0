import type { Ref } from "react";

export interface StreamPoint {
  /** Timestamp in milliseconds. Points must be append-only, ascending. */
  t: number;
  value: number;
  /** `true` flags an anomaly; a string also becomes the marker tag. */
  anomaly?: boolean | string;
}

export interface RealtimeStreamLabels {
  live: string;
  paused: string;
  /** Suffix after the queued count while held, e.g. "Paused, 2 new". */
  newSuffix: string;
  pauseStream: string;
  resumeStream: string;
  anomaly: string;
  time: string;
  value: string;
  note: string;
  now: string;
}

export const DEFAULT_LABELS: RealtimeStreamLabels = {
  live: "Live",
  paused: "Paused",
  newSuffix: "new",
  pauseStream: "Pause stream",
  resumeStream: "Resume stream",
  anomaly: "Anomaly",
  time: "Time",
  value: "Value",
  note: "Note",
  now: "now",
};

export interface RealtimeStreamProps {
  /** Append-only feed in ascending time: { t, value, anomaly? }. */
  points: StreamPoint[];
  /** What is measured. Names the chart, the current value, and the table. */
  label: string;
  /** Unit after values, such as "ms". */
  unit?: string;
  /** Visible span of time in milliseconds. */
  windowMs?: number;
  /** Typical time between points; the view trails the newest by this much. */
  interval?: number;
  /** Plot height in pixels. */
  height?: number;
  formatValue?: (value: number) => string;
  formatTime?: (t: number) => string;
  /** Controlled pause. */
  paused?: boolean;
  defaultPaused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  /** Holds the view while the pointer is over the plot. */
  pauseOnHover?: boolean;
  /** Fixed bottom of the value axis. Leave out to follow the data. */
  min?: number;
  /** Fixed top of the value axis. */
  max?: number;
  emptyLabel?: string;
  labels?: Partial<RealtimeStreamLabels>;
  ref?: Ref<HTMLElement>;
  className?: string;
}
