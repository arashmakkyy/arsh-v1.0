"use client";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { Fluid } from "./fluid";
export interface InkFluidProps {
  /** Content drawn above the ink, such as a hero heading and actions. */
  children?: ReactNode;
  /** How dark the ink gets, from 0 to 1. */
  intensity?: number;
  /** How much fresh ink takes the accent colour, from 0 to 1. */
  tint?: number;
  /** How hard the pointer stirs, from 0 to 1. */
  force?: number;
  /** A slow stir while nobody interacts, starting 1.2s after the last move. */
  ambient?: boolean;
  /** Lets the pointer stir the ink. */
  interactive?: boolean;
  /** Simulation grid and ink texture resolution. */
  quality?: "low" | "medium" | "high";
  /** Extra class on the root. Give it a size, a background and a radius. */
  className?: string;
  /** Inline styles on the root. */
  style?: CSSProperties;
}
type Rgb = [number, number, number];
const probe = typeof document !== "undefined"
  ? document.createElement("canvas") : null;
/** Resolve any CSS colour to an rgb triple by painting one pixel. */
function toRgb(value: string): Rgb | null {
  const ctx = probe?.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return [d[0]! / 255, d[1]! / 255, d[2]! / 255];
}
/** Accent presets keep light lightness in dark mode; lift toward L 0.63. */
function liftForDark(value: string): string {
  const m = value.match(/oklch\(\s*([\d.]+)%?\s+([\d.]+)\s+([\d.]+)/i);
  if (!m) return value;
  let l = Number(m[1]);
  if (l > 1) l /= 100;
  return `oklch(${Math.max(l, Math.min(l + 0.08, 0.63))} ${m[2]} ${m[3]})`;
}
function resolveColors(root: HTMLElement): { ink: Rgb; accent: Rgb } {
  const cs = getComputedStyle(root);
  const dark = Boolean(root.closest('.dark, [data-theme="dark"]'));
  const read = (name: string, fallback: string) => {
    let v = cs.getPropertyValue(name).trim() || fallback;
    for (let i = 0; i < 4; i++)
      v = v.replace(/var\((--[\w-]+)\)/g,
        (_, n: string) => cs.getPropertyValue(n).trim() || fallback);
    return v;
  };
  const inkRaw = read("--ink-color", read("--foreground", "oklch(0.2 0 0)"));
  let accentRaw = read("--ink-accent", read("--accent", "oklch(0.55 0.18 255)"));
  if (dark) accentRaw = liftForDark(accentRaw);
  return {
    ink: toRgb(inkRaw) ?? [0.1, 0.1, 0.1],
    accent: toRgb(accentRaw) ?? [0, 0.4, 0.85],
  };
}
const QUALITY = {
  low: { simCells: 96, dyeCells: 384 },
  medium: { simCells: 128, dyeCells: 512 },
  high: { simCells: 192, dyeCells: 768 },
} as const;
/**
 * A real-time stable-fluids simulation behind your content. The pointer
 * stirs soft ink tinted with the accent colour, which settles to neutral
 * as it spreads; left alone a slow, calm stir keeps it alive.
 */
export function InkFluid({ children, intensity = 0.5, tint = 0.8, force = 0.5,
  ambient = true, interactive = true, quality = "medium", className, style,
}: InkFluidProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion() ?? false;
  const live = useRef({ intensity, tint, force, ambient, interactive });
  live.current = { intensity, tint, force, ambient, interactive };
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    let fluid: Fluid;
    try {
      const colors = resolveColors(root);
      fluid = new Fluid(canvas, { ...QUALITY[quality], ...colors,
        intensity: live.current.intensity, tint: live.current.tint,
        force: live.current.force });
    } catch {
      return; // Plain background fallback when WebGL2 is unavailable.
    }
    let raf = 0;
    let timer = 0;
    let running = false;
    let visible = true;
    let last = performance.now();
    let lastPointer = 0;
    let prev: { x: number; y: number; t: number } | null = null;
    let ambientT = Math.random() * 100;
    let ambientPrev: { x: number; y: number } | null = null;
    let resizeTimer = 0;
    const size = () => {
      const r = root.getBoundingClientRect();
      if (r.width > 4 && r.height > 4) fluid.resize(r.width, r.height);
    };
    size();
    fluid.draw();
    const schedule = () => {
      // rAF can starve in headless/occluded frames; race a slow timer.
      let fired = false;
      const go = () => { if (!fired && running) { fired = true; frame(performance.now()); } };
      raf = requestAnimationFrame(go);
      timer = window.setTimeout(go, 90);
    };
    const frame = (now: number) => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      schedule();
      const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
      last = now;
      const opts = live.current;
      fluid.opts.intensity = opts.intensity;
      fluid.opts.tint = opts.tint;
      fluid.opts.force = opts.force;
      if (opts.ambient && now - lastPointer > 1200) {
        ambientT += dt * 0.35;
        const x = 0.5 + Math.sin(ambientT * 1.7) * 0.34;
        const y = 0.5 + Math.sin(ambientT * 2.3 + 1.3) * 0.30;
        if (ambientPrev) {
          const vx = (x - ambientPrev.x) / dt;
          const vy = (y - ambientPrev.y) / dt;
          fluid.splat(x, y, vx * 100, vy * 100, 0.02);
        }
        ambientPrev = { x, y };
      } else {
        ambientPrev = null;
      }
      fluid.step(dt);
      fluid.draw();
    };
    const start = () => {
      if (running || reduced) return;
      running = true;
      last = performance.now();
      schedule();
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
    const sync = () => (visible && !document.hidden ? start() : stop());
    if (reduced) {
      // One composed still frame, then stop.
      for (let i = 0; i < 110; i++) fluid.step(1 / 60);
      fluid.draw();
    } else {
      start();
    }
    const onPointer = (e: PointerEvent) => {
      if (!live.current.interactive || reduced) return;
      if (e.pointerType === "touch" && e.buttons === 0) return;
      const r = root.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = 1 - (e.clientY - r.top) / r.height;
      const now = performance.now();
      lastPointer = now;
      if (prev) {
        const dt = Math.max(8, now - prev.t) / 1000;
        const vx = (x - prev.x) / dt;
        const vy = (y - prev.y) / dt;
        const speed = Math.hypot(vx, vy);
        if (speed > 0.02) {
          const f = 12 + live.current.force * 70;
          const ink = Math.min(0.3, speed * 0.12) * (0.5 + live.current.force);
          // Split long jumps so fast flicks leave a continuous stroke.
          const steps = Math.min(8, Math.ceil(speed * dt * 14));
          for (let i = 1; i <= steps; i++) {
            fluid.splat(
              prev.x + ((x - prev.x) * i) / steps,
              prev.y + ((y - prev.y) * i) / steps,
              vx * f, vy * f, ink / steps,
            );
          }
        }
      }
      prev = { x, y, t: now };
    };
    const onLeave = () => { prev = null; };
    root.addEventListener("pointermove", onPointer);
    root.addEventListener("pointerleave", onLeave);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      sync();
    });
    io.observe(root);
    const onVis = () => sync();
    document.addEventListener("visibilitychange", onVis);
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        size();
        if (reduced) {
          for (let i = 0; i < 110; i++) fluid.step(1 / 60);
          fluid.draw();
        }
      }, 120);
    });
    ro.observe(root);
    const mo = new MutationObserver(() => {
      Object.assign(fluid.opts, resolveColors(root));
      if (reduced) fluid.draw();
    });
    mo.observe(document.documentElement, {
      attributes: true, attributeFilter: ["class", "data-theme", "data-accent"],
    });
    return () => {
      stop();
      window.clearTimeout(resizeTimer);
      root.removeEventListener("pointermove", onPointer);
      root.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      fluid.dispose();
    };
  }, [quality, reduced]);
  return (
    <div
      ref={rootRef}
      className={`relative overflow-hidden ${className ?? ""}`}
      style={{ touchAction: "pan-y", ...style }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div className="relative">{children}</div>
    </div>
  );
}
