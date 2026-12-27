"use client";

import { useCallback, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type Ref } from "react";
import { motion, useInView, useMotionValue } from "motion/react";
import styles from "./streamgraph.classes";
import { cn } from "./cn";
import { StreamgraphView } from "./streamgraph-view";
import { N, PAD, baseline, clamp, colorOf, resample, stackOrder, useReducedMotionSafe } from "./streamgraph-helpers";
import type { Frame, Hover, StreamgraphDatum, StreamgraphSeries } from "./streamgraph-helpers";
import { useStreamgraph1 } from "./streamgraph-hook";

export type { StreamgraphDatum, StreamgraphSeries } from "./streamgraph-helpers";

/** Use a streamgraph for how the mix of several parts changes over time, when the overall shape matters more than exact values. */
export interface StreamgraphProps {
  data: StreamgraphDatum[];
  /** Layers from the centre out: the first runs through the middle of the stream, the rest alternate above and below it. */
  series: StreamgraphSeries[];
  /** What is measured, such as "Support tickets by topic". Names the chart for assistive technology. */
  label: string;
  /** Unit after each value, such as "tickets". */
  unit?: string;
  /** Plot height in pixels. The width follows the container. */
  height?: number;
  /** "wiggle" minimises layer slopes for a flowing stream, "silhouette" centres the stack, "zero" stacks from a flat baseline. */
  offset?: "wiggle" | "silhouette" | "zero";
  formatValue?: (value: number, series: StreamgraphSeries) => string;
  /** Controlled hidden layer keys. A hidden layer thins to nothing and the rest reflow. */
  hiddenSeries?: string[];
  defaultHiddenSeries?: string[];
  onHiddenSeriesChange?: (hidden: string[]) => void;
  /** Called as the reading moves, and with nulls when it leaves. */
  onActiveChange?: (index: number | null, seriesKey: string | null) => void;
  /** Layer toggles above the plot. */
  legend?: boolean;
  /** Names each layer inside its widest stretch when it is thick enough to hold the text. */
  directLabels?: boolean;
  /** Header of the first column in the screen reader table. */
  categoryLabel?: string;
  emptyLabel?: string;
  ref?: Ref<HTMLElement>;
  className?: string;
}

export function Streamgraph({ data, series, label, unit = "", height = 260, offset = "wiggle", formatValue, hiddenSeries, defaultHiddenSeries, onHiddenSeriesChange, onActiveChange, legend = true, directLabels = true, categoryLabel = "Date", emptyLabel = "No data for this range", ref, className }: StreamgraphProps) {
  const reduced = useReducedMotionSafe();
  const figure = useRef<HTMLElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const paths = useRef(new Map<string, SVGPathElement>());
  const labels = useRef(new Map<string, SVGTextElement>());
  useImperativeHandle(ref, () => figure.current as HTMLElement);
  const inView = useInView(figure, { once: true, amount: .3 });
  const last = data.length - 1;
  const empty = data.length === 0;

  const [ownHidden, setOwnHidden] = useState<string[]>(defaultHiddenSeries ?? []);
  const hidden = hiddenSeries ?? ownHidden;
  const toggle = (key: string) => {
    const next = hidden.includes(key) ? hidden.filter(item => item !== key) : [...hidden, key];
    if (hiddenSeries === undefined) setOwnHidden(next);
    onHiddenSeriesChange?.(next);
  };
  const visible = series.filter(item => !hidden.includes(item.key));

  // Each layer becomes a dense curve on the shared grid; the painter blends from what is on screen to it.
  const signature = `${series.map(item => item.key).join(",")}|${data.map(item => series.map(line => item.values[line.key] ?? 0).join(",")).join(";")}`;
  const targets = useMemo(() => new Map(series.map(line => [line.key, resample(data.map(item => item.values[line.key] ?? 0))])), [signature]); // eslint-disable-line react-hooks/exhaustive-deps

  const [hover, setHover] = useState<Hover | null>(null);
  const [seenSignature, setSeenSignature] = useState(signature);
  if (seenSignature !== signature) { setSeenSignature(signature); setHover(null); }
  const index = hover && !empty ? Math.min(hover.index, last) : null;
  const [legendKey, setLegendKey] = useState<string | null>(null);
  const wanted = hover?.key ?? legendKey;
  const activeKey = wanted && visible.some(item => item.key === wanted) ? wanted : null;

  const width = useRef(0);
  const [plotWidth, setPlotWidth] = useState(0);
  const shapes = useRef(new Map<string, number[]>());
  const presence = useRef(new Map<string, { value: number; stop: (() => void) | null }>());
  const frame = useRef<Frame | null>(null);
  const spots = useRef(new Map<string, number>());
  const grow = useMotionValue(0);
  const live = useRef({ series, offset });
  useLayoutEffect(() => { live.current = { series, offset }; });

  // One writer for every drawn attribute: morphs, toggles, the first swell, and resizes all repaint through here.
  const paint = useCallback(() => {
    const w = width.current;
    if (!w) return;
    const { series: order, offset: mode } = live.current;
    const layers = order.map(line => { const shape = shapes.current.get(line.key); const p = presence.current.get(line.key)?.value ?? 1; return shape ? shape.map(value => value * p) : new Array<number>(N).fill(0); });
    const stack = stackOrder(order.length, mode);
    const g = baseline(stack.map(i => layers[i]!), mode);
    const lower: number[][] = new Array(order.length), upper: number[][] = new Array(order.length);
    let running = g.slice();
    for (const i of stack) { const layer = layers[i]!; lower[i] = running; running = running.map((value, j) => value + layer[j]!); upper[i] = running; }
    let lo = Infinity, hi = -Infinity;
    for (let j = 0; j < N; j++) { lo = Math.min(lo, g[j]!); hi = Math.max(hi, running[j]!); }
    if (!Number.isFinite(lo) || hi - lo < 1e-9) { lo = -1; hi = 1; }
    const span = hi - lo, s = grow.get();
    const center = g.map((value, j) => (value + running[j]!) / 2);
    const toY = (value: number) => PAD + (1 - (value - lo) / span) * (height - PAD * 2);
    const yAt = (value: number, j: number) => toY(center[j]! + (value - center[j]!) * s);
    frame.current = { lower, upper, toY, center };
    const xs = Array.from({ length: N }, (_, j) => (j / (N - 1)) * w);
    order.forEach((line, i) => {
      const top = upper[i]!, bottom = lower[i]!;
      const node = paths.current.get(line.key);
      if (node) {
        let d = "";
        for (let j = 0; j < N; j++) d += `${j ? "L" : "M"}${xs[j]!.toFixed(1)},${yAt(top[j]!, j).toFixed(1)}`;
        for (let j = N - 1; j >= 0; j--) d += `L${xs[j]!.toFixed(1)},${yAt(bottom[j]!, j).toFixed(1)}`;
        node.setAttribute("d", `${d}Z`);
      }
      // The label sits where its layer is thickest, and holds its spot until another stretch is clearly thicker.
      const text = labels.current.get(line.key);
      if (!text) return;
      let best = 4;
      for (let j = 4; j < N - 4; j++) if (top[j]! - bottom[j]! > top[best]! - bottom[best]!) best = j;
      const held = spots.current.get(line.key);
      const j = held !== undefined && top[held]! - bottom[held]! >= (top[best]! - bottom[best]!) * .8 ? held : best;
      spots.current.set(line.key, j);
      const thickness = (top[j]! - bottom[j]!) / span * (height - PAD * 2) * s;
      const room = text.getComputedTextLength?.() ?? 60;
      const x = clamp(xs[j]!, room / 2 + 6, w - room / 2 - 6);
      text.setAttribute("x", x.toFixed(1));
      text.setAttribute("y", yAt((top[j]! + bottom[j]!) / 2, j).toFixed(1));
      text.style.opacity = thickness >= 19 && room + 16 < w ? "1" : "0";
    });
  }, [grow, height]);

  const { announce, cursor, cursorSpring, format, onKeyDown, onPointerDown, onPointerMove, picks, reading, summary, tipLeft, tipTop } = useStreamgraph1({ activeKey, data, empty, emptyLabel, formatValue, frame, grow, height, hidden, hover, inView, index, label, last, onActiveChange, paint, plot, plotWidth, presence, reduced, series, setHover, setPlotWidth, shapes, targets, tip, unit, visible, width });

  return <StreamgraphView {...{ activeKey, announce, categoryLabel, className, cn, colorOf, cursor, cursorSpring, data, directLabels, empty, emptyLabel, figure, format, height, hidden, index, label, labels, last, legend, motion, offset, onKeyDown, onPointerDown, onPointerMove, paths, picks, plot, reading, reduced, series, setHover, setLegendKey, stackOrder, styles, summary, tip, tipLeft, tipTop, toggle, visible }} />;
}

export default Streamgraph;

