"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { animate, useMotionValue, useSpring } from "motion/react";
import { DAY, GAP, GRIP, TOP, clamp, clean, draw, follow, linePath, lowerBound, niceTop, settle, shortDate, time, timeTicks } from "./brush-chart-helpers";
import type { Drag } from "./brush-chart-helpers";

export function useBrushChart1(params: Record<string, any>) {
  const { annotations, defaultRange, formatDate, formatValue, height, inView, minSpan, onRangeChange, overviewHeight, plot, points, range, reduced, smooth, strip, stripWidth, tip, unit, width } = params;
const events = useMemo(() => annotations.map((item: any) => ({ ...item, t: time(item.date) })).sort((a: any, b: any) => a.t - b.t), [annotations]);
  const empty = points.length < 2;
  const first = points[0]?.t ?? 0, lastT = points[points.length - 1]?.t ?? 1;
  const whole: [number, number] = [first, lastT];
  const fit = ([start, end]: [number, number]): [number, number] => {
    const span = clamp(end - start, Math.min(minSpan, lastT - first), lastT - first);
    const s = clamp(start, first, lastT - span);
    return [s, s + span];
  };

  // The window: follows the finger 1:1 while dragged, glides on a spring when set from outside or reset.
  const [view, setView] = useState<[number, number]>(() => range ?? defaultRange ?? whole);
  const viewRef = useRef(view);
  const flight = useRef<{ stop: () => void } | null>(null);
  const place = (next: [number, number]) => { viewRef.current = next; setView(next); };
  const glideTo = (next: [number, number]) => {
    flight.current?.stop();
    const from = viewRef.current;
    if (reduced) { place(next); return; }
    flight.current = animate(0, 1, { ...settle, onUpdate: (t: any) => place([from[0] + (next[0] - from[0]) * t, from[1] + (next[1] - from[1]) * t]) });
  };
  const commit = (next: [number, number], smooth: boolean) => {
    const target = fit(next);
    if (smooth) glideTo(target); else { flight.current?.stop(); place(target); }
    onRangeChange?.(target);
  };
  const rangeKey = range ? `${range[0]}:${range[1]}` : "";
  useEffect(() => {
    if (!range || empty) return;
    const target = fit(range), now = viewRef.current;
    if (Math.abs(target[0] - now[0]) + Math.abs(target[1] - now[1]) > 1000) glideTo(target);
  }, [rangeKey, empty]); // eslint-disable-line react-hooks/exhaustive-deps
  // Data that no longer covers the window pulls it back inside.
  useEffect(() => { if (!empty) { const target = fit(viewRef.current); if (target[0] !== viewRef.current[0] || target[1] !== viewRef.current[1]) place(target); } }, [first, lastT]); // eslint-disable-line react-hooks/exhaustive-deps

  const [start, end] = view;
  const span = Math.max(1, end - start);
  const from = Math.max(0, lowerBound(points, start) - 1), to = Math.min(points.length, lowerBound(points, end) + 1);
  let peak = 0;
  for (let index = from; index < to; index++) peak = Math.max(peak, points[index]!.value);
  const scale = niceTop(peak * 1.04);

  // The value axis springs to the tallest point in view, so zooming into a quiet stretch fills the plot.
  const [top, setTop] = useState(scale.top);
  const topFlight = useRef<{ stop: () => void } | null>(null);
  const aimed = useRef(scale.top);
  useEffect(() => {
    if (aimed.current === scale.top) return;
    aimed.current = scale.top;
    topFlight.current?.stop();
    if (reduced) return;
    topFlight.current = animate(top, scale.top, { ...settle, onUpdate: setTop });
  }, [reduced, scale.top]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { flight.current?.stop(); topFlight.current?.stop(); }, []);

  const plotH = height;
  const x = (t: number) => ((t - start) / span) * width;
  const topNow = reduced ? scale.top : top;
  const y = (value: number) => TOP + (1 - value / (topNow || 1)) * (plotH - TOP);
  const line = width && !empty ? linePath(points, from, to, x, y, width) : "";
  const area = line ? `${line}L${x(points[to - 1]!.t).toFixed(1)},${plotH}L${x(points[from]!.t).toFixed(1)},${plotH}Z` : "";
  const trend = width && !empty ? linePath(smooth, from, to, x, y, width * 4) : "";
  const band = trend ? `${linePath(smooth.map((point: any) => ({ t: point.t, value: point.high })), from, to, x, y, width * 4)}L${linePath(smooth.map((point: any) => ({ t: point.t, value: point.low })), from, to, x, y, width * 4).slice(1).split("L").reverse().join("L")}Z` : "";
  // How much of the raw line shows: all of it past about four pixels a point, none below about three.
  const pxPerPoint = empty ? width : (width * (lastT - first)) / (points.length - 1) / span;
  const detail = clamp((pxPerPoint - 2.75) / 1.5, 0, 1);
  const ticks = scale.top > 0 ? Array.from({ length: Math.round(scale.top / scale.step) + 1 }, (_: any, index: any) => clean(index * scale.step)) : [];
  const xTicks = width && !empty ? timeTicks(start, end, width) : [];

  // Overview: the whole series, drawn once per width.
  const ox = (t: number) => ((t - first) / (lastT - first || 1)) * stripWidth;
  const overview = useMemo(() => {
    if (!stripWidth || empty) return { line: "", area: "", marks: [] };
    const max = niceTop(smooth.reduce((m: any, point: any) => Math.max(m, point.value), 0)).top || 1;
    const oy = (value: number) => 4 + (1 - value / max) * (overviewHeight - 4);
    const path = linePath(smooth, 0, smooth.length, ox, oy, stripWidth * 4);
    const marks = events.map((event: any) => { const at = clamp(lowerBound(smooth, event.t), 0, smooth.length - 1); return { t: event.t, x: ox(event.t), y: oy(smooth[at]!.value) }; });
    return { line: path, area: `${path}L${stripWidth},${overviewHeight}L0,${overviewHeight}Z`, marks };
  }, [smooth, events, stripWidth, overviewHeight, empty]); // eslint-disable-line react-hooks/exhaustive-deps
  const wx0 = ox(start), wx1 = ox(end);

  // The line draws in from the left once, the first time it is seen.
  const drawn = useMotionValue(0);
  const [reveal, setReveal] = useState(0);
  useEffect(() => {
    if (empty) return;
    if (reduced) { drawn.jump(1); return; }
    if (!inView || drawn.get() >= 1) return;
    const controls = animate(drawn, 1, { ...draw, onUpdate: setReveal });
    return () => controls.stop();
  }, [drawn, empty, inView, reduced]);

  // Crosshair on the nearest point in view; the tooltip glides beside it and never leaves the plot.
  const [active, setActive] = useState<number | null>(null);
  const [hoverEvent, setHoverEvent] = useState<number | null>(null);
  const index = active !== null && active >= from && active < to ? active : null;
  const nearest = (clientX: number) => {
    const rect = plot.current?.getBoundingClientRect();
    if (!rect?.width || empty) return null;
    const t = start + ((clientX - rect.left) / rect.width) * span;
    const at = clamp(lowerBound(points, t), 1, points.length - 1);
    return clamp(t - points[at - 1]!.t < points[at]!.t - t ? at - 1 : at, Math.max(0, from), to - 1);
  };
  const cx = index === null ? 0 : x(points[index]!.t), cy = index === null ? 0 : y(smooth[index]!.value + (points[index]!.value - smooth[index]!.value) * detail);
  const eventAt = index === null ? null : events.find((event: any) => Math.abs(event.t - points[index]!.t) < DAY / 2) ?? null;
  const shownEvent = hoverEvent !== null ? events[hoverEvent] : null;
  const tipX = useMotionValue(0), tipY = useMotionValue(0);
  const tipSpringX = useSpring(tipX, follow), tipSpringY = useSpring(tipY, follow);
  const tipOn = index !== null || shownEvent !== null;
  const wasOn = useRef(false);
  useLayoutEffect(() => {
    const bubble = tip.current;
    if (!tipOn || !bubble || !width) { wasOn.current = false; return; }
    const ax = shownEvent ? x(shownEvent.t) : cx, ay = shownEvent ? TOP : cy;
    const tw = bubble.offsetWidth, th = bubble.offsetHeight;
    let left = ax + GAP;
    if (left + tw > width) left = ax - GAP - tw;
    let topY = ay - th - GAP;
    if (topY < 0) topY = ay + GAP;
    tipX.set(clamp(left, 0, Math.max(0, width - tw))); tipY.set(clamp(topY, 0, Math.max(0, plotH - th)));
    if (!wasOn.current || reduced) { tipSpringX.jump(tipX.get()); tipSpringY.jump(tipY.get()); }
    wasOn.current = true;
  });

  const onPlotMove = (event: PointerEvent<HTMLDivElement>) => { if (event.pointerType === "mouse" || event.buttons) setActive(nearest(event.clientX)); };
  const onPlotKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (empty) return;
    if (event.key === "Escape" && index !== null) { event.preventDefault(); setActive(null); return; }
    const current = index ?? to - 1, page = Math.max(1, Math.round((to - from) / 8));
    const next = ({ ArrowLeft: current - 1, ArrowRight: index === null ? to - 1 : current + 1, PageDown: current - page, PageUp: current + page, Home: from, End: to - 1 } as Record<string, number>)[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(clamp(next, Math.max(0, from), to - 1));
  };

  // Overview gestures: grab an edge to resize, the window to pan, or empty track to draw a new window. A tap recentres; a double tap resets.
  const drag = useRef<Drag | null>(null);
  const toTime = (clientX: number) => { const rect = strip.current?.getBoundingClientRect(); return rect?.width ? first + clamp((clientX - rect.left) / rect.width, 0, 1) * (lastT - first) : first; };
  const onStripDown = (event: PointerEvent<HTMLDivElement>) => {
    if (empty || event.button > 0) return;
    const rect = strip.current!.getBoundingClientRect(), px = event.clientX - rect.left;
    const mode: Drag["mode"] = Math.abs(px - wx0) <= GRIP && px <= (wx0 + wx1) / 2 ? "start" : Math.abs(px - wx1) <= GRIP ? "end" : px > wx0 && px < wx1 ? "pan" : "new";
    drag.current = { mode, pointerX: event.clientX, from: viewRef.current, anchor: toTime(event.clientX), moved: false };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    flight.current?.stop();
  };
  const onStripMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current) return;
    if (!current.moved && Math.abs(event.clientX - current.pointerX) < 3) return;
    current.moved = true;
    const t = toTime(event.clientX), shift = t - current.anchor;
    const [s, e] = current.from, least = Math.min(minSpan, lastT - first);
    const next: [number, number] = current.mode === "pan" ? [s + shift, e + shift]
      : current.mode === "start" ? [clamp(t, first, e - least), e]
      : current.mode === "end" ? [s, clamp(t, s + least, lastT)]
      : [Math.min(current.anchor, t), Math.max(current.anchor, t)];
    if (current.mode === "new" && next[1] - next[0] < least) { if (t >= current.anchor) next[1] = next[0] + least; else next[0] = next[1] - least; }
    commit(next, false);
  };
  const onStripUp = () => {
    const current = drag.current;
    drag.current = null;
    if (!current || current.moved || current.mode !== "new") return;
    const half = (viewRef.current[1] - viewRef.current[0]) / 2;
    commit([current.anchor - half, current.anchor + half], true);
  };
  const reset = () => commit(whole, true);

  const stepSize = Math.max(DAY, (lastT - first) / Math.max(1, points.length - 1));
  const onHandleKey = (event: KeyboardEvent<HTMLDivElement>, edge: "start" | "end" | "window") => {
    const [s, e] = viewRef.current, win = e - s;
    const big = event.shiftKey || event.key.startsWith("Page");
    const delta = ({ ArrowLeft: -1, ArrowDown: -1, PageDown: -1, ArrowRight: 1, ArrowUp: 1, PageUp: 1 } as Record<string, number>)[event.key];
    let next: [number, number] | null = null;
    if (event.key === "Escape" || event.key === "0") next = whole;
    else if (edge === "window" && (event.key === "+" || event.key === "=")) next = [s + win / 4, e - win / 4];
    else if (edge === "window" && (event.key === "-" || event.key === "_")) next = [s - win / 2, e + win / 2];
    else if (event.key === "Home") next = edge === "end" ? [s, s + Math.min(minSpan, lastT - first)] : [first, edge === "window" ? first + win : e];
    else if (event.key === "End") next = edge === "start" ? [e - Math.min(minSpan, lastT - first), e] : [edge === "window" ? lastT - win : s, lastT];
    else if (delta) {
      const move = delta * (edge === "window" ? win * (big ? .5 : .1) : stepSize * (big ? 10 : 1));
      next = edge === "window" ? [s + move, e + move] : edge === "start" ? [Math.min(s + move, e - minSpan), e] : [s, Math.max(e + move, s + minSpan)];
    }
    if (!next) return;
    event.preventDefault();
    commit(next, false);
  };

  const format = (value: number) => `${formatValue(value)}${unit ? ` ${unit}` : ""}`;
  const reading = index === null ? null : points[index];
  const previous = index !== null && index >= 7 ? points[index - 7] : null;
  const change = reading && previous && previous.value ? (reading.value - previous.value) / previous.value : null;
  const windowText = `${shortDate.format(start)} to ${shortDate.format(end)}`;
  const inWindow = events.filter((event: any) => event.t >= start && event.t <= end);
  // Event labels are placed left to right and skipped when they would collide with the one before.
  const labelled = new Map<number, boolean>();
  let edge = -Infinity;
  inWindow.forEach((event: any, at: any) => {
    const px = x(event.t), w = event.label.length * 6.2 + 4, next = at + 1 < inWindow.length ? x(inWindow[at + 1]!.t) - 10 : width;
    if (px + 14 >= edge && px + 14 + w <= next) { labelled.set(event.t, false); edge = px + 14 + w + 8; return; }
    if (px - 14 - w >= Math.max(0, edge) && (at === 0 || px - 14 - w >= x(inWindow[at - 1]!.t) + 12)) { labelled.set(event.t, true); edge = px + 12; return; }
    edge = Math.max(edge, px + 12);
  });
  const announce = reading ? `${formatDate(new Date(reading.t))}, ${format(reading.value)}${eventAt ? `. ${eventAt.label}` : ""}` : "";
  return { announce, area, band, change, cx, cy, detail, drag, empty, end, eventAt, events, first, format, inWindow, index, labelled, lastT, line, nearest, onHandleKey, onPlotKey, onPlotMove, onStripDown, onStripMove, onStripUp, overview, plotH, reading, reset, reveal, setActive, setHoverEvent, shownEvent, start, ticks, tipOn, tipSpringX, tipSpringY, tipX, tipY, to, trend, windowText, wx0, wx1, x, xTicks, y };
}

