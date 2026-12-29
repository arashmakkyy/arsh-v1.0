import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";

export type DotFieldMode = "generating" | "still" | "sweep" | "hidden";

interface DotFieldProps {
  progress: MotionValue<number>;
  preview?: string;
  mode: DotFieldMode;
  reduced: boolean;
  className?: string;
}

interface Sample {
  data: Uint8ClampedArray;
  cols: number;
  rows: number;
}

const sampleCache = new Map<string, Promise<Sample | null>>();

function samplePreview(src: string, cols: number, rows: number) {
  const key = `${cols}x${rows}|${src.slice(0, 64)}|${src.length}`;
  let hit = sampleCache.get(key);
  if (!hit) {
    hit = new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const c = document.createElement("canvas");
          c.width = cols;
          c.height = rows;
          const ctx = c.getContext("2d", { willReadFrequently: true })!;
          const scale = Math.max(cols / img.naturalWidth, rows / img.naturalHeight);
          const w = img.naturalWidth * scale;
          const h = img.naturalHeight * scale;
          ctx.drawImage(img, (cols - w) / 2, (rows - h) / 2, w, h);
          resolve({ data: ctx.getImageData(0, 0, cols, rows).data, cols, rows });
        } catch {
          resolve(null); // cross-origin without CORS keeps neutral dots
        }
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
    sampleCache.set(key, hit);
  }
  return hit;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Halftone dot matrix an image forms on: a breathing radial wave over
 * neutral dots, colours sampled from the preview growing into a coloured
 * halftone, then a blur-away dissolve. Also draws the upscale sweep band.
 */
export function DotField({ progress, preview, mode, reduced, className }: DotFieldProps) {
  const mainRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ progress, preview, mode, reduced });
  stateRef.current = { progress, preview, mode, reduced };

  useEffect(() => {
    const canvas = mainRef.current!;
    const glow = glowRef.current!;
    const ctx = canvas.getContext("2d")!;
    const gtx = glow.getContext("2d")!;
    let raf = 0;
    let sample: Sample | null = null;
    let sampleKey = "";
    let visible = true;
    let neutral = "rgb(140,140,140)";

    const readNeutral = () => {
      neutral = getComputedStyle(canvas).color || neutral;
    };
    readNeutral();
    const themeWatch = new MutationObserver(() => {
      readNeutral();
      draw(performance.now());
    });
    themeWatch.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    const io = new IntersectionObserver(([e]) => {
      visible = e?.isIntersecting ?? true;
    });
    io.observe(canvas);

    function draw(now: number) {
      const { progress: mv, preview: src, mode: m, reduced: rm } = stateRef.current;
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const [c, cx] of [[canvas, ctx], [glow, gtx]] as const) {
        if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
          c.width = Math.round(w * dpr);
          c.height = Math.round(h * dpr);
        }
        cx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cx.clearRect(0, 0, w, h);
      }
      if (m === "hidden") return;
      const cell = w > 120 ? 10 : 4;
      const cols = Math.max(2, Math.round(w / cell));
      const rows = Math.max(2, Math.round(h / cell));
      const cw = w / cols;
      const ch = h / rows;
      if (src && sampleKey !== `${src.length}|${cols}x${rows}`) {
        sampleKey = `${src.length}|${cols}x${rows}`;
        void samplePreview(src, cols, rows).then((s) => {
          sample = s;
        });
      }
      const p = clamp01(mv.get());
      const t = rm ? 0 : now / 1000;
      const waveX = w * (0.5 + 0.34 * Math.sin(t * 0.55));
      const waveY = h * (0.46 + 0.3 * Math.cos(t * 0.42));
      const waveR = Math.max(w, h) * (0.52 + 0.1 * Math.sin(t * 1.4));
      const colourMix = m === "sweep" ? 1 : clamp01((p - 0.2) / 0.58);
      const dissolve = m === "generating" ? clamp01((p - 0.8) / 0.2) : 0;
      const stillAlpha = m === "still" ? 0.5 : 1;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const cx = (x + 0.5) * cw;
          const cy = (y + 0.5) * ch;
          const dist = Math.hypot(cx - waveX, cy - waveY);
          const wave = Math.max(0, 1 - dist / waveR) ** 2;
          let r = cw * (0.11 + 0.26 * wave);
          let alpha = (0.16 + 0.6 * wave) * stillAlpha;
          let fill = neutral;
          if (sample && colourMix > 0) {
            const i = (y * sample.cols + x) * 4;
            const [sr, sg, sb] = [sample.data[i]!, sample.data[i + 1]!, sample.data[i + 2]!];
            const dark = 1 - (0.299 * sr + 0.587 * sg + 0.114 * sb) / 255;
            const show = clamp01(colourMix * (0.35 + 0.9 * wave) + colourMix * colourMix * 0.75);
            r = cw * (0.1 + 0.24 * wave + colourMix * (0.06 + 0.3 * dark));
            alpha = Math.max(alpha, show);
            fill = `rgba(${sr},${sg},${sb},${show})`;
            if (show < 0.04) fill = neutral;
          }
          if (m === "sweep") {
            const band = Math.abs(cx - p * (w + cw * 6) + cw * 3);
            const inBand = clamp01(1 - band / (cw * 5));
            if (inBand <= 0) continue;
            alpha = inBand;
            r = cw * (0.2 + 0.26 * inBand);
          }
          alpha *= 1 - dissolve;
          r *= 1 - dissolve * 0.55;
          if (alpha <= 0.01 || r <= 0.2) continue;
          ctx.globalAlpha = alpha;
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc(cx, cy, Math.min(r, cw * 0.52), 0, Math.PI * 2);
          ctx.fill();
          if (wave > 0.25 && m !== "still") {
            gtx.globalAlpha = alpha * wave * 0.8;
            gtx.fillStyle = fill;
            gtx.beginPath();
            gtx.arc(cx, cy, Math.min(r, cw * 0.52), 0, Math.PI * 2);
            gtx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
      gtx.globalAlpha = 1;
    }

    const loop = (now: number) => {
      if (visible) draw(now);
      const m = stateRef.current.mode;
      if (m === "generating" || m === "sweep") raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const unsub = progress.on("change", () => draw(performance.now()));
    const ro = new ResizeObserver(() => draw(performance.now()));
    ro.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      unsub();
      ro.disconnect();
      io.disconnect();
      themeWatch.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  return (
    <span className={className} aria-hidden="true">
      <canvas ref={glowRef} className="absolute inset-0 h-full w-full opacity-35 blur-[6px]" />
      <canvas
        ref={mainRef}
        className="absolute inset-0 h-full w-full text-[var(--text-muted)]"
      />
    </span>
  );
}
