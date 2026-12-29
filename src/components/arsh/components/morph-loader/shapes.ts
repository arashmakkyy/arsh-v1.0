/**
 * Stroke targets for the morph loader, measured on a 24 unit grid.
 * Each stroke is two endpoints plus a bend (signed curvature, 0 = straight),
 * a width and an opacity. Any shape can morph into any other because every
 * field springs independently.
 */
export interface StrokeTarget {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  bend: number;
  width: number;
  opacity: number;
}

export type MorphLoaderVariant = "dots" | "bars" | "ring" | "square";
export type MorphLoaderStatus = "loading" | "success" | "error";

const TAU = Math.PI * 2;
const HIDDEN: StrokeTarget = {
  x1: 11.995,
  y1: 12,
  x2: 12.005,
  y2: 12,
  bend: 0,
  width: 0,
  opacity: 0,
};

function line(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
): StrokeTarget {
  return { x1, y1, x2, y2, bend: 0, width, opacity: 1 };
}

function dots(t: number, strokeWidth: number, still: boolean): StrokeTarget[] {
  const width = strokeWidth + 1.5;
  const out: StrokeTarget[] = [5, 12, 19].map((x, i) => {
    const wave = still ? 0 : Math.max(0, Math.sin(TAU * (t - i * 0.12)));
    const lift = 3.2 * Math.pow(wave, 1.4);
    const y = 12 - lift;
    return {
      x1: x - 0.005,
      y1: y,
      x2: x + 0.005,
      y2: y,
      bend: 0,
      width: width + 0.6 * (lift / 3.2),
      opacity: 1,
    };
  });
  out.push({ ...HIDDEN });
  return out;
}

function bars(t: number, strokeWidth: number, still: boolean): StrokeTarget[] {
  return [4.5, 9.5, 14.5, 19.5].map((x, i) => {
    const len = still ? 8.25 : 8.25 + 3.75 * Math.sin(TAU * (t - i * 0.11));
    return line(x, 12 - len / 2, x, 12 + len / 2, strokeWidth + 0.5);
  });
}

function ring(t: number, strokeWidth: number, still: boolean): StrokeTarget[] {
  const radius = 8.5;
  const half =
    ((still ? 26 : 26 + 6 * Math.sin((TAU * t) / 1.48)) * Math.PI) / 180;
  return [0, 1, 2, 3].map((i) => {
    const center = -Math.PI / 2 + (i * Math.PI) / 2;
    const a1 = center - half;
    const a2 = center + half;
    return {
      x1: 12 + radius * Math.cos(a1),
      y1: 12 + radius * Math.sin(a1),
      x2: 12 + radius * Math.cos(a2),
      y2: 12 + radius * Math.sin(a2),
      bend: 1 / radius,
      width: strokeWidth,
      opacity: 1,
    };
  });
}

/** Seconds per quarter turn of the square tumble. */
export const SQUARE_TURN = 0.95;

function square(strokeWidth: number): StrokeTarget[] {
  // Full-length sides: the four strokes always meet at the corners, so the
  // glyph reads as one solid square outline while the group tumbles.
  return [
    line(5, 5, 19, 5, strokeWidth),
    line(19, 5, 19, 19, strokeWidth),
    line(19, 19, 5, 19, strokeWidth),
    line(5, 19, 5, 5, strokeWidth),
  ];
}

function check(strokeWidth: number): StrokeTarget[] {
  return [
    line(5, 12.5, 7.6, 15.1, strokeWidth),
    line(7.6, 15.1, 10.2, 17.7, strokeWidth),
    line(14.6, 12.6, 10.2, 17.7, strokeWidth),
    line(14.6, 12.6, 19, 7.5, strokeWidth),
  ];
}

function cross(strokeWidth: number): StrokeTarget[] {
  return [
    line(6.5, 6.5, 12, 12, strokeWidth),
    line(12, 12, 17.5, 17.5, strokeWidth),
    line(17.5, 6.5, 12, 12, strokeWidth),
    line(6.5, 17.5, 12, 12, strokeWidth),
  ];
}

export function strokeTargets(
  variant: MorphLoaderVariant,
  status: MorphLoaderStatus,
  strokeWidth: number,
  t: number,
  still: boolean,
): StrokeTarget[] {
  if (status === "success") return check(strokeWidth);
  if (status === "error") return cross(strokeWidth);
  switch (variant) {
    case "bars":
      return bars(t, strokeWidth, still);
    case "ring":
      return ring(t, strokeWidth, still);
    case "square":
      return square(strokeWidth);
    default:
      return dots(t, strokeWidth, still);
  }
}

/** SVG path for one stroke; bend becomes a circular arc. */
export function strokePath(s: StrokeTarget): string {
  const f = (n: number) => n.toFixed(3);
  if (Math.abs(s.bend) < 0.004) {
    return `M${f(s.x1)} ${f(s.y1)}L${f(s.x2)} ${f(s.y2)}`;
  }
  const r = 1 / Math.abs(s.bend);
  const sweep = s.bend > 0 ? 1 : 0;
  return `M${f(s.x1)} ${f(s.y1)}A${f(r)} ${f(r)} 0 0 ${sweep} ${f(s.x2)} ${f(s.y2)}`;
}
