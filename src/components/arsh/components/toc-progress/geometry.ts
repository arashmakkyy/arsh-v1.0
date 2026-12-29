export interface Point {
  x: number;
  y: number;
}

export interface LineGeometry {
  /** Polyline points the track, fill and marker are all drawn from. */
  points: Point[];
  /** Cumulative length at each point. */
  lengths: number[];
  /** Cumulative length where each heading's stretch of line begins. */
  headingLengths: number[];
  total: number;
  path: string;
  width: number;
  height: number;
}

const LANE_STEP = 12;
const BEND_HALF = 7;
const BEND_STEPS = 14;

/** Lane centre for a heading level, mirrored when `rtl`. */
export function laneX(level: number, width: number, rtl: boolean): number {
  const x = 5 + (Math.min(3, Math.max(1, level)) - 1) * LANE_STEP;
  return rtl ? width - x : x;
}

/** Label indent in px for a heading level. */
export function labelIndent(level: number): number {
  return 22 + (Math.min(3, Math.max(1, level)) - 1) * LANE_STEP;
}

/**
 * Build the bending line through the row centres. Between rows in different
 * lanes the line leaves the lane, S-bends across the middle of the gap and
 * settles into the next lane, so each heading's stretch includes its bend.
 */
export function buildLine(
  centers: number[],
  levels: number[],
  bodyHeight: number,
  rtl: boolean,
): LineGeometry {
  const maxLevel = Math.max(1, ...levels);
  const width = 5 + (maxLevel - 1) * LANE_STEP + 11;
  const points: Point[] = [];
  const headingLengths: number[] = [];
  let length = 0;
  const push = (x: number, y: number) => {
    const prev = points[points.length - 1];
    if (prev) {
      if (Math.abs(prev.x - x) < 0.01 && Math.abs(prev.y - y) < 0.01) return;
      length += Math.hypot(x - prev.x, y - prev.y);
    }
    points.push({ x, y });
  };

  centers.forEach((center, i) => {
    const x = laneX(levels[i] ?? 1, width, rtl);
    if (i === 0) {
      push(x, center);
    } else {
      const prevCenter = centers[i - 1] ?? center;
      const prevX = laneX(levels[i - 1] ?? 1, width, rtl);
      if (prevX === x) {
        push(x, center);
      } else {
        const mid = (prevCenter + center) / 2;
        const half = Math.min(BEND_HALF, Math.max(2, (center - prevCenter) / 2 - 1));
        push(prevX, mid - half);
        for (let s = 1; s < BEND_STEPS; s += 1) {
          const t = s / BEND_STEPS;
          const eased = t * t * (3 - 2 * t);
          push(prevX + (x - prevX) * eased, mid - half + 2 * half * t);
        }
        push(x, mid + half);
        push(x, center);
      }
    }
    headingLengths.push(length);
  });

  if (centers.length > 0) {
    const last = centers.length - 1;
    push(laneX(levels[last] ?? 1, width, rtl), Math.max(centers[last] ?? 0, bodyHeight - 4));
  }

  const lengths: number[] = [];
  let acc = 0;
  points.forEach((p, i) => {
    if (i > 0) {
      const prev = points[i - 1] as Point;
      acc += Math.hypot(p.x - prev.x, p.y - prev.y);
    }
    lengths.push(acc);
  });

  return {
    points,
    lengths,
    headingLengths,
    total: acc,
    path: points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(""),
    width,
    height: bodyHeight,
  };
}

/** Fill length for a reading position of `index + fraction through section`. */
export function lengthAtPosition(geo: LineGeometry, position: number): number {
  const n = geo.headingLengths.length;
  if (n === 0) return 0;
  const clamped = Math.min(Math.max(position, 0), n - 1 + 1);
  const index = Math.min(Math.floor(clamped), n - 1);
  const fraction = Math.min(1, Math.max(0, clamped - index));
  const start = geo.headingLengths[index] ?? 0;
  const end = index + 1 < n ? (geo.headingLengths[index + 1] ?? geo.total) : geo.total;
  return start + (end - start) * fraction;
}

/** Point at a given length along the polyline (the marker rides the tip). */
export function pointAtLength(geo: LineGeometry, target: number): Point {
  const { points, lengths } = geo;
  if (points.length === 0) return { x: 0, y: 0 };
  const clamped = Math.min(Math.max(target, 0), geo.total);
  let i = 1;
  while (i < lengths.length - 1 && (lengths[i] ?? 0) < clamped) i += 1;
  const prev = points[i - 1] as Point;
  const next = points[i] ?? prev;
  const segStart = lengths[i - 1] ?? 0;
  const segLen = (lengths[i] ?? segStart) - segStart;
  const t = segLen > 0 ? (clamped - segStart) / segLen : 0;
  return { x: prev.x + (next.x - prev.x) * t, y: prev.y + (next.y - prev.y) * t };
}
