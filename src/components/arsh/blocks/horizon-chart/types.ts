export interface HorizonSeries {
  id: string;
  name: string;
  /** One signed value per day: distance from the baseline (12 = 12% above, -8 = 8% below). */
  values: number[];
}

export interface HorizonDay {
  /** Short label, e.g. "Sep 27". */
  short: string;
  /** Long label for the readout and screen readers, e.g. "Sunday, September 27". */
  long: string;
}

export interface HorizonTick {
  /** Day index the label is placed at. */
  index: number;
  label: string;
}

export type HorizonSort = "name" | "peak" | "latest";
export type HorizonBands = 1 | 2 | 3 | 4;

export interface HorizonChartProps {
  /** One row per series, one value per day. Defaults to the sample markets. */
  series?: HorizonSeries[];
  /** Days on the shared x axis, oldest first. */
  days?: HorizonDay[];
  /** Labels on the x axis, each placed at a day index. */
  ticks?: HorizonTick[];
  /** Heading of the block. */
  title?: string;
  /** Line under the title. Pass an empty string to hide it. */
  description?: string;
  /** What the values are measured against, used in the legend and for screen readers. */
  baselineLabel?: string;
  /** Opening row order. Peak sorts by largest swing, latest by the last day. */
  defaultSort?: HorizonSort;
  /** Opening number of bands each row folds into. One band is a plain area chart. */
  defaultBands?: HorizonBands;
  /**
   * Distance from the baseline that fills every band; larger values stay in
   * the strongest band. Defaults to the largest value rounded up to a
   * multiple of 12, so every band count has a round step.
   */
  extent?: number;
  /** Formats a value for the rows, the legend and screen readers. */
  formatValue?: (value: number) => string;
  onSortChange?: (sort: HorizonSort) => void;
  onBandsChange?: (bands: HorizonBands) => void;
  /** Called when the crosshair moves to a day, or with null when it clears. */
  onDayChange?: (index: number | null) => void;
  className?: string;
}
