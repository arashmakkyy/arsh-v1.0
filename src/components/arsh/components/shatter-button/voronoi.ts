export interface Point {
  x: number;
  y: number;
}

export interface ShardCell {
  /** Clip polygon in percent coordinates of the measured box. */
  polygon: string;
  /** Cell centroid in px, used as the tumble origin. */
  cx: number;
  cy: number;
  /** 0 at the impact point, 1 at the farthest shard. */
  distance: number;
  /** Deterministic per-shard flight parameters. */
  vx: number;
  vy: number;
  spin: number;
  tiltX: number;
  tiltY: number;
  phase: number;
}

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Clip a polygon to the half-plane of points closer to `a` than to `b`. */
function clipCloser(poly: Point[], a: Point, b: Point): Point[] {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const inside = (p: Point) => (p.x - mx) * dx + (p.y - my) * dy <= 0;
  const out: Point[] = [];
  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i] as Point;
    const prev = poly[(i + poly.length - 1) % poly.length] as Point;
    const curIn = inside(cur);
    const prevIn = inside(prev);
    if (curIn !== prevIn) {
      const t =
        ((mx - prev.x) * dx + (my - prev.y) * dy) /
        ((cur.x - prev.x) * dx + (cur.y - prev.y) * dy || 1);
      out.push({ x: prev.x + (cur.x - prev.x) * t, y: prev.y + (cur.y - prev.y) * t });
    }
    if (curIn) out.push(cur);
  }
  return out;
}

/**
 * Voronoi shards for a `width`×`height` box breaking from `impact`.
 * Seeds cluster near the impact (gaussian-ish falloff), so shards are
 * small there and large at the edges.
 */
export function createShards(
  width: number,
  height: number,
  impact: Point,
  pieces: number,
): ShardCell[] {
  const rand = mulberry(Math.round(impact.x * 131 + impact.y * 17 + pieces * 7));
  const count = Math.max(4, Math.min(40, Math.round(pieces)));
  const seeds: Point[] = [{ ...impact }];
  for (let i = 1; i < count; i++) {
    // Radius biased toward the impact; angle uniform.
    const r = Math.pow(rand(), 1.6);
    const angle = rand() * Math.PI * 2;
    seeds.push({
      x: Math.min(width, Math.max(0, impact.x + Math.cos(angle) * r * width * 0.85)),
      y: Math.min(height, Math.max(0, impact.y + Math.sin(angle) * r * height * 2.4)),
    });
  }
  const rect: Point[] = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ];
  const maxDist = Math.hypot(width, height) || 1;
  const cells: ShardCell[] = [];
  seeds.forEach((seed, i) => {
    let poly = rect;
    seeds.forEach((other, j) => {
      if (i !== j && poly.length) poly = clipCloser(poly, seed, other);
    });
    if (poly.length < 3) return;
    const cx = poly.reduce((s, p) => s + p.x, 0) / poly.length;
    const cy = poly.reduce((s, p) => s + p.y, 0) / poly.length;
    const distance = Math.min(1, Math.hypot(cx - impact.x, cy - impact.y) / maxDist);
    const away = Math.atan2(cy - impact.y, cx - impact.x);
    const speed = 26 + (1 - distance) * 90 + rand() * 30;
    cells.push({
      polygon: `polygon(${poly
        .map((p) => `${((p.x / width) * 100).toFixed(2)}% ${((p.y / height) * 100).toFixed(2)}%`)
        .join(", ")})`,
      cx,
      cy,
      distance,
      vx: Math.cos(away) * speed * 0.55,
      vy: Math.sin(away) * speed * 0.3 - 14 - rand() * 22,
      spin: (rand() - 0.5) * 130,
      tiltX: (rand() - 0.5) * 150,
      tiltY: (rand() - 0.5) * 150,
      phase: rand() * Math.PI * 2,
    });
  });
  return cells;
}

/** Crack spokes radiating from the impact, as SVG polyline point strings. */
export function createCracks(width: number, height: number, impact: Point): string[] {
  const rand = mulberry(Math.round(impact.x * 31 + impact.y * 57));
  const lines: string[] = [];
  const spokes = 16;
  for (let i = 0; i < spokes; i++) {
    const angle = (i / spokes) * Math.PI * 2 + rand() * 0.4;
    const reach = Math.hypot(width, height) * (0.22 + rand() * 0.38);
    const mid = reach * (0.45 + rand() * 0.2);
    const bend = angle + (rand() - 0.5) * 0.35;
    const p1 = `${impact.x + Math.cos(angle) * mid},${impact.y + Math.sin(angle) * mid}`;
    const p2 = `${impact.x + Math.cos(bend) * reach},${impact.y + Math.sin(bend) * reach}`;
    lines.push(`${impact.x},${impact.y} ${p1} ${p2}`);
  }
  return lines;
}
