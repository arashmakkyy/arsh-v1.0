export interface ActivityRingsMetric {
  id: string;
  label: string;
  unit: string;
  goal: number;
  /** CSS color for the ring. Falls back to the built-in indigo, amber, and sage palette. */
  color?: string;
}

export interface ActivityRingsDay {
  id: string;
  /** Full date for assistive technology. */
  label: string;
  /** Short label shown under the day in the week picker. */
  short: string;
  /** Values keyed by metric id. */
  values: Record<string, number>;
}

export interface ActivityRingsProps {
  /** One ring per metric, from the outside in. */
  metrics: ActivityRingsMetric[];
  /** Days for the week picker, in display order. */
  days: ActivityRingsDay[];
  /** Controlled selected day id. */
  day?: string;
  /** Initial day when uncontrolled. Defaults to the last day. */
  defaultDay?: string;
  /** Called when a day is picked. */
  onDayChange?: (day: string) => void;
  /** Controlled isolated metric id. */
  focused?: string | null;
  /** Initial isolated metric when uncontrolled. */
  defaultFocused?: string | null;
  /** Called when a goal is selected or cleared from the legend. */
  onFocusedChange?: (metric: string | null) => void;
  /** Called when a value on the same day crosses its goal. */
  onRingClose?: (metric: string, day: string) => void;
  /** Accessible name of the section. */
  label?: string;
  /** Extra class on the root. */
  className?: string;
}
