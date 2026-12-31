export type ReplayMomentKind = "launch" | "press" | "email" | "incident" | "milestone";

export interface ReplayPoint {
  /** Minutes from the start of the replay clock. */
  time: number;
  value: number;
  /** Optional comparison value, drawn in full as a dashed line. */
  baseline?: number;
}

export interface ReplayMoment {
  id: string;
  /** Minutes from the start of the replay clock. */
  time: number;
  title: string;
  detail?: string;
  kind: ReplayMomentKind;
}

export type ReplaySpeed = 0.5 | 1 | 2 | 4;

export interface LineReplayProps {
  data?: ReplayPoint[];
  moments?: ReplayMoment[];
  title?: string;
  description?: string;
  seriesLabel?: string;
  baselineLabel?: string;
  valueLabel?: string;
  formatTime?: (minutes: number) => string;
  formatTick?: (minutes: number) => string;
  formatValue?: (value: number) => string;
  /** Seconds a full replay takes at 1x. */
  duration?: number;
  defaultSpeed?: ReplaySpeed;
  defaultPosition?: "start" | "end";
  autoPlay?: boolean;
  onMomentReached?: (moment: ReplayMoment) => void;
  className?: string;
}
