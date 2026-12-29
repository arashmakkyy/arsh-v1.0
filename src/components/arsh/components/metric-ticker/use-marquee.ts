import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, RefObject } from "react";

export type TickerMode = "fit" | "marquee" | "scroll";

interface MarqueeOptions {
  enabled: boolean;
  speed: number;
  paused: boolean;
  rtl: boolean;
  viewportRef: RefObject<HTMLDivElement | null>;
  trackRef: RefObject<HTMLDivElement | null>;
  measureRef: RefObject<HTMLUListElement | null>;
}

/**
 * Marquee engine: one rAF loop writing a single transform. Speed eases
 * rather than stopping dead, drags scrub with flick velocity that decays
 * back into the drift, and the loop halts offscreen or in a hidden tab.
 */
export function useMarquee({
  enabled,
  speed,
  paused,
  rtl,
  viewportRef,
  trackRef,
  measureRef,
}: MarqueeOptions) {
  const [mode, setMode] = useState<TickerMode>(enabled ? "marquee" : "scroll");
  const offset = useRef(0);
  const velocity = useRef(0);
  const groupWidth = useRef(0);
  const seekTarget = useRef<number | null>(null);
  const dragging = useRef(false);
  const suppressClick = useRef(false);
  const visible = useRef(true);
  const stateRef = useRef({ speed, paused, rtl, mode });
  stateRef.current = { speed, paused, rtl, mode };

  // Decide fit vs marquee from measured natural width.
  useEffect(() => {
    const viewport = viewportRef.current;
    const measure = measureRef.current;
    if (!viewport || !measure) return;
    const decide = () => {
      if (!enabled) {
        setMode("scroll");
        return;
      }
      const natural = measure.offsetWidth;
      groupWidth.current = natural;
      setMode(natural <= viewport.clientWidth + 1 ? "fit" : "marquee");
    };
    decide();
    const observer = new ResizeObserver(decide);
    observer.observe(viewport);
    observer.observe(measure);
    return () => observer.disconnect();
  }, [enabled, viewportRef, measureRef]);

  // Visibility gates for the loop.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const observer = new IntersectionObserver(
      (entries) => {
        visible.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [viewportRef]);

  useEffect(() => {
    if (mode !== "marquee") {
      if (trackRef.current) trackRef.current.style.transform = "";
      offset.current = 0;
      velocity.current = 0;
      return;
    }
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const track = trackRef.current;
      const group = groupWidth.current;
      if (!track || group <= 0) return;
      if (!visible.current || document.hidden) return;
      const { speed: drift, paused: isPaused, rtl: isRtl } = stateRef.current;
      if (seekTarget.current !== null && !dragging.current) {
        const diff = seekTarget.current - offset.current;
        offset.current += diff * (1 - Math.exp(-9 * dt));
        velocity.current = 0;
        if (Math.abs(diff) < 0.5) seekTarget.current = null;
      } else if (!dragging.current) {
        const target = isPaused ? 0 : drift;
        const rate = isPaused ? 6 : Math.abs(velocity.current) > drift ? 1.8 : 2.5;
        velocity.current += (target - velocity.current) * (1 - Math.exp(-rate * dt));
        offset.current += velocity.current * dt;
      }
      offset.current = ((offset.current % group) + group) % group;
      if (seekTarget.current !== null) {
        // Keep the seek target in the same cycle as the normalized offset.
        while (seekTarget.current - offset.current > group / 2) seekTarget.current -= group;
        while (offset.current - seekTarget.current > group / 2) seekTarget.current += group;
      }
      track.style.transform = `translate3d(${isRtl ? offset.current : -offset.current}px, 0, 0)`;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [mode, trackRef]);

  const seekToElement = useCallback(
    (element: HTMLElement) => {
      const viewport = viewportRef.current;
      const group = groupWidth.current;
      if (!viewport || stateRef.current.mode !== "marquee" || group <= 0) return;
      const view = viewport.getBoundingClientRect();
      const rect = element.getBoundingClientRect();
      const center = rect.x + rect.width / 2;
      const clamped = Math.min(Math.max(center, view.x + 56), view.x + view.width - 56);
      let delta = center - clamped;
      if (delta === 0) return;
      // Shortest path around the loop.
      while (delta > group / 2) delta -= group;
      while (delta < -group / 2) delta += group;
      seekTarget.current = offset.current + (stateRef.current.rtl ? -delta : delta);
    },
    [viewportRef],
  );

  const onPointerDown = useCallback((event: ReactPointerEvent) => {
    if (stateRef.current.mode !== "marquee" || event.button !== 0) return;
    const startX = event.clientX;
    const startOffset = offset.current;
    let lastX = startX;
    let lastTime = performance.now();
    let moved = false;
    seekTarget.current = null;
    const move = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      if (!moved && Math.abs(dx) > 4) {
        moved = true;
        dragging.current = true;
      }
      if (!moved) return;
      const now = performance.now();
      const dt = Math.max((now - lastTime) / 1000, 0.001);
      const step = moveEvent.clientX - lastX;
      velocity.current = (stateRef.current.rtl ? step : -step) / dt;
      offset.current = startOffset + (stateRef.current.rtl ? dx : -dx);
      lastX = moveEvent.clientX;
      lastTime = now;
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      dragging.current = false;
      if (moved) {
        suppressClick.current = true;
        velocity.current = Math.max(-900, Math.min(900, velocity.current));
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }, []);

  const consumeSuppressClick = useCallback(() => {
    const value = suppressClick.current;
    suppressClick.current = false;
    return value;
  }, []);

  return { mode, seekToElement, onPointerDown, consumeSuppressClick };
}
