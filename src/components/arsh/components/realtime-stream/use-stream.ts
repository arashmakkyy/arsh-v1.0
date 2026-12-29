import { useCallback, useEffect, useRef, useState } from "react";
import { drawStream } from "./paint";
import type { Palette, View } from "./view";
import type { StreamPoint } from "./types";

export interface EngineOpts {
  points: StreamPoint[];
  paused: boolean;
  held: boolean;
  probe: StreamPoint | null;
  reduced: boolean;
  windowMs: number;
  interval: number;
  height: number;
  min?: number;
  max?: number;
  nowLabel: string;
  anomalyLabel: string;
  formatTick: (v: number) => string;
  onAnomaly: (p: StreamPoint) => void;
}

/**
 * Canvas engine: trailing view anchor, eased value axis, resume glide,
 * token palette resolved from hidden probes a few times a second.
 * One rAF loop, stopped off screen and in hidden tabs.
 */
export function useStreamEngine(opts: EngineOpts) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const probeEls = useRef<Record<string, HTMLSpanElement | null>>({});
  const [size, setSize] = useState({ w: 0, h: opts.height });
  const [newCount, setNewCount] = useState(0);
  const endRef = useRef<number | null>(null);
  const domainRef = useRef<[number, number]>([0, 1]);
  const rtlRef = useRef(false);
  const holdBaseRef = useRef(0);
  const anchorRef = useRef({ wall: 0, end: 0, lastT: -1 });
  const glideRef = useRef<{ from: number; start: number } | null>(null);
  const announcedRef = useRef(-1);
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const last = opts.points[opts.points.length - 1];
  const frozen = opts.paused || opts.held;

  useEffect(() => {
    if (!last) return;
    if (anchorRef.current.lastT !== last.t) {
      anchorRef.current = {
        wall: performance.now(),
        end: last.t - optsRef.current.interval,
        lastT: last.t,
      };
      if (endRef.current == null) endRef.current = last.t - optsRef.current.interval;
    }
    if (last.anomaly && announcedRef.current !== last.t) {
      announcedRef.current = last.t;
      optsRef.current.onAnomaly(last);
    }
    if (frozen) {
      setNewCount(Math.max(0, optsRef.current.points.length - holdBaseRef.current));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last?.t]);

  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setSize({ w: el.getBoundingClientRect().width, h: optsRef.current.height });
      rtlRef.current = getComputedStyle(el).direction === "rtl";
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const readPalette = useCallback((): Palette => {
    const get = (k: string) =>
      probeEls.current[k] ? getComputedStyle(probeEls.current[k]!).color : "gray";
    const surface = get("surface");
    const lum = parseFloat(surface.match(/oklch\(([\d.]+)/)?.[1] ?? "1");
    const accent = get("accent");
    return {
      // Dark accent lift: the foundation blue stays mid-lightness in dark.
      accent: lum < 0.5
        ? `oklch(from ${accent} calc(max(l, min(l + 0.15, 0.72))) c h)`
        : accent,
      anomaly: get("anomaly"),
      border: get("border"),
      muted: get("muted"),
      foreground: get("foreground"),
      surface,
      font: canvasRef.current
        ? getComputedStyle(canvasRef.current).fontFamily
        : "sans-serif",
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    let visible = true;
    let lastFrame = performance.now();
    let palette = readPalette();
    let paletteAt = 0;
    const io = new IntersectionObserver(([e]) => {
      visible = e?.isIntersecting ?? true;
    });
    if (plotRef.current) io.observe(plotRef.current);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const o = optsRef.current;
      if (!visible || document.hidden || !o.points.length) return;
      const dt = Math.min(64, now - lastFrame);
      lastFrame = now;
      if (now - paletteAt > 400) {
        palette = readPalette();
        paletteAt = now;
      }
      const newest = o.points[o.points.length - 1]!;
      const liveEnd = o.reduced
        ? newest.t
        : Math.min(newest.t, anchorRef.current.end + (now - anchorRef.current.wall));
      if (endRef.current == null) endRef.current = liveEnd;
      if (o.paused || o.held) {
        glideRef.current = null;
      } else if (glideRef.current && !o.reduced) {
        const f = Math.min(1, (now - glideRef.current.start) / 650);
        endRef.current =
          glideRef.current.from +
          (liveEnd - glideRef.current.from) * (1 - (1 - f) ** 3);
        if (f >= 1) glideRef.current = null;
      } else {
        endRef.current = liveEnd;
      }
      const end = endRef.current;
      const vis = o.points.filter((p) => p.t > end - o.windowMs);
      let lo = o.min ?? Math.min(...vis.map((p) => p.value));
      let hi = o.max ?? Math.max(...vis.map((p) => p.value));
      const pad = Math.max(1, (hi - lo) * 0.12);
      if (o.min == null) lo -= pad;
      if (o.max == null) hi += pad;
      if (hi - lo < 1) {
        hi += 0.5;
        lo -= 0.5;
      }
      const k = o.reduced ? 1 : 1 - Math.exp(-dt / 300);
      domainRef.current = [
        domainRef.current[0] + (lo - domainRef.current[0]) * k,
        domainRef.current[1] + (hi - domainRef.current[1]) * k,
      ];
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx || size.w === 0) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(size.w * dpr)) {
        canvas.width = Math.round(size.w * dpr);
        canvas.height = Math.round(size.h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const view: View = {
        w: size.w, h: size.h, points: o.points, end, windowMs: o.windowMs,
        domain: domainRef.current, rtl: rtlRef.current,
        probeT: o.probe?.t ?? null, reduced: o.reduced,
        nowLabel: o.nowLabel, anomalyLabel: o.anomalyLabel,
        formatTick: o.formatTick,
      };
      drawStream(ctx, view, palette);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [size, readPalette]);

  const glideFromHeld = useCallback(() => {
    if (endRef.current != null) {
      glideRef.current = { from: endRef.current, start: performance.now() };
    }
    setNewCount(0);
  }, []);

  return {
    canvasRef, plotRef, probeEls, size, newCount, setNewCount,
    endRef, domainRef, rtlRef, holdBaseRef, glideFromHeld,
  };
}
