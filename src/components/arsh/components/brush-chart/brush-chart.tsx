"use client";

import { useId, useImperativeHandle, useMemo, useRef, type Ref } from "react";
import { motion, useInView } from "motion/react";
import styles from "./brush-chart.classes";
import { cn } from "./cn";
import { BrushChartView } from "./brush-chart-view";
import { DAY, TOP, compact, fullDate, grouped, lowerBound, shortDate, time, useReducedMotionSafe, useWidth } from "./brush-chart-helpers";
import type { BrushChartAnnotation, BrushChartDatum } from "./brush-chart-helpers";
import { useBrushChart1 } from "./brush-chart-hook";

export type { BrushChartAnnotation, BrushChartDatum } from "./brush-chart-helpers";

/** Use a brush chart for a long, dense time series where people need the whole history and a close look at any stretch of it. */
export interface BrushChartProps {
  data: BrushChartDatum[];
  /** What is measured, such as "Daily active users". Names the chart for assistive technology. */
  label: string;
  /** Unit after each value, such as "users". */
  unit?: string;
  formatValue?: (value: number) => string;
  /** Formats the value axis. Defaults to a compact number, such as 12K. */
  formatTick?: (value: number) => string;
  /** Formats a date in the tooltip and announcements. */
  formatDate?: (date: Date) => string;
  /** Events drawn as markers on both charts. */
  annotations?: BrushChartAnnotation[];
  /** Controlled window as [start, end] epoch milliseconds. A new value glides the window there. */
  range?: [number, number];
  /** Initial window when uncontrolled. Defaults to the whole series. */
  defaultRange?: [number, number];
  /** Called while the window is dragged, resized, stepped, or reset. */
  onRangeChange?: (range: [number, number]) => void;
  /** Smallest window in milliseconds. Defaults to seven days. */
  minSpan?: number;
  /** Main plot height in pixels. */
  height?: number;
  /** Overview strip height in pixels. */
  overviewHeight?: number;
  emptyLabel?: string;
  ref?: Ref<HTMLElement>;
  className?: string;
}

export function BrushChart({ data, label, unit = "", formatValue = value => grouped.format(value), formatTick = value => compact.format(value), formatDate = date => fullDate.format(date), annotations = [], range, defaultRange, onRangeChange, minSpan = 7 * DAY, height = 240, overviewHeight = 52, emptyLabel = "No data yet", ref, className }: BrushChartProps) {
  const reduced = useReducedMotionSafe();
  const uid = `brush${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const figure = useRef<HTMLElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => figure.current as HTMLElement);
  const inView = useInView(figure, { once: true, amount: .3 });
  const [plot, width] = useWidth<HTMLDivElement>();
  const [strip, stripWidth] = useWidth<HTMLDivElement>();

  const points = useMemo(() => data.map(item => ({ t: time(item.date), value: item.value })), [data]);
  // Zoomed out, a centred seven point average and its low to high band replace the raw line, so weekly noise reads as texture instead of a solid block.
  const smooth = useMemo(() => {
    const around = <T,>(index: number, read: (at: number) => T) => { const out: T[] = []; for (let at = Math.max(0, index - 3); at <= Math.min(points.length - 1, index + 3); at++) out.push(read(at)); return out; };
    const raw = points.map((_, index) => { const values = around(index, (at): [number] => [points[at]!.value]).map(([value]) => value); return { value: values.reduce((sum, value) => sum + value, 0) / values.length, low: Math.min(...values), high: Math.max(...values) }; });
    // The band is averaged once more so its edges ease instead of stepping.
    return points.map((point, index) => { const near = around(index, (at): [number, number] => [raw[at]!.low, raw[at]!.high]); return { t: point.t, value: raw[index]!.value, low: near.reduce((sum, [low]) => sum + low, 0) / near.length, high: near.reduce((sum, [, high]) => sum + high, 0) / near.length }; });
  }, [points]);
  const { announce, area, band, change, cx, cy, detail, drag, empty, end, eventAt, events, first, format, inWindow, index, labelled, lastT, line, nearest, onHandleKey, onPlotKey, onPlotMove, onStripDown, onStripMove, onStripUp, overview, plotH, reading, reset, reveal, setActive, setHoverEvent, shownEvent, start, ticks, tipOn, tipSpringX, tipSpringY, tipX, tipY, to, trend, windowText, wx0, wx1, x, xTicks, y } = useBrushChart1({ annotations, defaultRange, formatDate, formatValue, height, inView, minSpan, onRangeChange, overviewHeight, plot, points, range, reduced, smooth, strip, stripWidth, tip, unit, width });
  const summary = empty ? `${label}. ${emptyLabel}.` : `${label}, ${shortDate.format(first)} to ${shortDate.format(lastT)}. Showing ${windowText}.`;

  return <BrushChartView {...{ DAY, TOP, announce, area, band, change, className, cn, cx, cy, detail, drag, empty, emptyLabel, end, eventAt, events, figure, first, format, formatDate, formatTick, formatValue, inWindow, index, label, labelled, lastT, line, lowerBound, motion, nearest, onHandleKey, onPlotKey, onPlotMove, onStripDown, onStripMove, onStripUp, overview, overviewHeight, plot, plotH, points, reading, reduced, reset, reveal, setActive, setHoverEvent, shortDate, shownEvent, smooth, start, strip, styles, summary, ticks, tip, tipOn, tipSpringX, tipSpringY, tipX, tipY, to, trend, uid, width, windowText, wx0, wx1, x, xTicks, y }} />;
}

export default BrushChart;

