"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";

export interface ChartScrollOptions {
  resetKey: string;
  restartSignal: number;
  time: number;
  axisDuration: number;
  rtl: boolean;
  playing: boolean;
  playheadRef: RefObject<HTMLElement | null>;
}

/** The playhead never travels past this fraction of the visible frame; the chart scrolls with it. */
const FOLLOW_FRACTION = 0.76;
/** After a manual scroll, leave the chart where the person put it for a beat. */
const FOLLOW_COOLDOWN = 2500;

/** Tracks the horizontal footprint of the chart, the sticky label shadow and playhead auto-follow. */
export function useChartScroll({
  resetKey,
  restartSignal,
  time,
  axisDuration,
  rtl,
  playing,
  playheadRef,
}: ChartScrollOptions) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const programmaticRef = useRef<number | null>(null);
  const suppressedUntilRef = useRef(0);
  const wasPlayingRef = useRef(playing);
  const previousTimeRef = useRef(time);

  const writeScroll = useCallback((node: HTMLDivElement, value: number) => {
    if (Math.abs(node.scrollLeft - value) < 0.5) return;
    programmaticRef.current = value;
    node.scrollLeft = value;
  }, []);

  useLayoutEffect(() => {
    const node = scrollerRef.current;
    if (!node) return;
    programmaticRef.current = 0;
    node.scrollLeft = 0;
    suppressedUntilRef.current = 0;
    setScrolled(false);
  }, [resetKey, restartSignal]);

  useEffect(() => {
    if (playing && !wasPlayingRef.current) suppressedUntilRef.current = 0;
    wasPlayingRef.current = playing;
  }, [playing]);

  useLayoutEffect(() => {
    const node = scrollerRef.current;
    const playhead = playheadRef.current;
    if (!node || !playhead) return;
    if (Date.now() < suppressedUntilRef.current) return;
    const overflow = node.scrollWidth - node.clientWidth;
    if (overflow <= 1) return;
    const rewound = time + 0.25 < previousTimeRef.current;
    previousTimeRef.current = time;
    if (rewound) {
      suppressedUntilRef.current = 0;
      programmaticRef.current = 0;
      node.scrollLeft = 0;
    }

    const frame = node.getBoundingClientRect();
    const head = playhead.getBoundingClientRect();
    const start = node.scrollLeft;
    const distance = rtl ? -start : start;
    const position = rtl ? frame.right - head.x : head.x - frame.x + start;
    const lead = node.clientWidth * FOLLOW_FRACTION;
    let next = distance;
    if (position > distance + lead) next = position - lead;
    else if (position < distance + 8) next = Math.max(0, position - 8);
    next = Math.max(0, Math.min(overflow, next));
    writeScroll(node, rtl ? -next : next);
  }, [time, axisDuration, rtl, resetKey, restartSignal, playheadRef, writeScroll]);

  const handleScroll = () => {
    const node = scrollerRef.current;
    if (!node) return;
    const target = programmaticRef.current;
    if (target === null || Math.abs(node.scrollLeft - target) >= 1) {
      programmaticRef.current = null;
      suppressedUntilRef.current = Date.now() + FOLLOW_COOLDOWN;
    }
    const next = Math.abs(node.scrollLeft) > 0.5;
    setScrolled((previous) => (previous === next ? previous : next));
  };

  return { scrollerRef, scrolled, handleScroll };
}
