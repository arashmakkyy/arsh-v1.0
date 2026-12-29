import type { CSSProperties } from "react";

export type WindowRangeValue = [number, number];

export interface WindowRangeTick {
  value: number;
  label: string;
}

export interface WindowRangeLabels {
  /** Suffix naming the start edge slider, e.g. "Report dates, start". */
  start: string;
  /** Suffix naming the window slider, e.g. "Report dates, window". */
  window: string;
  /** Suffix naming the end edge slider, e.g. "Report dates, end". */
  end: string;
  /** Joins the two ends in the window's spoken value, e.g. "Aug 31 to Sep 29". */
  to: string;
}

export const DEFAULT_LABELS: WindowRangeLabels = {
  start: "start",
  window: "window",
  end: "end",
  to: "to",
};

export interface WindowRangeProps {
  /** The series behind the window, one number per point. Pass a new array to morph the chart to it. */
  data: readonly number[];
  /** Controlled window as [start, end] in domain units. Pair with onValueChange. */
  value?: WindowRangeValue;
  /** Starting window when uncontrolled. Defaults to the last quarter of the domain. */
  defaultValue?: WindowRangeValue;
  /** Runs on every change while dragging, coasting after a flick or pressing keys. */
  onValueChange?: (value: WindowRangeValue) => void;
  /** Runs once the window has settled after a drag, a flick or a key. */
  onValueCommit?: (value: WindowRangeValue) => void;
  /** Start of the domain, for example day 0. */
  min?: number;
  /** End of the domain. Defaults to data.length - 1. */
  max?: number;
  /** Both ends snap to this step, counted from min. */
  step?: number;
  /** How far Page Up, Page Down and Shift with an arrow move. Defaults to a tenth of the domain. */
  largeStep?: number;
  /** The narrowest window as end minus start, in domain units. Defaults to step. */
  minSpan?: number;
  /** The widest window as end minus start, in domain units. Defaults to the whole domain. */
  maxSpan?: number;
  /** Formats the start and end readouts and the spoken values, e.g. a day index as "Aug 31". */
  format?: (value: number) => string;
  /** Formats the middle readout from end minus start. Pass null to hide it. */
  formatSpan?: ((span: number) => string) | null;
  /** Labels under the chart, such as the first day of each month. */
  ticks?: readonly WindowRangeTick[];
  /** Names the group and prefixes the names of the start, window and end sliders. */
  label?: string;
  /** Pulses a dot on the latest point to show that the series is still arriving. */
  live?: boolean;
  /** Any CSS color for the frame and the line. Defaults to the accent token. */
  accent?: string;
  /** Height of the chart in px, from 64 to 240. */
  height?: number;
  /** Dims the control and ignores pointer and keys. */
  disabled?: boolean;
  /** Overridable slider name fragments for localization. */
  labels?: Partial<WindowRangeLabels>;
  className?: string;
  style?: CSSProperties;
}
