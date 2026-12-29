export interface Point {
  x: number;
  y: number;
}

export interface ChipBox {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Port where records leave (source) or land (destination). */
  port: Point;
}

export interface Layout {
  width: number;
  height: number;
  stacked: boolean;
  sources: ChipBox[];
  destinations: ChipBox[];
  core: { x: number; y: number; size: number; center: Point };
  /** Cubic control points per path: [start, c1, c2, end, center]. */
  inPaths: Point[][];
  outPaths: Point[][];
  caption: { x: number; y: number; align: "center" | "start" };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function offsets(count: number, span: number): number[] {
  if (count <= 1) return [0];
  const step = Math.min(span, (span * 2) / (count - 1));
  return Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * step);
}

/**
 * Measured layout: from 600px the flow runs inline (sources, core,
 * destinations in a row); below that it stacks with sources above the core
 * and destinations below. Coordinates are logical (inline-start = 0); the
 * stage mirrors them for RTL.
 */
export function computeLayout(width: number, sourceCount: number, destCount: number): Layout {
  const w = Math.max(280, width);
  if (w >= 600) {
    const height = clamp(Math.round(w * 0.4), 300, 362);
    const chipW = clamp(Math.round(w * 0.185), 124, 163);
    const chipH = 52;
    const coreSize = clamp(Math.round(w * 0.1), 84, 90);
    const center = { x: w / 2, y: height / 2 - 10 };
    const span = height * 0.29;
    const mkChips = (count: number, side: "start" | "end"): ChipBox[] =>
      offsets(count, span).map((off) => {
        const cy = center.y + off;
        const x = side === "start" ? 1 : w - 1 - chipW;
        return {
          x,
          y: cy - chipH / 2,
          w: chipW,
          h: chipH,
          port: { x: side === "start" ? chipW + 1 : w - chipW - 1, y: cy },
        };
      });
    const sources = mkChips(sourceCount, "start");
    const destinations = mkChips(destCount, "end");
    const entryOff = offsets(Math.max(sourceCount, destCount), 14);
    const inPaths = sources.map((chip, i) => {
      const end = { x: center.x - coreSize / 2, y: center.y + (entryOff[i] ?? 0) };
      const midX = (chip.port.x + end.x) / 2;
      return [chip.port, { x: midX, y: chip.port.y }, { x: midX, y: end.y }, end, center];
    });
    const outPaths = destinations.map((chip, i) => {
      const start = { x: center.x + coreSize / 2, y: center.y + (entryOff[i] ?? 0) };
      const midX = (start.x + chip.port.x) / 2;
      return [center, start, { x: midX, y: start.y }, { x: midX, y: chip.port.y }, chip.port];
    });
    return {
      width: w,
      height,
      stacked: false,
      sources,
      destinations,
      core: { x: center.x - coreSize / 2, y: center.y - coreSize / 2, size: coreSize, center },
      inPaths,
      outPaths,
      caption: { x: center.x, y: center.y + coreSize / 2 + 12, align: "center" },
    };
  }
  const height = clamp(Math.round(w * 1.09), 440, 560);
  const chipH = 64;
  const coreSize = 84;
  const center = { x: w / 2, y: height / 2 };
  const mkChips = (count: number, side: "top" | "bottom"): ChipBox[] => {
    const chipW = (w - 2 - (count - 1) * 8) / count;
    return Array.from({ length: count }, (_, i) => {
      const x = 1 + i * (chipW + 8);
      const y = side === "top" ? 1 : height - 1 - chipH;
      return {
        x,
        y,
        w: chipW,
        h: chipH,
        port: { x: x + chipW / 2, y: side === "top" ? chipH + 1 : height - chipH - 1 },
      };
    });
  };
  const sources = mkChips(sourceCount, "top");
  const destinations = mkChips(destCount, "bottom");
  const entryOff = offsets(Math.max(sourceCount, destCount), 14);
  const inPaths = sources.map((chip, i) => {
    const end = { x: center.x + (entryOff[i] ?? 0), y: center.y - coreSize / 2 };
    const midY = (chip.port.y + end.y) / 2;
    return [chip.port, { x: chip.port.x, y: midY }, { x: end.x, y: midY }, end, center];
  });
  const outPaths = destinations.map((chip, i) => {
    const start = { x: center.x + (entryOff[i] ?? 0), y: center.y + coreSize / 2 };
    const midY = (start.y + chip.port.y) / 2;
    return [center, start, { x: start.x, y: midY }, { x: chip.port.x, y: midY }, chip.port];
  });
  return {
    width: w,
    height,
    stacked: true,
    sources,
    destinations,
    core: { x: center.x - coreSize / 2, y: center.y - coreSize / 2, size: coreSize, center },
    inPaths,
    outPaths,
    caption: { x: center.x + coreSize / 2 + 14, y: center.y - 17, align: "start" },
  };
}

export function pathD(pts: Point[], out: boolean): string {
  const [a, b, c, d, e] = pts as [Point, Point, Point, Point, Point];
  const f = (n: number) => n.toFixed(2);
  // In-paths end with a straight leg into the center; out-paths start with one.
  if (!out) {
    return `M${f(a.x)} ${f(a.y)} C${f(b.x)} ${f(b.y)} ${f(c.x)} ${f(c.y)} ${f(d.x)} ${f(d.y)} L${f(e.x)} ${f(e.y)}`;
  }
  return `M${f(a.x)} ${f(a.y)} L${f(b.x)} ${f(b.y)} C${f(c.x)} ${f(c.y)} ${f(d.x)} ${f(d.y)} ${f(e.x)} ${f(e.y)}`;
}

export interface SampledPath {
  points: Point[];
  lengths: number[];
  total: number;
  /** Fraction of the length where the straight core leg ends/starts. */
  coreFraction: number;
}

function cubic(p: Point[], t: number): Point {
  const [a, b, c, d] = p as [Point, Point, Point, Point];
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  };
}

/** Arc-length table for a path: cubic leg plus the straight core leg. */
export function samplePath(pts: Point[], out: boolean): SampledPath {
  const points: Point[] = [];
  if (out) {
    points.push(pts[0] as Point, pts[1] as Point);
    for (let i = 1; i <= 48; i++) points.push(cubic([pts[1] as Point, pts[2] as Point, pts[3] as Point, pts[4] as Point], i / 48));
  } else {
    for (let i = 0; i <= 48; i++) points.push(cubic(pts, i / 48));
    points.push(pts[4] as Point);
  }
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1] as Point;
    const b = points[i] as Point;
    lengths.push((lengths[i - 1] as number) + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const total = lengths[lengths.length - 1] as number;
  const coreLen = Math.hypot((pts[4] as Point).x - (pts[3] as Point).x, (pts[4] as Point).y - (pts[3] as Point).y);
  const coreFraction = out
    ? Math.hypot((pts[1] as Point).x - (pts[0] as Point).x, (pts[1] as Point).y - (pts[0] as Point).y) / total
    : 1 - coreLen / total;
  return { points, lengths, total, coreFraction };
}

export function pointAt(path: SampledPath, fraction: number): Point {
  const target = clamp(fraction, 0, 1) * path.total;
  let lo = 0;
  let hi = path.lengths.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((path.lengths[mid] as number) < target) lo = mid + 1;
    else hi = mid;
  }
  const i = Math.max(1, lo);
  const l0 = path.lengths[i - 1] as number;
  const l1 = path.lengths[i] as number;
  const t = l1 > l0 ? (target - l0) / (l1 - l0) : 0;
  const a = path.points[i - 1] as Point;
  const b = path.points[i] as Point;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
