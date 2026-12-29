import type { DnsNodeId } from "./types";

export interface Pt { x: number; y: number }
export interface Slab { cx: number; cy: number; hw: number; hh: number; depth: number }
export interface Route { id: string; from: Pt; ctrl: Pt; to: Pt; floorFrom: Pt; floorTo: Pt }
export interface Layout {
  w: number; h: number; portrait: boolean;
  slabs: Record<DnsNodeId, Slab>;
  routes: Record<"ask" | "root" | "tld" | "auth", Route>;
  /** label anchor (percent of stage) + vertical placement */
  labels: Record<DnsNodeId, { x: number; y: number; above?: boolean }>;
  record: { x: number; y: number };
}

const route = (id: string, from: Pt, ctrl: Pt, to: Pt, dy = 26): Route => ({
  id, from, ctrl, to,
  floorFrom: { x: from.x, y: from.y + dy },
  floorTo: { x: to.x, y: to.y + dy + 8 },
});

export const LANDSCAPE: Layout = {
  w: 1000, h: 612, portrait: false,
  slabs: {
    browser: { cx: 160, cy: 290, hw: 74, hh: 37, depth: 14 },
    resolver: { cx: 480, cy: 290, hw: 84, hh: 42, depth: 20 },
    root: { cx: 850, cy: 80, hw: 58, hh: 29, depth: 26 },
    tld: { cx: 850, cy: 272, hw: 58, hh: 29, depth: 26 },
    authoritative: { cx: 850, cy: 464, hw: 58, hh: 29, depth: 26 },
  },
  routes: {
    ask: route("ask", { x: 160, y: 290 }, { x: 320, y: 166 }, { x: 480, y: 278 }, 21),
    root: route("root", { x: 480, y: 278 }, { x: 625, y: 87 }, { x: 850, y: 80 }, 40),
    tld: route("tld", { x: 480, y: 278 }, { x: 665, y: 171 }, { x: 850, y: 272 }, 40),
    auth: route("auth", { x: 480, y: 278 }, { x: 689, y: 311 }, { x: 850, y: 464 }, 40),
  },
  labels: {
    browser: { x: 16, y: 59.5 },
    resolver: { x: 48, y: 59.5 },
    root: { x: 85, y: 23.5 },
    tld: { x: 85, y: 55 },
    authoritative: { x: 85, y: 86.5 },
  },
  record: { x: 48, y: 80.5 },
};

export const PORTRAIT: Layout = {
  w: 640, h: 1040, portrait: true,
  slabs: {
    browser: { cx: 205, cy: 215, hw: 105, hh: 52, depth: 20 },
    resolver: { cx: 205, cy: 745, hw: 118, hh: 59, depth: 28 },
    root: { cx: 475, cy: 215, hw: 82, hh: 41, depth: 36 },
    tld: { cx: 475, cy: 490, hw: 82, hh: 41, depth: 36 },
    authoritative: { cx: 475, cy: 765, hw: 82, hh: 41, depth: 36 },
  },
  routes: {
    ask: route("ask", { x: 205, y: 215 }, { x: 95, y: 480 }, { x: 205, y: 728 }, 30),
    root: route("root", { x: 205, y: 728 }, { x: 300, y: 380 }, { x: 475, y: 215 }, 55),
    tld: route("tld", { x: 205, y: 728 }, { x: 350, y: 560 }, { x: 475, y: 490 }, 55),
    auth: route("auth", { x: 205, y: 728 }, { x: 360, y: 700 }, { x: 475, y: 765 }, 55),
  },
  labels: {
    browser: { x: 32, y: 12.5, above: true },
    resolver: { x: 32, y: 80.5 },
    root: { x: 74, y: 29.5 },
    tld: { x: 74, y: 56 },
    authoritative: { x: 74, y: 82.5 },
  },
  record: { x: 32, y: 91.5 },
};

export function slabPoints(s: Slab) {
  const top = `${s.cx},${s.cy - s.hh} ${s.cx + s.hw},${s.cy} ${s.cx},${s.cy + s.hh} ${s.cx - s.hw},${s.cy}`;
  const left = `${s.cx - s.hw},${s.cy} ${s.cx},${s.cy + s.hh} ${s.cx},${s.cy + s.hh + s.depth} ${s.cx - s.hw},${s.cy + s.depth}`;
  const right = `${s.cx},${s.cy + s.hh} ${s.cx + s.hw},${s.cy} ${s.cx + s.hw},${s.cy + s.depth} ${s.cx},${s.cy + s.hh + s.depth}`;
  const outline = `${s.cx},${s.cy - s.hh} ${s.cx + s.hw},${s.cy} ${s.cx + s.hw},${s.cy + s.depth} ${s.cx},${s.cy + s.hh + s.depth} ${s.cx - s.hw},${s.cy + s.depth} ${s.cx - s.hw},${s.cy}`;
  return { top, left, right, outline };
}

export function routePath(r: Route, flip = false): string {
  const f = (p: Pt) => (flip ? { x: -p.x, y: p.y } : p);
  const a = f(r.from), c = f(r.ctrl), b = f(r.to);
  return `M${a.x} ${a.y} Q${c.x} ${c.y} ${b.x} ${b.y}`;
}

const SAMPLES = 64;
const tables = new WeakMap<Route, { pts: Pt[]; cum: number[]; len: number }>();

function table(r: Route) {
  const cached = tables.get(r);
  if (cached) return cached;
  const pts: Pt[] = [], cum: number[] = [0];
  for (let i = 0; i <= SAMPLES; i++) {
    const u = i / SAMPLES, v = 1 - u;
    pts.push({
      x: v * v * r.from.x + 2 * v * u * r.ctrl.x + u * u * r.to.x,
      y: v * v * r.from.y + 2 * v * u * r.ctrl.y + u * u * r.to.y,
    });
    if (i > 0) {
      const a = pts[i - 1]!, b = pts[i]!;
      cum.push((cum[i - 1] ?? 0) + Math.hypot(b.x - a.x, b.y - a.y));
    }
  }
  const t = { pts, cum, len: cum[SAMPLES] ?? 0 };
  tables.set(r, t);
  return t;
}

/** Point at arc-length fraction u (0..1) along the quadratic route. */
export function routePoint(r: Route, u: number): Pt {
  const t = table(r);
  const target = Math.min(1, Math.max(0, u)) * t.len;
  let i = 1;
  while (i < SAMPLES && (t.cum[i] ?? 0) < target) i++;
  const span = (t.cum[i] ?? 0) - (t.cum[i - 1] ?? 0) || 1;
  const f = (target - (t.cum[i - 1] ?? 0)) / span;
  const a = t.pts[i - 1]!, b = t.pts[i]!;
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}

export function routeLength(r: Route): number {
  return table(r).len;
}
