import { useEffect, useRef } from "react";
import {
  BASE_OPACITY,
  CHECK_DOTS,
  CROSS_DOTS,
  DOTS,
  GRID,
  fillRanks,
  patternIntensity,
  type DotMatrixVariant,
} from "./patterns";

export type DotMatrixState = "loading" | "success" | "error";

interface EngineOptions {
  variant: DotMatrixVariant;
  state: DotMatrixState;
  progress?: number;
  reduced: boolean;
}

/**
 * One rAF loop per loader writing each dot's fill-opacity straight to the
 * SVG. Pattern, progress fill and glyph are blended per dot so every change
 * continues from where the dots currently are; a settled glyph stops the
 * loop, and it pauses offscreen and in hidden tabs.
 */
export function useDotMatrix({ variant, state, progress, reduced }: EngineOptions) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const opts = useRef({ variant, state, progress, reduced });
  opts.current = { variant, state, progress, reduced };
  const wake = useRef<() => void>(() => {});

  useEffect(() => { wake.current(); }, [variant, state, progress, reduced]);

  useEffect(() => {
    const root = rootRef.current;
    const svg = svgRef.current;
    if (!root || !svg) return;
    const circles = Array.from(svg.querySelectorAll("circle"));
    const values = new Float64Array(DOTS).fill(BASE_OPACITY);
    const written = new Float64Array(DOTS).fill(-1);
    let raf = 0;
    let running = false;
    let visible = true;
    let clock = 0; // pattern time, seconds; only advances while running
    let last = performance.now();
    let blend = 0; // 0 = pattern, 1 = progress fill
    let shown = 0; // displayed progress, springed toward the prop
    let glyphAt = -1; // clock time the glyph started drawing
    let lastState: DotMatrixState = "loading";
    let ranks = fillRanks(opts.current.variant);
    let lastVariant = opts.current.variant;

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const o = opts.current;
      if (o.variant !== lastVariant) { lastVariant = o.variant; ranks = fillRanks(o.variant); }
      if (o.state !== lastState) {
        lastState = o.state;
        glyphAt = o.state === "loading" ? -1 : clock;
      }
      if (!o.reduced) clock += dt;
      const t = o.reduced ? 0.8 : clock;

      // Springs: pattern <-> fill blend and displayed progress.
      const blendTarget = o.progress === undefined ? 0 : 1;
      blend += (blendTarget - blend) * Math.min(1, dt * 7);
      if (Math.abs(blendTarget - blend) < 0.002) blend = blendTarget;
      const progressTarget = Math.min(1, Math.max(0, o.progress ?? 0));
      shown += (progressTarget - shown) * Math.min(1, dt * 5.5);
      if (Math.abs(progressTarget - shown) < 0.001) shown = progressTarget;

      const glyph = o.state === "success" ? CHECK_DOTS : o.state === "error" ? CROSS_DOTS : null;
      const glyphStep = o.reduced ? 0 : 0.045;
      let settled = o.state !== "loading" && glyphAt >= 0 &&
        (o.reduced || clock - glyphAt > (glyph?.length ?? 0) * glyphStep + 0.45);

      for (let i = 0; i < DOTS; i++) {
        const x = i % GRID;
        const y = Math.floor(i / GRID);
        const pattern = BASE_OPACITY + (1 - BASE_OPACITY) * patternIntensity(o.variant, x, y, t);
        // Progress fill: filled dots rest below full, the leading dot is
        // brightest, unfilled dots keep a faint trace of the pattern.
        const rank = ranks[i] ?? 0;
        const fillEdge = shown * DOTS;
        const fill = rank < Math.floor(fillEdge)
          ? 0.78
          : rank === Math.floor(fillEdge) && fillEdge < DOTS
            ? 0.78 + 0.19 * (fillEdge - Math.floor(fillEdge))
            : Math.min(0.4, pattern);
        let target = pattern + (fill - pattern) * blend;
        if (glyph) {
          const gi = glyph.indexOf(i);
          const start = glyphAt + (gi >= 0 ? gi * glyphStep : 0);
          const k = o.reduced
            ? 1
            : Math.min(1, Math.max(0, (clock - start) / 0.22));
          const eased = 1 - (1 - k) ** 3;
          target = target + ((gi >= 0 ? 1 : BASE_OPACITY) - target) * eased;
          if (k < 1) settled = false;
        }
        const next = o.reduced
          ? target
          : (values[i] ?? BASE_OPACITY) + (target - (values[i] ?? BASE_OPACITY)) * Math.min(1, dt * 22);
        values[i] = next;
        if (Math.abs(next - target) > 0.004) settled = false;
        const rounded = Math.round(next * 200) / 200;
        if (rounded !== written[i]) {
          written[i] = rounded;
          circles[i]?.setAttribute("fill-opacity", String(rounded));
        }
      }

      // Error shake: short damped horizontal oscillation while drawing.
      if (o.state === "error" && !o.reduced && glyphAt >= 0) {
        const age = clock - glyphAt;
        const dx = age < 0.6 ? Math.sin(age * 42) * 2.4 * Math.exp(-age * 7) : 0;
        svg.style.transform = dx ? `translateX(${dx.toFixed(2)}px)` : "";
      } else if (svg.style.transform) {
        svg.style.transform = "";
      }
      // Reduced motion: frozen pose, the grid breathes to show work ongoing.
      root.style.opacity = o.reduced && o.state === "loading"
        ? String(0.72 + 0.28 * (0.5 + 0.5 * Math.sin(now / 900)))
        : "";

      if (!settled && visible && !document.hidden) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    };

    const start = () => {
      if (running || !visible || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    wake.current = start;

    const io = new IntersectionObserver(
      (entries) => { visible = entries[0]?.isIntersecting ?? true; if (visible) start(); },
      { threshold: 0.05 },
    );
    io.observe(root);
    const onVisibility = () => { if (!document.hidden) start(); };
    document.addEventListener("visibilitychange", onVisibility);
    start();
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      if (raf) cancelAnimationFrame(raf);
      running = false;
    };
  }, []);

  return { rootRef, svgRef };
}
