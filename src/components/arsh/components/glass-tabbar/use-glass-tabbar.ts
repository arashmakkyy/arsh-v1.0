import {
  animate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import type { MotionValue } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, RefObject } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

const EXPANDED_HEIGHT = 62;
const COMPACT_HEIGHT = 48;
const COMPACT_SLOT = 48;
const MAX_SLOT = 78;
const MIN_SLOT = 44;
/** Critically damped: the lens glides without ever overshooting. */
const LENS_SPRING = { type: "spring", stiffness: 380, damping: 40, mass: 1 } as const;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export interface TabBarMotionOptions {
  count: number;
  hasAction: boolean;
  /** Index of the selected bar tab, or -1 when the action/none is selected. */
  selectedIndex: number;
  actionSelected: boolean;
  compact?: boolean;
  defaultCompact: boolean;
  onCompactChange?: (compact: boolean) => void;
  collapseOnScroll: boolean;
  scrollRef?: RefObject<HTMLElement | null>;
  onSelectIndex: (index: number) => void;
}

/**
 * Drives the glass lens, the compact morph, and scroll collapsing.
 * Every frame is a motion value; React renders only on selection,
 * compact, or size changes.
 */
export function useGlassTabBar({
  count,
  hasAction,
  selectedIndex,
  actionSelected,
  compact,
  defaultCompact,
  onCompactChange,
  collapseOnScroll,
  scrollRef,
  onSelectIndex,
}: TabBarMotionOptions) {
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const [rootWidth, setRootWidth] = useState(0);
  const [rtl, setRtl] = useState(false);
  const [internalCompact, setInternalCompact] = useState(defaultCompact);
  const isCompact = compact ?? internalCompact;

  const expandedSlot =
    rootWidth > 0
      ? clamp(Math.floor((rootWidth - (hasAction ? 72 : 0) - 8) / count), MIN_SLOT, MAX_SLOT)
      : MAX_SLOT;
  const expandedSlotValue = useMotionValue(expandedSlot);
  useEffect(() => {
    expandedSlotValue.set(expandedSlot);
  }, [expandedSlot, expandedSlotValue]);

  // One spring drives the whole compact morph.
  const morph = useMotionValue(defaultCompact ? 1 : 0);
  useEffect(() => {
    const controls = animate(
      morph,
      isCompact ? 1 : 0,
      pickTransition(reduceMotion, motionTokens.spring.smooth, motionTokens.reduced.instant),
    );
    return () => controls.stop();
  }, [isCompact, morph, reduceMotion]);

  const slot = useTransform([morph, expandedSlotValue], ([t, expanded]: number[]) =>
    lerp(expanded ?? MAX_SLOT, Math.min(COMPACT_SLOT, expanded ?? MAX_SLOT), t ?? 0),
  );
  const barHeight = useTransform(morph, (t) => lerp(EXPANDED_HEIGHT, COMPACT_HEIGHT, t));
  const bubbleSize = useTransform(morph, (t) => lerp(EXPANDED_HEIGHT, COMPACT_HEIGHT, t));
  const iconY = useTransform(morph, (t) => lerp(-8, 0, t));
  const labelOpacity = useTransform(morph, (t) => clamp(1 - t * 1.5, 0, 1));
  const labelScale = useTransform(morph, (t) => lerp(1, 0.88, t));
  const labelY = useTransform(morph, (t) => lerp(0, 5, t));

  // Lens position is measured in slot units so it stays on its tab
  // while the compact morph resizes every slot underneath it.
  const lensPos = useMotionValue(Math.max(0, selectedIndex));
  const draggingRef = useRef(false);
  const suppressClickRef = useRef(false);
  useEffect(() => {
    if (selectedIndex < 0 || draggingRef.current) return;
    const controls = animate(
      lensPos,
      selectedIndex,
      pickTransition(reduceMotion, LENS_SPRING, motionTokens.reduced.instant),
    );
    return () => controls.stop();
  }, [selectedIndex, lensPos, reduceMotion]);

  const barActive = useSpring(actionSelected || selectedIndex < 0 ? 0 : 1, {
    stiffness: 380,
    damping: 40,
  });
  useEffect(() => {
    barActive.set(actionSelected || selectedIndex < 0 ? 0 : 1);
  }, [actionSelected, selectedIndex, barActive]);
  const bubbleActive = useSpring(actionSelected ? 1 : 0, { stiffness: 380, damping: 40 });
  useEffect(() => {
    bubbleActive.set(actionSelected ? 1 : 0);
  }, [actionSelected, bubbleActive]);

  // Speed lifts the lens: it grows and stretches along its travel.
  const lensVelocity = useVelocity(lensPos);
  const speedLift = useSpring(
    useTransform(lensVelocity, (v) => (reduceMotion ? 0 : clamp(Math.abs(v) * 0.85, 0, 1))),
    { stiffness: 320, damping: 30 },
  );
  const pressLift = useSpring(0, { stiffness: 420, damping: 32 });
  const lift = useTransform([speedLift, pressLift], ([a, b]: number[]) =>
    reduceMotion ? 0 : Math.max(a ?? 0, b ?? 0),
  );
  const sign = rtl ? -1 : 1;
  const lensX = useTransform([lensPos, slot], ([p, s]: number[]) => sign * (p ?? 0) * (s ?? 0));
  const lensScaleX = useTransform(
    [lift, barActive],
    ([l, a]: number[]) => lerp(0.6, 1, a ?? 0) * (1 + 0.13 * (l ?? 0)),
  );
  const lensScaleY = useTransform(
    [lift, barActive],
    ([l, a]: number[]) => lerp(0.6, 1, a ?? 0) * (1 + 0.1 * (l ?? 0)),
  );
  const bubbleLensScale = useTransform(bubbleActive, (a) => lerp(0.6, 1, a));

  // Measure the nav so slots share the available width.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    setRtl(getComputedStyle(root).direction === "rtl");
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setRootWidth(entry.contentRect.width);
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const requestCompact = useCallback(
    (next: boolean) => {
      if (next === isCompact) return;
      if (compact === undefined) setInternalCompact(next);
      onCompactChange?.(next);
    },
    [compact, isCompact, onCompactChange],
  );

  // Shrink on scroll down, grow back on scroll up or at the top.
  useEffect(() => {
    if (!collapseOnScroll) return;
    const target: HTMLElement | Window = scrollRef?.current ?? window;
    let last = target instanceof Window ? window.scrollY : target.scrollTop;
    const onScroll = () => {
      const top = target instanceof Window ? window.scrollY : (target as HTMLElement).scrollTop;
      const dy = top - last;
      last = top;
      if (top <= 2) requestCompact(false);
      else if (dy > 2) requestCompact(true);
      else if (dy < -2) requestCompact(false);
    };
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => target.removeEventListener("scroll", onScroll);
  }, [collapseOnScroll, scrollRef, requestCompact]);

  // Press the selected tab to lift the lens; drag it across the bar.
  const dragState = useRef<{ startX: number; startPos: number; pointerId: number } | null>(null);
  const tabPointerHandlers = (index: number) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (index !== selectedIndex || event.button > 0) return;
      dragState.current = {
        startX: event.clientX,
        startPos: lensPos.get(),
        pointerId: event.pointerId,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
      if (!reduceMotion) pressLift.set(0.55);
    },
    onPointerMove: (event: ReactPointerEvent<HTMLButtonElement>) => {
      const drag = dragState.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const dx = event.clientX - drag.startX;
      if (!draggingRef.current && Math.abs(dx) <= 4) return;
      draggingRef.current = true;
      if (!reduceMotion) pressLift.set(0.85);
      const slotPx = Math.max(1, slot.get());
      lensPos.set(clamp(drag.startPos + (sign * dx) / slotPx, 0, count - 1));
    },
    onPointerUp: (event: ReactPointerEvent<HTMLButtonElement>) => {
      const drag = dragState.current;
      dragState.current = null;
      pressLift.set(0);
      if (!drag || drag.pointerId !== event.pointerId || !draggingRef.current) return;
      draggingRef.current = false;
      suppressClickRef.current = true;
      const nearest = clamp(Math.round(lensPos.get()), 0, count - 1);
      animate(
        lensPos,
        nearest,
        pickTransition(reduceMotion, LENS_SPRING, motionTokens.reduced.instant),
      );
      onSelectIndex(nearest);
    },
    onPointerCancel: () => {
      dragState.current = null;
      draggingRef.current = false;
      pressLift.set(0);
    },
  });

  return {
    rootRef,
    isCompact,
    requestCompact,
    slot,
    barHeight,
    bubbleSize,
    iconY,
    labelOpacity,
    labelScale,
    labelY,
    lensPos,
    lensX,
    lensScaleX,
    lensScaleY,
    lensOpacity: barActive as MotionValue<number>,
    bubbleActive,
    bubbleLensScale,
    lift,
    suppressClickRef,
    tabPointerHandlers,
  };
}
