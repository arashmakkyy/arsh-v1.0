"use client";

import type { Ref } from "react";
import { AnimatePresence, motion } from "motion/react";
import styles from "./donut-chart.classes";
import { cn } from "./cn";
import { DonutChartView } from "./donut-chart-view";
import { Count, drum, grouped, shareText, spring } from "./donut-chart-helpers";
import type { DonutChartDatum } from "./donut-chart-helpers";
import { useDonutChart1 } from "./donut-chart-hook";

export type { DonutChartDatum } from "./donut-chart-helpers";

/** Use a donut chart for a few parts of one whole, when the share of each part matters more than precise comparison. */
export interface DonutChartProps {
  data: DonutChartDatum[];
  /** What the whole is, such as "Visits by source". Names the chart for assistive technology. */
  label: string;
  /** Unit after values, such as "visits". */
  unit?: string;
  formatValue?: (value: number) => string;
  /** Center label at rest, above the total. */
  totalLabel?: string;
  /** Diameter in pixels. The chart scales down to fit narrower containers. */
  size?: number;
  /** Ring thickness in pixels. */
  thickness?: number;
  /** Segments below this share of the total join "Other". */
  groupBelow?: number;
  /** The most segments drawn, counting "Other". The smallest parts beyond it are grouped. */
  maxSegments?: number;
  otherLabel?: string;
  /** Controlled selected segment key. Hover and focus preview other segments without changing it. */
  activeKey?: string | null;
  defaultActiveKey?: string | null;
  onActiveChange?: (key: string | null) => void;
  /** Controlled hidden segment keys. A hidden segment closes and the rest of the ring redistributes. */
  hiddenKeys?: string[];
  defaultHiddenKeys?: string[];
  onHiddenKeysChange?: (keys: string[]) => void;
  /** What clicking a legend row does: show or hide its segment, or pin it as the selected segment. */
  legendAction?: "toggle" | "select";
  /** The synced legend beside or below the ring. */
  legend?: boolean;
  emptyLabel?: string;
  ref?: Ref<HTMLElement>;
  className?: string;
}

export function DonutChart({ data, label, unit = "", formatValue = value => grouped.format(value), totalLabel = "Total", size = 208, thickness = 24, groupBelow = .04, maxSegments = 6, otherLabel = "Other", activeKey, defaultActiveKey = null, onActiveChange, hiddenKeys, defaultHiddenKeys, onHiddenKeysChange, legendAction = "toggle", legend = true, emptyLabel = "No data yet", ref, className }: DonutChartProps) {
  const { activeIndex, announcement, c, colorFor, current, describe, drawn, figure, format, hidden, inner, legendId, members, onLegendBlur, onLegendKey, onRingClick, onRingKey, onRingMove, outer, readouts, reduced, registerPath, rows, select, selected, setHidden, setPreview, shown, slices, summary, svg, total, visible } = useDonutChart1({ activeKey, data, defaultActiveKey, defaultHiddenKeys, emptyLabel, formatValue, groupBelow, hiddenKeys, label, maxSegments, onActiveChange, onHiddenKeysChange, otherLabel, ref, size, thickness, totalLabel, unit });
  const ringLabel = `${label}. Use the arrow keys to read each segment.`;

  return <DonutChartView {...{ AnimatePresence, Count, activeIndex, announcement, c, className, cn, colorFor, current, describe, drawn, drum, figure, format, formatValue, hidden, inner, label, legend, legendAction, legendId, members, motion, onLegendBlur, onLegendKey, onRingClick, onRingKey, onRingMove, otherLabel, outer, readouts, reduced, registerPath, ringLabel, rows, select, selected, setHidden, setPreview, shareText, shown, size, slices, spring, styles, summary, svg, total, totalLabel, unit, visible }} />;
}

export default DonutChart;

