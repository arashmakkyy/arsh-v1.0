"use client";

import type { Ref } from "react";
import { AnimatePresence, motion } from "motion/react";
import styles from "./line-chart.classes";
import { cn } from "./cn";
import { LineChartView } from "./line-chart-view";
import { Gridline, TOP, TickLabel, colorOf, compact, duration, ease, fadeFast } from "./line-chart-helpers";
import type { LineChartDatum, LineChartSeries } from "./line-chart-helpers";
import { useLineChart1 } from "./line-chart-hook";

export type { LineChartDatum, LineChartSeries } from "./line-chart-helpers";

/** Use a line chart for one or more measures over time, when the shape of the trend matters more than any single value. */
export interface LineChartProps {
  data: LineChartDatum[];
  series: LineChartSeries[];
  /** What is measured, such as "Signups". Names the chart for assistive technology. */
  label: string;
  /** Unit after each value in the tooltip, such as "ms". */
  unit?: string;
  /** Plot height in pixels. The width follows the container. */
  height?: number;
  /** Formats values in the tooltip and data table. */
  formatValue?: (value: number, series: LineChartSeries) => string;
  /** Formats the value axis. Defaults to a compact number, such as 1.2K. */
  formatTick?: (value: number) => string;
  /** Controlled hidden series keys. */
  hiddenSeries?: string[];
  defaultHiddenSeries?: string[];
  onHiddenSeriesChange?: (hidden: string[]) => void;
  /** Called as the crosshair moves, and with null when it leaves. Use it to drive a headline readout. */
  onActiveChange?: (index: number | null, datum: LineChartDatum | null) => void;
  /** Keeps the current lines on screen, dimmed, while the next range loads. */
  loading?: boolean;
  /** Shown when there are no points. */
  emptyLabel?: string;
  /** Series toggles above the plot. Shown by default when there is more than one series. */
  legend?: boolean;
  /** Header of the first column in the data table read by screen readers. */
  categoryLabel?: string;
  /** Smooth monotone curves that never swing past the data, or straight segments. */
  curve?: "smooth" | "linear";
  ref?: Ref<HTMLElement>;
  className?: string;
}

export function LineChart({ data, series, label, unit = "", height = 220, formatValue, formatTick = value => compact.format(value), hiddenSeries, defaultHiddenSeries, onHiddenSeriesChange, onActiveChange, loading = false, emptyLabel = "No data for this range", legend, categoryLabel = "Date", curve = "smooth", ref, className }: LineChartProps) {
  const { allHidden, areas, clip, crosshair, dots, empty, figure, format, groups, hidden, index, last, lines, onKeyDown, onPointerDown, onPointerMove, picks, plot, reading, scale, scrubbing, setActive, showLegend, steady, summary, tip, tipX, tipY, toggle, uid, valueText, visible } = useLineChart1({ curve, data, defaultHiddenSeries, emptyLabel, formatValue, height, hiddenSeries, label, legend, onActiveChange, onHiddenSeriesChange, ref, series, unit });

  return <LineChartView {...{ AnimatePresence, Gridline, TOP, TickLabel, allHidden, areas, categoryLabel, className, clip, cn, colorOf, crosshair, data, dots, duration, ease, empty, emptyLabel, fadeFast, figure, format, formatTick, groups, height, hidden, index, label, last, lines, loading, motion, onKeyDown, onPointerDown, onPointerMove, picks, plot, reading, scale, scrubbing, series, setActive, showLegend, steady, styles, summary, tip, tipX, tipY, toggle, uid, valueText, visible }} />;
}

export default LineChart;

