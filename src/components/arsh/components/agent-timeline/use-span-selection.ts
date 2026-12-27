"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, RefObject } from "react";
import { findSpanTarget, pinnedPath } from "./navigation";
import type { NavDirection } from "./navigation";
import type { NormalizedRun, NormalizedSpan } from "./normalize";
import type { AgentTimelineSpan } from "./types";

export interface SpanSelectionOptions {
  run: NormalizedRun;
  dataKey: string;
  rtl: boolean;
  time: number;
  spanElsRef: RefObject<Map<string, HTMLButtonElement>>;
  onSpanSelect?: (span: AgentTimelineSpan | null) => void;
}

export function useSpanSelection({
  run,
  dataKey,
  rtl,
  time,
  spanElsRef,
  onSpanSelect,
}: SpanSelectionOptions) {
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [rovingId, setRovingId] = useState<string | null>(null);

  useEffect(() => {
    setPinnedId(null);
    setHoveredId(null);
    setFocusedId(null);
    setRovingId(null);
  }, [dataKey]);

  const tabbableId = useMemo(() => {
    if (rovingId) {
      const current = run.spansById.get(rovingId);
      if (current && time >= current.start - 0.0001) return rovingId;
    }
    for (const row of run.spansByRow) {
      for (const span of row) {
        if (time >= span.start - 0.0001) return span.id;
      }
    }
    return null;
  }, [rovingId, run, time]);

  const activeSpanId = hoveredId ?? focusedId ?? pinnedId;
  const activeSpan = activeSpanId ? (run.spansById.get(activeSpanId) ?? null) : null;

  const path = useMemo(() => (pinnedId ? pinnedPath(run, pinnedId) : null), [pinnedId, run]);
  const dimSpans = useMemo(() => {
    if (!path) return null;
    const dim = new Set<string>();
    for (const span of run.spans) if (!path.spans.has(span.id)) dim.add(span.id);
    return dim;
  }, [path, run]);

  const registerSpanRef = useCallback(
    (id: string, node: HTMLButtonElement | null) => {
      if (node) spanElsRef.current.set(id, node);
      else spanElsRef.current.delete(id);
    },
    [spanElsRef],
  );
  const handleHover = useCallback((id: string | null) => setHoveredId(id), []);
  const handleFocusSpan = useCallback((id: string) => setFocusedId(id), []);
  const handleBlurSpan = useCallback(
    (id: string) => setFocusedId((previous) => (previous === id ? null : previous)),
    [],
  );

  const pinnedRef = useRef(pinnedId);
  pinnedRef.current = pinnedId;
  const onSpanSelectRef = useRef(onSpanSelect);
  onSpanSelectRef.current = onSpanSelect;

  const unpin = useCallback(() => {
    if (pinnedRef.current === null) return;
    pinnedRef.current = null;
    setPinnedId(null);
    onSpanSelectRef.current?.(null);
  }, []);

  const handleActivate = useCallback((span: NormalizedSpan) => {
    const next = pinnedRef.current === span.id ? null : span.id;
    pinnedRef.current = next;
    setPinnedId(next);
    onSpanSelectRef.current?.(next ? span.source : null);
  }, []);

  const navRef = useRef({ run, rtl, time });
  navRef.current = { run, rtl, time };
  const handleKeyDownSpan = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, span: NormalizedSpan) => {
      let direction: NavDirection | null = null;
      const nav = navRef.current;
      if (event.key === "ArrowUp") direction = "up";
      else if (event.key === "ArrowDown") direction = "down";
      else if (event.key === "Home") direction = "first";
      else if (event.key === "End") direction = "last";
      else if (event.key === "ArrowRight") direction = nav.rtl ? "prev" : "next";
      else if (event.key === "ArrowLeft") direction = nav.rtl ? "next" : "prev";
      if (!direction) return;
      const target = findSpanTarget(nav.run, span, direction, nav.time);
      if (!target) return;
      event.preventDefault();
      setRovingId(target.id);
      spanElsRef.current.get(target.id)?.focus();
    },
    [spanElsRef],
  );

  const handleRootKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "Escape") unpin();
    },
    [unpin],
  );

  return {
    pinnedId,
    activeSpan,
    dimSpans,
    hotHandoffs: path ? path.handoffs : null,
    tabbableId,
    registerSpanRef,
    handleHover,
    handleFocusSpan,
    handleBlurSpan,
    handleActivate,
    handleKeyDownSpan,
    handleRootKeyDown,
  };
}
