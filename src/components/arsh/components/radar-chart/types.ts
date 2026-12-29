import type { Ref } from "react";

export interface RadarAxis {
  key: string;
  label: string;
  /** Top of this axis. Falls back to the chart `max`. */
  max?: number;
}

export interface RadarSeries {
  key: string;
  label: string;
  /** One value per axis, keyed by axis key. Missing values read as 0. */
  values: Record<string, number>;
}

export interface RadarChartLabels {
  /** Screen-reader name of the web itself. */
  roleDescription: string;
  /** Instruction appended to the web's accessible name. */
  instructions: string;
  /** First column heading of the hidden data table. */
  measure: string;
}

export const DEFAULT_LABELS: RadarChartLabels = {
  roleDescription: "radar chart",
  instructions: "Use arrow keys to move between measures.",
  measure: "Measure",
};

export interface RadarChartProps {
  /** Measures around the web, clockwise from the top. At least three. */
  axes: RadarAxis[];
  /** Up to three profiles, drawn by position so a swap morphs the shape. */
  series: RadarSeries[];
  /** What is compared. Names the chart, the summary, and the table. */
  label: string;
  /** Default top of every axis. */
  max?: number;
  /** Concentric guides. */
  rings?: number;
  /** Largest web diameter in pixels. It shrinks to fit narrow containers. */
  size?: number;
  /** Formats values in the tooltip and table. */
  formatValue?: (value: number, axis: RadarAxis) => string;
  /** Controlled axis in focus. */
  activeAxis?: string | null;
  onActiveAxisChange?: (key: string | null) => void;
  /** Profile names with a line key; hovering one brings its shape forward. */
  legend?: boolean;
  /** Message with fewer than three axes or no series. */
  emptyLabel?: string;
  /** Localised strings for the accessible name and hidden table. */
  labels?: Partial<RadarChartLabels>;
  ref?: Ref<HTMLElement>;
  className?: string;
}
