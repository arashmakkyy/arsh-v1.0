import type { VectorDocument, VectorTopic } from "./types";

export const TOTAL = 18;
export const STAGES = [0, 5.2, 7.8, 11.2, TOTAL] as const;
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const ease = (v: number) => { const t = clamp01(v); return 1 - Math.pow(1 - t, 3); };
export const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));

export interface Pt { x: number; y: number; doc: VectorDocument; i: number }
export interface Layout {
  pts: Pt[]; centers: { x: number; y: number }[]; query: { x: number; y: number };
  edges: [number, number][]; path: number[]; matches: { i: number; score: number }[];
  rx: number; ry: number; cx: number; cy: number;
}

// Topic centers in plane coordinates (u, v); screen = iso projection.
const CENTERS = [
  { u: -0.28, v: 0.49 }, { u: 0.51, v: -0.29 }, { u: -0.53, v: -0.45 },
  { u: 0.45, v: 0.45 },
];
export const project = (cx: number, cy: number, rx: number, ry: number, u: number, v: number) => ({
  x: cx + ((u - v) / 2) * rx, y: cy + ((u + v) / 2) * ry,
});

export function buildLayout(
  docs: VectorDocument[], topics: VectorTopic[], k: number,
  queryAt: { x: number; y: number } | undefined, w: number,
): Layout {
  const rx = Math.min(280, w / 2 - 20);
  // Narrow (mobile) reference plane is taller: ry/rx ≈ 0.62 vs 0.5 wide.
  const ry = w < 520 ? rx * 0.72 : rx / 2, cx = w / 2, cy = (w < 520 ? 14 : 40) + ry;
  const centers = topics.map((_, i) => {
    const c = CENTERS[i % CENTERS.length]!;
    return project(cx, cy, rx, ry, c.u, c.v);
  });
  const perTopic = new Map<number, number>();
  const pts: Pt[] = docs.map((doc, i) => {
    const n = perTopic.get(doc.topic) ?? 0; perTopic.set(doc.topic, n + 1);
    if (doc.x != null && doc.y != null) {
      const p = project(cx, cy, rx, ry, doc.x, doc.y);
      return { ...p, doc, i };
    }
    const c = CENTERS[doc.topic % CENTERS.length]!;
    const ang = n * 2.39996 + doc.topic * 0.9;
    const rad = n === 0 ? 0.10 : 0.20 + 0.085 * Math.sqrt(n);
    const p = project(cx, cy, rx, ry, c.u + Math.cos(ang) * rad, c.v + Math.sin(ang) * rad);
    return { ...p, doc, i };
  });
  const query = queryAt
    ? project(cx, cy, rx, ry, queryAt.x, queryAt.y)
    : project(cx, cy, rx, ry, 0.47, -0.30);
  const dist = (a: Pt, b: { x: number; y: number }) => Math.hypot(a.x - b.x, (a.y - b.y) * (rx / ry));
  const edgeSet = new Set<string>(); const edges: [number, number][] = [];
  pts.forEach((p) => {
    [...pts].filter((q) => q.i !== p.i)
      .sort((a, b) => dist(p, a) - dist(p, b)).slice(0, 2)
      .forEach((q) => {
        const key = [Math.min(p.i, q.i), Math.max(p.i, q.i)].join("-");
        if (!edgeSet.has(key)) { edgeSet.add(key); edges.push([p.i, q.i]); }
      });
  });
  // Bridge links between neighbouring clusters.
  for (let ti = 0; ti < topics.length; ti++) {
    const a = pts.filter((p) => p.doc.topic === ti);
    const b = pts.filter((p) => p.doc.topic === (ti + 1) % topics.length);
    let best: [Pt, Pt] | null = null;
    a.forEach((p) => b.forEach((q) => {
      if (!best || dist(p, q) < dist(best[0], best[1])) best = [p, q];
    }));
    if (best) {
      const [p, q] = best as [Pt, Pt];
      const key = [Math.min(p.i, q.i), Math.max(p.i, q.i)].join("-");
      if (!edgeSet.has(key)) { edgeSet.add(key); edges.push([p.i, q.i]); }
    }
  }
  // Top up to ~1.5 links per document with the next-shortest pairs.
  const target = Math.round(pts.length * 1.5);
  if (edges.length < target) {
    const pairs: [number, number, number][] = [];
    pts.forEach((p) => pts.forEach((q) => {
      if (q.i > p.i && !edgeSet.has(`${p.i}-${q.i}`)) pairs.push([dist(p, q), p.i, q.i]);
    }));
    pairs.sort((a, b) => a[0] - b[0]);
    for (const [, a, b] of pairs) {
      if (edges.length >= target) break;
      edgeSet.add(`${a}-${b}`); edges.push([a, b]);
    }
  }
  // Search path: farthest point -> greedy nearest-to-query hops -> query.
  const far = [...pts].sort((a, b) => dist(b, query) - dist(a, query))[0]!;
  const path = [far.i]; let cur = far;
  for (let hop = 0; hop < 3; hop++) {
    const next = edges.filter(([a, b]) => a === cur.i || b === cur.i)
      .map(([a, b]) => pts[a === cur.i ? b : a]!)
      .filter((p) => !path.includes(p.i))
      .sort((a, b) => dist(a, query) - dist(b, query))[0];
    if (!next || dist(next, query) >= dist(cur, query)) break;
    path.push(next.i); cur = next;
    if (dist(cur, query) < rx * 0.24) break;
  }
  const matches = [...pts].sort((a, b) => dist(a, query) - dist(b, query))
    .slice(0, Math.min(5, Math.max(1, k)))
    .map((p) => ({ i: p.i, score: Math.min(0.97, Math.max(0.5, 0.945 - dist(p, query) / (rx * 1.9))) }));
  return { pts, centers, query, edges, path, matches, rx, ry, cx, cy };
}

export function bars(seed: number, n = 16): number[] {
  let s = seed * 2654435761 % 4294967296;
  return Array.from({ length: n }, () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return (s / 4294967296) * 2 - 1;
  });
}
export const TOPIC_COLORS = [
  "oklch(from var(--tone-orchid) max(l, 0.45) 0.19 h)",
  "oklch(from var(--tone-amber) max(l, 0.68) 0.18 calc(h + 15))",
  "oklch(from var(--tone-teal) max(l, 0.54) 0.21 calc(h + 9))",
  "oklch(from var(--tone-sky) max(l, 0.55) 0.18 h)",
];
