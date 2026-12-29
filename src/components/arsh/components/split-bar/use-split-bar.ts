"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { animate, motionValue, useReducedMotion, type MotionValue } from "motion/react";
import { insideLabelWidth, layoutSegments, type PlacedSegment } from "./math";
import { computeOutside, fitFor } from "./layout";
import { edgeSpring } from "./parts";
import { DEFAULT_LABELS, type SplitBarProps } from "./types";
import type { LegendEntry } from "./legend";

/** State, layout and interaction logic for the split bar. */
export function useSplitBar(props: SplitBarProps) {
  const { segments, title, format, unit, locale = "en-US", label } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion() ?? false;

  const [uncontrolledHidden, setUncontrolledHidden] = useState<string[]>(() => [...(props.defaultHidden ?? [])]);
  const hidden = props.hidden ?? uncontrolledHidden;
  const hiddenSet = useMemo(() => new Set(hidden), [hidden]);

  const [highlightId, setHighlightId] = useState<string | null>(null);
  const highlightSource = useRef<"pointer" | "legend" | "keyboard" | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [shakeId, setShakeId] = useState<string | null>(null);

  const rootRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [barWidth, setBarWidth] = useState(0);
  const [rtl, setRtl] = useState(false);

  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const measure = () => {
      setBarWidth(bar.clientWidth);
      setRtl(getComputedStyle(bar).direction === "rtl");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    const dirObserver = new MutationObserver(measure);
    dirObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
    return () => {
      observer.disconnect();
      dirObserver.disconnect();
    };
  }, []);

  const positive = useMemo(
    () => segments.map((segment, index) => ({ segment, index })).filter(({ segment }) => segment.value > 0),
    [segments],
  );
  const visible = positive.filter(({ segment }) => !hiddenSet.has(segment.id));
  const total = visible.reduce((sum, { segment }) => sum + segment.value, 0);

  const shareFormat = useMemo(
    () => new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    [locale],
  );
  const valueFormat = useMemo(() => new Intl.NumberFormat(locale, format), [locale, format]);
  const shareText = (share: number) => shareFormat.format(share);

  const placed = useMemo(
    () =>
      layoutSegments(
        visible.map((v) => ({ ...v, share: total > 0 ? v.segment.value / total : 0 })),
        highlightId,
        (segment, share) => insideLabelWidth(segment.label, shareText(share)) + 26,
        barWidth,
      ),
    // shareText is stable enough for layout purposes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visible, total, highlightId, barWidth, shareFormat],
  );
  const placedById = new Map(placed.map((p) => [p.segment.id, p]));

  // Every positive segment renders a layer; hidden ones collapse in place.
  const layers: Array<{ placed: PlacedSegment; gone: boolean }> = [];
  let collapseEdge = 0;
  for (const entry of positive) {
    const found = placedById.get(entry.segment.id);
    if (found) {
      layers.push({ placed: found, gone: false });
      collapseEdge = found.restEnd;
    } else {
      layers.push({
        placed: { ...entry, share: 0, start: collapseEdge, end: collapseEdge, restStart: collapseEdge, restEnd: collapseEdge },
        gone: true,
      });
    }
  }

  // Animated edges, keyed by segment id so data changes retarget mid-flight.
  const edgesRef = useRef(
    new Map<string, { start: MotionValue<number>; end: MotionValue<number> }>(),
  );
  const edgesFor = (p: PlacedSegment) => {
    let edges = edgesRef.current.get(p.segment.id);
    if (!edges) {
      edges = { start: motionValue(p.start), end: motionValue(p.end) };
      edgesRef.current.set(p.segment.id, edges);
    }
    return edges;
  };
  useEffect(() => {
    const controls = layers.map(({ placed: p }) => {
      const edges = edgesFor(p);
      const transition = reduced ? { duration: 0 } : edgeSpring;
      return [animate(edges.start, p.start, transition), animate(edges.end, p.end, transition)];
    });
    return () => controls.flat().forEach((c) => c.stop());
    // layers is rebuilt each render; targets are what matter
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placed, hiddenSet, reduced]);

  const outside = computeOutside(placed, barWidth, shareText);
  const outsidePlacements = outside.placements;
  const segmentCentres = outside.segmentCentres;
  const outsideLabels = outside.labels;

  const highlighted = highlightId ? placedById.get(highlightId) : undefined;

  const setHighlight = (id: string | null, source: "pointer" | "legend" | "keyboard") => {
    highlightSource.current = id ? source : null;
    setHighlightId(id);
  };

  const toggle = (id: string) => {
    const entry = positive.find((v) => v.segment.id === id);
    if (!entry) return;
    if (!hiddenSet.has(id) && visible.length <= 1) {
      setShakeId(id);
      setAnnouncement(labels.lastVisibleAnnouncement(entry.segment.label));
      window.setTimeout(() => setShakeId(null), 360);
      return;
    }
    const next = hiddenSet.has(id) ? hidden.filter((h) => h !== id) : [...hidden, id];
    if (props.hidden === undefined) setUncontrolledHidden(next);
    props.onHiddenChange?.(next);
    if (highlightId === id) setHighlight(null, "legend");
    setAnnouncement(
      hiddenSet.has(id) ? labels.shownAnnouncement(entry.segment.label) : labels.hiddenAnnouncement(entry.segment.label),
    );
  };

  const highlightFromPointer = (clientX: number) => {
    const bar = barRef.current;
    if (!bar || barWidth === 0) return;
    const rect = bar.getBoundingClientRect();
    let fraction = (clientX - rect.left) / rect.width;
    if (rtl) fraction = 1 - fraction;
    const hit = placed.find((p) => fraction >= p.start && fraction <= p.end);
    if (hit) setHighlight(hit.segment.id, "pointer");
  };

  const jumpTo = (index: number) => {
    const next = placed[Math.min(Math.max(index, 0), placed.length - 1)];
    if (!next) return;
    setHighlight(next.segment.id, "keyboard");
    setAnnouncement(
      labels.segmentAnnouncement(
        next.segment.label,
        shareText(next.share),
        `${valueFormat.format(next.segment.value)}${unit ? ` ${unit}` : ""}`,
      ),
    );
  };

  const moveHighlight = (delta: number) => {
    const current = placed.findIndex((p) => p.segment.id === highlightId);
    jumpTo(current < 0 ? (delta > 0 ? 0 : placed.length - 1) : current + delta);
  };

  const onBarKeyDown = (event: React.KeyboardEvent) => {
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const backward = rtl ? "ArrowRight" : "ArrowLeft";
    if (event.key === forward || event.key === "ArrowDown") {
      event.preventDefault();
      moveHighlight(1);
    } else if (event.key === backward || event.key === "ArrowUp") {
      event.preventDefault();
      moveHighlight(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      jumpTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      jumpTo(placed.length - 1);
    } else if ((event.key === "Enter" || event.key === " ") && highlightId) {
      event.preventDefault();
      toggle(highlightId);
    } else if (event.key === "Escape") {
      setHighlight(null, "keyboard");
    }
  };

  const name = label ?? title ?? "";
  const barLabel = `${name ? `${name}: ` : ""}${placed
    .map((p) => `${p.segment.label} ${shareText(p.share)}`)
    .join(", ")}. ${labels.readHint}`;

  const legendEntries: LegendEntry[] = positive.map(({ segment, index }) => {
    const p = placedById.get(segment.id);
    return {
      id: segment.id,
      label: segment.label,
      index,
      color: segment.color,
      shareText: p ? shareText(p.share) : "",
      share: p?.share ?? 0,
      hidden: hiddenSet.has(segment.id),
      highlighted: highlightId === segment.id,
    };
  });

  return { labels, reduced, highlightId, announcement, shakeId, rootRef, barRef, barWidth, rtl, layers, edgesFor, fitFor: (p: PlacedSegment) => fitFor(p, barWidth, shareText), outsidePlacements, segmentCentres, outsideLabels, highlighted, toggle, highlightFromPointer, onBarKeyDown, setHighlight, highlightSource, name, barLabel, legendEntries, total, shareText, valueFormat };
}
