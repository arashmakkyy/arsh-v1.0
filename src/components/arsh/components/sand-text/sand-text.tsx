import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import { useReducedMotion } from "motion/react";
import { SandEngine } from "./engine";

export interface SandTextProps {
  /** The text to form. Keep it to one short line. Changing it collapses the old word and pours the new one. */
  text: string;
  /** Grain size in CSS px. */
  grain?: number;
  /** Radius the pointer digs through, in CSS px. */
  radius?: number;
  /** Grain colors. Each grain picks one and varies it slightly. Defaults to the text color. */
  palette?: string[];
  /** Element for the visually hidden text. */
  as?: "h1" | "h2" | "h3" | "p";
  /** Extra class on the root. Set font-size here to size the letters. */
  className?: string;
  style?: CSSProperties;
}

const VARIANTS = 24;

function resolveVariants(bases: string[]): Uint8ClampedArray[] {
  const probe = document.createElement("canvas");
  probe.width = VARIANTS;
  probe.height = 1;
  const ctx = probe.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  for (let i = 0; i < VARIANTS; i++) {
    const base = bases[i % bases.length] ?? "currentColor";
    const t = i / (VARIANTS - 1);
    const delta = (-0.085 + t * 0.15).toFixed(3);
    ctx.fillStyle = `oklch(from ${base} calc(l + ${delta}) c h)`;
    ctx.fillRect(i, 0, 1, 1);
  }
  const data = ctx.getImageData(0, 0, VARIANTS, 1).data;
  return Array.from({ length: VARIANTS }, (_, i) => new Uint8ClampedArray(data.subarray(i * 4, i * 4 + 4)));
}

function buildMask(root: HTMLElement, text: string, cols: number, rows: number, grain: number) {
  const cs = getComputedStyle(root);
  const fontPx = parseFloat(cs.fontSize) || 16;
  const canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const mask = new Uint8Array(cols * rows);
  if (!ctx) return mask;
  let size = fontPx / grain;
  const setFont = () => {
    ctx.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    try {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${-0.03 * size}px`;
    } catch { /* older engines: default spacing */ }
  };
  setFont();
  const width = ctx.measureText(text).width;
  const maxWidth = cols * 0.94;
  if (width > maxWidth && width > 0) {
    size *= maxWidth / width;
    setFont();
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.direction = cs.direction === "rtl" ? "rtl" : "ltr";
  ctx.fillStyle = "rgb(0 0 0)";
  ctx.fillText(text, cols / 2, rows * 0.676);
  const alpha = ctx.getImageData(0, 0, cols, rows).data;
  for (let i = 0; i < mask.length; i++) {
    mask[i] = (alpha[i * 4 + 3] ?? 0) > 110 ? 1 : 0;
  }
  return mask;
}

export function SandText({
  text,
  grain = 2,
  radius = 14,
  palette,
  as: Heading = "h2",
  className,
  style,
}: SandTextProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<SandEngine | null>(null);
  const rafRef = useRef(0);
  const lastDigRef = useRef(0);
  const pointerRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const textRef = useRef(text);
  const paletteRef = useRef(palette);
  paletteRef.current = palette;
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const engine = new SandEngine();
    engineRef.current = engine;
    let variants: Uint8ClampedArray[] = [];
    let image: ImageData | null = null;

    const paint = () => {
      if (image) {
        engine.render(image, variants);
        ctx.putImageData(image, 0, 0);
      }
    };

    const tick = () => {
      rafRef.current = 0;
      const now = performance.now();
      const resting = now - lastDigRef.current > 700;
      if (resting && !reducedRef.current) {
        const missing = engine.missingCount();
        if (missing > 0) engine.pour(Math.max(20, Math.min(360, missing / 34)));
        const loose = engine.looseOutsideCount();
        if (loose > 0) engine.drift(Math.max(30, loose / 22));
      }
      engine.step();
      paint();
      if (!engine.settled) rafRef.current = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
    };

    const recolor = () => {
      const bases = paletteRef.current?.length
        ? paletteRef.current
        : [getComputedStyle(root).color];
      variants = resolveVariants(bases);
      paint();
    };

    const layout = (instant: boolean) => {
      const rect = root.getBoundingClientRect();
      if (rect.width < 8 || rect.height < 8) return;
      const cols = Math.max(8, Math.floor(rect.width / grain));
      const rows = Math.max(8, Math.floor(rect.height / grain));
      const resized = cols !== engine.cols || rows !== engine.rows;
      if (resized) {
        engine.resize(cols, rows);
        canvas.width = cols;
        canvas.height = rows;
        image = ctx.createImageData(cols, rows);
      }
      engine.setMask(buildMask(root, textRef.current, cols, rows, grain));
      recolor();
      if (instant || reducedRef.current) {
        engine.fillInstant();
        paint();
      } else {
        wake();
      }
    };

    layout(false);
    void document.fonts?.ready.then(() => layout(engine.settled));
    const ro = new ResizeObserver(() => layout(engine.settled));
    ro.observe(root);
    const mo = new MutationObserver(recolor);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-accent"],
    });
    (root as HTMLDivElement & { __sandWake?: () => void }).__sandWake = wake;
    (root as HTMLDivElement & { __sandLayout?: (i: boolean) => void }).__sandLayout = layout;
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      ro.disconnect();
      mo.disconnect();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grain]);

  useEffect(() => {
    if (textRef.current === text) return;
    textRef.current = text;
    const root = rootRef.current as (HTMLDivElement & {
      __sandWake?: () => void;
      __sandLayout?: (i: boolean) => void;
    }) | null;
    const engine = engineRef.current;
    if (!root || !engine) return;
    if (reducedRef.current) {
      root.__sandLayout?.(true);
      return;
    }
    engine.collapse();
    root.__sandLayout?.(false);
    root.__sandWake?.();
  }, [text]);

  const digAt = (e: PointerEvent<HTMLDivElement>) => {
    const root = rootRef.current;
    const engine = engineRef.current;
    if (!root || !engine || reducedRef.current) return;
    if (e.pointerType === "touch" && e.buttons === 0) return;
    const rect = root.getBoundingClientRect();
    const x = (e.clientX - rect.left) / grain;
    const y = (e.clientY - rect.top) / grain;
    const now = performance.now();
    const prev = pointerRef.current;
    let vx = 0;
    let vy = 0;
    if (prev && now > prev.t) {
      const scale = 16.7 / (now - prev.t);
      vx = Math.max(-9, Math.min(9, (x - prev.x) * scale));
      vy = Math.max(-9, Math.min(9, (y - prev.y) * scale));
    }
    pointerRef.current = { x, y, t: now };
    lastDigRef.current = now;
    engine.dig(x, y, radius / grain, vx, vy);
    (root as HTMLDivElement & { __sandWake?: () => void }).__sandWake?.();
  };

  return (
    <div
      ref={rootRef}
      className={`relative w-full font-display font-medium tracking-[-0.03em] ${className ?? ""}`}
      style={{ height: "1.55em", touchAction: "pan-y", ...style }}
      onPointerMove={digAt}
      onPointerDown={digAt}
      onPointerLeave={() => {
        pointerRef.current = null;
      }}
    >
      <Heading className="sr-only">
        <bdi>{text}</bdi>
      </Heading>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 block h-full w-full"
        style={{ imageRendering: "pixelated" }}
      />
    </div>
  );
}
