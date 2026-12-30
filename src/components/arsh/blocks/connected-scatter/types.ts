export interface ScatterPoint {
  label: string;
  x: number;
  y: number;
}

export type ScatterNoteSide = "above" | "below" | "start" | "end";

export interface ScatterNote {
  index: number;
  text: string;
  side?: ScatterNoteSide;
}

export interface ScatterSeries {
  id: string;
  name: string;
  points: ScatterPoint[];
  notes?: ScatterNote[];
}

export interface ScatterAxis {
  /** Short name used in the readout, e.g. "CAC". */
  name: string;
  /** Title printed on the axis. */
  title: string;
  min: number;
  max: number;
  step: number;
}

export interface ConnectedScatterLabels {
  month: string;
  of: string;
  vs: string;
  ratio: string;
  aboveTarget: string;
  belowTarget: string;
  inTimeOrder: string;
  healthyZone: string;
  healthyAbove: string;
  replay: string;
  play: string;
  pause: string;
  scrubber: string;
}

export const DEFAULT_LABELS: ConnectedScatterLabels = {
  month: "Month",
  of: "of",
  vs: "vs.",
  ratio: "LTV to CAC",
  aboveTarget: "Above {target}x target",
  belowTarget: "Below {target}x target",
  inTimeOrder: "in time order",
  healthyZone: "Healthy zone",
  healthyAbove: "Healthy, above {target}x",
  replay: "Replay",
  play: "Play",
  pause: "Pause",
  scrubber: "Month scrubber",
};

export interface ConnectedScatterProps {
  series?: ScatterSeries[];
  defaultSeries?: string;
  xAxis?: ScatterAxis;
  yAxis?: ScatterAxis;
  targetRatio?: number;
  formatValue?: (value: number) => string;
  title?: string;
  description?: string;
  onMonthChange?: (index: number) => void;
  labels?: Partial<ConnectedScatterLabels>;
  className?: string;
}
