"use client";

import {
  useEffect,
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { useReducedMotion } from "motion/react";
import { DotField, type FieldColors } from "./engine";

export interface DotGridProps {
  /** Distance between dots in px. Lower is denser. */
  gap?: number;
  /** Dot radius in px at rest. */
  dotSize?: number;
  /** Lens radius around the pointer in px. */
  radius?: number;
  /** How far dots are pushed at the strongest point of the lens, in px. */
  strength?: number;
  /** Clicks and taps send a ripple through the field. */
  ripple?: boolean;
  /** Fades the field toward its edges. */
  fade?: boolean;
  /** Dot color at rest. Defaults to the strong border token. */
  color?: string;
  /** Color dots take under the lens and in ripples. Defaults to the accent token. */
  activeColor?: string;
  /** Content drawn over the field, such as a hero headline. */
  children?: ReactNode;
  /** Class on the root. Give it a height or let children size it. */
  className?: string;
  /** Inline style on the root. */
  style?: CSSProperties;
}

type Rgb = [number, number, number];

const probe =
  typeof document !== "undefined" ? document.createElement("canvas") : null;

/** Resolve any CSS color (incl. var() via the root) to an rgb triple. */
function toRgb(value: string): Rgb | null {
  if (!probe) return null;
  const ctx = probe.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  // Paint + read back: fillStyle may echo oklch() verbatim, pixels never lie.
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r!, g!, b!];
}

/**
 * Accent presets keep their light lightness in dark mode; lift the active
 * color toward L 0.63 there so the lens stays luminous (white-label rule).
 */
function liftForDark(value: string): string {
  const m = value.match(
    /oklch\(\s*([\d.]+)%?\s+([\d.]+)\s+([\d.]+)/i,
  );
  if (!m) return value;
  let l = Number(m[1]);
  if (l > 1) l /= 100;
  const lifted = Math.max(l, Math.min(l + 0.08, 0.63));
  return `oklch(${lifted} ${m[2]} ${m[3]})`;
}

function resolveColors(
  root: HTMLElement,
  color?: string,
  activeColor?: string,
): FieldColors {
  const cs = getComputedStyle(root);
  const dark = Boolean(root.closest('.dark, [data-theme="dark"]'));
  const restRaw = color
    ? color.replace(/var\((--[\w-]+)\)/g, (_, n: string) =>
        cs.getPropertyValue(n).trim(),
      )
    : cs.getPropertyValue("--border-strong").trim();
  let activeRaw = activeColor
    ? activeColor.replace(/var\((--[\w-]+)\)/g, (_, n: string) =>
        cs.getPropertyValue(n).trim(),
      )
    : cs.getPropertyValue("--accent").trim();
  if (dark && !activeColor) activeRaw = liftForDark(activeRaw);
  return {
    rest: toRgb(restRaw) ?? [180, 180, 180],
    active: toRgb(activeRaw) ?? [40, 110, 230],
  };
}

/**
 * A canvas field of dots that bulge away from the pointer like a lens,
 * wobble back on a spring, and ripple outward from every click. Content
 * placed inside sits on top and stays interactive. The canvas is
 * decorative (aria-hidden); with reduced motion the lens only tints.
 */
export function DotGrid({
  gap = 22,
  dotSize = 1.4,
  radius = 150,
  strength = 16,
  ripple = true,
  fade = true,
  color,
  activeColor,
  children,
  className,
  style,
}: DotGridProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<DotField | null>(null);
  const reduced = useReducedMotion() ?? false;
  const optsRef = useRef({ gap, dotSize, radius, strength, ripple, fade, reduced });
  optsRef.current = { gap, dotSize, radius, strength, ripple, fade, reduced };

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const field = new DotField(
      canvas,
      optsRef.current,
      resolveColors(root, color, activeColor),
    );
    fieldRef.current = field;

    const resize = () => {
      const r = root.getBoundingClientRect();
      field.opts = optsRef.current;
      field.resize(r.width, r.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(root);

    const io = new IntersectionObserver(
      (entries) => {
        field.visible = entries[0]?.isIntersecting ?? true;
        if (field.visible) {
          field.draw(performance.now());
          field.kick();
        } else {
          field.stop();
        }
      },
      { threshold: 0 },
    );
    io.observe(root);

    const recolor = () => {
      field.colors = resolveColors(root, color, activeColor);
      field.draw(performance.now());
    };
    const mo = new MutationObserver(recolor);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-accent"],
    });

    return () => {
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      field.stop();
      fieldRef.current = null;
    };
    // Colors are re-resolved by the mutation observer; option changes are
    // pushed through optsRef and the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const field = fieldRef.current;
    const root = rootRef.current;
    if (!field || !root) return;
    const prevGap = field.opts.gap;
    field.opts = optsRef.current;
    field.colors = resolveColors(root, color, activeColor);
    if (prevGap !== gap) {
      const r = root.getBoundingClientRect();
      field.resize(r.width, r.height);
    } else {
      field.draw(performance.now());
      field.kick();
    }
  }, [gap, dotSize, radius, strength, ripple, fade, color, activeColor, reduced]);

  const local = (e: ReactPointerEvent) => {
    const r = rootRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  return (
    <div
      ref={rootRef}
      className={className}
      style={{ position: "relative", overflow: "hidden", ...style }}
      onPointerMove={(e) => {
        if (e.pointerType === "touch" && e.buttons === 0) return;
        const p = local(e);
        fieldRef.current?.pointerTo(p.x, p.y);
      }}
      onPointerDown={(e) => {
        const p = local(e);
        fieldRef.current?.pointerTo(p.x, p.y);
        fieldRef.current?.addRipple(p.x, p.y);
      }}
      onPointerLeave={() => fieldRef.current?.pointerOff()}
      onPointerUp={(e) => {
        if (e.pointerType === "touch") fieldRef.current?.pointerOff();
      }}
      onPointerCancel={() => fieldRef.current?.pointerOff()}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
        }}
      />
      {children ? (
        <div style={{ position: "relative", height: "100%" }}>{children}</div>
      ) : null}
    </div>
  );
}
