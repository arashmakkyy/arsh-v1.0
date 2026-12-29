"use client";

import { useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { useReducedMotion } from "motion/react";
import { introPoint, spawnPhoto } from "./engine";
import type { ImageTrailProps } from "./types";

export type { ImageTrailProps, TrailImage } from "./types";

/**
 * An area that leaves a trail of photos behind the pointer. Photos pop in
 * at the pointer, lean toward the direction of travel, drift on with its
 * momentum, and fade. Trail photos are decorative and aria-hidden; put
 * anything people need in `children`.
 */
export function ImageTrail({
  images,
  children,
  spacing = 90,
  lifetime = 700,
  size = 168,
  aspectRatio = 4 / 5,
  maxTilt = 10,
  poolSize = 14,
  intro = false,
  disabled = false,
  className,
  style,
}: ImageTrailProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const poolRef = useRef<Array<HTMLDivElement | null>>([]);
  const stateRef = useRef({
    seq: 0,
    lastSpawn: null as { x: number; y: number; time: number } | null,
    lastPos: null as { x: number; y: number; time: number } | null,
    velocity: { x: 0, y: 0 },
    pointerMoved: false,
    introDone: false,
  });
  const reduced = useReducedMotion() ?? false;
  const configRef = useRef({ images, spacing, lifetime, size, aspectRatio, maxTilt, disabled, reduced });
  configRef.current = { images, spacing, lifetime, size, aspectRatio, maxTilt, disabled, reduced };

  const spawn = (x: number, y: number, vx: number, vy: number) => {
    const config = configRef.current;
    if (config.disabled || config.images.length === 0) return;
    const state = stateRef.current;
    const node = poolRef.current[state.seq % Math.max(1, poolSize)];
    if (!node) return;
    const image = config.images[state.seq % config.images.length];
    const img = node.firstElementChild as HTMLImageElement | null;
    if (img && image && img.getAttribute("src") !== image.src) {
      img.src = image.src;
    }
    spawnPhoto(node, state.seq, x, y, vx, vy, config);
    state.seq += 1;
    state.lastSpawn = { x, y, time: performance.now() };
  };
  const spawnRef = useRef(spawn);
  spawnRef.current = spawn;

  // Preload small renditions so the first sweep never pops in blank.
  useEffect(() => {
    for (const image of images) {
      const preload = new Image();
      preload.src = image.src;
    }
  }, [images]);

  // One short S-curve sweep the first time the area scrolls into view.
  useEffect(() => {
    if (!intro) return;
    const root = rootRef.current;
    if (!root) return;
    let timers: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        const state = stateRef.current;
        if (state.introDone || state.pointerMoved || configRef.current.reduced) return;
        state.introDone = true;
        const rect = root.getBoundingClientRect();
        const steps = 7;
        for (let i = 0; i < steps; i += 1) {
          timers.push(
            window.setTimeout(() => {
              if (stateRef.current.pointerMoved) return;
              const t = i / (steps - 1);
              const point = introPoint(t, rect.width, rect.height);
              const ahead = introPoint(Math.min(1, t + 0.08), rect.width, rect.height);
              spawnRef.current(point.x, point.y, (ahead.x - point.x) * 9, (ahead.y - point.y) * 9);
            }, 240 + i * 115),
          );
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
      timers = [];
    };
  }, [intro]);

  // Cancel pooled animations on unmount.
  useEffect(() => {
    const pool = poolRef.current;
    return () => {
      for (const node of pool) {
        node?.getAnimations().forEach((animation) => animation.cancel());
      }
    };
  }, []);

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const config = configRef.current;
    if (config.disabled || config.images.length === 0) return;
    // Touch draws only while dragging; taps do nothing.
    if (event.pointerType === "touch" && event.buttons === 0) return;
    const root = rootRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const now = performance.now();
    const state = stateRef.current;
    state.pointerMoved = true;

    if (state.lastPos) {
      const dt = Math.max(8, now - state.lastPos.time);
      const vx = ((x - state.lastPos.x) / dt) * 1000;
      const vy = ((y - state.lastPos.y) / dt) * 1000;
      state.velocity.x += (vx - state.velocity.x) * 0.45;
      state.velocity.y += (vy - state.velocity.y) * 0.45;
    }
    state.lastPos = { x, y, time: now };

    const travel = config.reduced ? config.spacing * 1.8 : config.spacing;
    const last = state.lastSpawn;
    const travelled = last ? Math.hypot(x - last.x, y - last.y) : Infinity;
    if (travelled >= travel && (!last || now - last.time >= 40)) {
      spawn(x, y, state.velocity.x, state.velocity.y);
    }
  };

  const onPointerLeave = () => {
    stateRef.current.lastSpawn = null;
    stateRef.current.lastPos = null;
    stateRef.current.velocity = { x: 0, y: 0 };
  };

  return (
    <div
      ref={rootRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`relative overflow-hidden ${disabled ? "touch-auto" : "touch-none"} ${className ?? ""}`}
      style={style}
    >
      <div dir="ltr" aria-hidden="true" className="pointer-events-none absolute inset-0">
        {Array.from({ length: Math.max(1, poolSize) }, (_, index) => (
          <div
            key={index}
            ref={(node) => {
              poolRef.current[index] = node;
            }}
            className="absolute overflow-hidden rounded-[14px] opacity-0 shadow-[var(--shadow-raised)] will-change-transform"
            style={{ left: 0, top: 0 }}
          >
            <img alt="" draggable={false} className="h-full w-full object-cover" />
          </div>
        ))}
      </div>
      <div className="pointer-events-none relative h-full [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        {children}
      </div>
    </div>
  );
}
