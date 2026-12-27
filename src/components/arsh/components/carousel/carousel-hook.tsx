"use client";

import { useEffect, useEffectEvent, useLayoutEffect } from "react";
import { animate } from "motion/react";

export function useCarousel1(params: Record<string, any>) {
  const { band, count, drag, drains, glide, index, interval, last, metrics, progress, rootRef, running, select, setInView, setPageVisible, target, trackRef, travel, unband, viewportRef, wheel, x } = params;
const measure = useEffectEvent(() => {
    const track = trackRef.current, viewport = viewportRef.current;
    const [first, second] = Array.from(track?.children ?? []) as HTMLElement[];
    if (!track || !viewport || !first) return;
    // Centers are unaffected by each slide's scale, and rects keep the sub-pixel step that offsetLeft would round away.
    const center = (node: HTMLElement) => { const rect = node.getBoundingClientRect(); return rect.left + rect.width / 2; };
    const step = second ? center(second) - center(first) : first.offsetWidth;
    const changed = step !== metrics.current.step;
    metrics.current = { step, width: viewport.clientWidth };
    // The server positions the start slide with CSS; from here on the motion value owns the track.
    track.dataset.measured = "";
    if (changed && !drag.current) { travel.current?.stop(); travel.current = null; x.jump(-target.current * step); progress.set(target.current); }
  });

  useLayoutEffect(() => {
    measure();
    const viewport = viewportRef.current;
    if (!viewport || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  // Progress is the continuous slide position that the scale, dim, and indicator read every frame.
  useEffect(() => x.on("change", (value: any) => {
    const { step } = metrics.current;
    if (!step) return;
    const position = -value / step;
    progress.set(position);
    drains.forEach((drain: any, i: any) => { if (i !== target.current && Math.abs(position - i) >= 1 && drain.get() !== 0) drain.jump(0); });
  }), [x, progress, drains]);

  const followIndexProp = useEffectEvent((next: number) => { if (target.current !== next) { target.current = next; glide(next); } });
  useEffect(() => { followIndexProp(index); }, [index]);

  const advance = useEffectEvent(() => select(index >= last ? 0 : index + 1, { announce: false }));
  useEffect(() => {
    if (!running || !interval) return;
    const drain = drains[index];
    if (!drain) return;
    // motion: the autoplay progress drains over the product interval, a timer rather than interface motion
    const controls = animate(drain, 1, { duration: (1 - drain.get()) * interval / 1000, ease: "linear", onComplete: () => advance() });
    return () => controls.stop();
  }, [running, index, interval, drains]);

  useEffect(() => {
    const root = rootRef.current;
    if (!interval || !root) return;
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]: any) => { if (entry) setInView(entry.isIntersecting); });
    observer?.observe(root);
    const onVisibility = () => setPageVisible(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => { observer?.disconnect(); document.removeEventListener("visibilitychange", onVisibility); };
  }, [interval]);

  // A horizontal trackpad swipe moves the track 1:1 and settles on the nearest slide once the swipe, including its momentum, ends.
  const onWheel = useEffectEvent((event: WheelEvent) => {
    const state = wheel.current;
    if (count < 2 || drag.current || !metrics.current.step) return;
    if (!state.active && Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    if (!state.active) { state.active = true; travel.current?.stop(); travel.current = null; state.raw = unband(x.get()); }
    state.raw -= event.deltaX * (event.deltaMode === 1 ? 16 : 1);
    x.set(band(state.raw));
    window.clearTimeout(state.timer);
    state.timer = window.setTimeout(() => { state.active = false; select(Math.round(-x.get() / metrics.current.step), { velocity: x.getVelocity() }); }, 120);
  });
  useEffect(() => {
    const viewport = viewportRef.current, state = wheel.current;
    if (!viewport) return;
    const listener = (event: WheelEvent) => onWheel(event);
    viewport.addEventListener("wheel", listener, { passive: false });
    return () => { viewport.removeEventListener("wheel", listener); window.clearTimeout(state.timer); };
  }, []);
}

