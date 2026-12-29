import type { FailoverNodeId } from "./types";

export interface Pt { x: number; y: number }
export interface Route { from: Pt; ctrl: Pt; to: Pt; floorFrom: Pt; floorTo: Pt }
export interface Platform { cx: number; cy: number; rx: number; ry: number; th: number }

export interface Layout {
  w: number;
  h: number;
  users: Platform;
  balancer: Platform;
  block: Platform;
  primary: Platform;
  secondary: Platform;
  cubeRx: number;
  cubeRy: number;
  cubeH: number;
  routes: { inbound: Route; primary: Route; secondary: Route };
  labels: Record<FailoverNodeId, { x: number; y: number; above?: boolean }>;
  tags: Record<FailoverNodeId, { x: number; y: number }>;
}

const route = (from: Pt, ctrl: Pt, to: Pt, floorFrom: Pt, floorTo: Pt): Route =>
  ({ from, ctrl, to, floorFrom, floorTo });

export const LANDSCAPE: Layout = {
  w: 1000, h: 600,
  users: { cx: 150, cy: 300, rx: 62, ry: 31, th: 14 },
  balancer: { cx: 440, cy: 300, rx: 72, ry: 36, th: 16 },
  block: { cx: 440, cy: 288, rx: 43.2, ry: 21.6, th: 12 },
  primary: { cx: 790, cy: 206, rx: 118, ry: 59, th: 12 },
  secondary: { cx: 790, cy: 426, rx: 118, ry: 59, th: 12 },
  cubeRx: 15.93, cubeRy: 7.97, cubeH: 15.13,
  routes: {
    inbound: route({ x: 150, y: 300 }, { x: 295, y: 198 }, { x: 440, y: 288 },
      { x: 150, y: 320.2 }, { x: 440, y: 323.2 }),
    primary: route({ x: 440, y: 288 }, { x: 595, y: 155 }, { x: 790, y: 206 },
      { x: 440, y: 323.2 }, { x: 790, y: 229.8 }),
    secondary: route({ x: 440, y: 288 }, { x: 605, y: 293 }, { x: 790, y: 426 },
      { x: 440, y: 323.2 }, { x: 790, y: 449.8 }),
  },
  labels: {
    users: { x: 15, y: 59.5 },
    balancer: { x: 44, y: 60.667 },
    primary: { x: 79, y: 20.5, above: true },
    secondary: { x: 79, y: 84.833 },
  },
  tags: {
    users: { x: 24, y: 42 },
    balancer: { x: 44, y: 41.6 },
    primary: { x: 73.7, y: 51.7 },
    secondary: { x: 68.3, y: 55.6 },
  },
};

export const PORTRAIT: Layout = {
  w: 390, h: 750,
  users: { cx: 195, cy: 150, rx: 50, ry: 25, th: 12 },
  balancer: { cx: 195, cy: 330, rx: 60, ry: 30, th: 14 },
  block: { cx: 195, cy: 318, rx: 36, ry: 18, th: 10 },
  primary: { cx: 100, cy: 580, rx: 80, ry: 40, th: 10 },
  secondary: { cx: 290, cy: 580, rx: 80, ry: 40, th: 10 },
  cubeRx: 10.8, cubeRy: 5.4, cubeH: 10.26,
  routes: {
    inbound: route({ x: 195, y: 150 }, { x: 103, y: 234 }, { x: 195, y: 318 },
      { x: 195, y: 168 }, { x: 195, y: 348 }),
    primary: route({ x: 195, y: 318 }, { x: 17.5, y: 439 }, { x: 100, y: 580 },
      { x: 195, y: 348 }, { x: 100, y: 600 }),
    secondary: route({ x: 195, y: 318 }, { x: 372.5, y: 439 }, { x: 290, y: 580 },
      { x: 195, y: 348 }, { x: 290, y: 600 }),
  },
  labels: {
    users: { x: 50, y: 15.067, above: true },
    balancer: { x: 50, y: 51.467 },
    primary: { x: 25.641, y: 85.6 },
    secondary: { x: 74.359, y: 85.6 },
  },
  tags: {
    users: { x: 50, y: 29.2 },
    balancer: { x: 50, y: 37.7 },
    primary: { x: 46.6, y: 68.2 },
    secondary: { x: 53.1, y: 68.2 },
  },
};

/** Isometric slab faces for a platform or cube. */
export function slabPoints(p: Platform): { top: string; left: string; right: string; hit: string } {
  const { cx, cy, rx, ry, th } = p;
  const n = `${cx},${cy - ry}`, e = `${cx + rx},${cy}`, s = `${cx},${cy + ry}`, w = `${cx - rx},${cy}`;
  const e2 = `${cx + rx},${cy + th}`, s2 = `${cx},${cy + ry + th}`, w2 = `${cx - rx},${cy + th}`;
  return {
    top: `${n} ${e} ${s} ${w}`,
    left: `${w} ${s} ${s2} ${w2}`,
    right: `${s} ${e} ${e2} ${s2}`,
    hit: `${n} ${e} ${e2} ${s2} ${w2} ${w}`,
  };
}

/** Cube top centers, 3 columns x 2 rows in iso space, back row first. */
export function cubeCenters(layout: Layout, region: Platform): Pt[] {
  const ux = layout.cubeRx * 2.222, uy = layout.cubeRy * 2.222;
  const vx = layout.cubeRx * 3.111, vy = -layout.cubeRy * 3.111;
  const out: Pt[] = [];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const a = col - 1, b = row === 0 ? 0.5 : -0.5;
      out.push({
        x: region.cx + a * ux + b * vx - layout.cubeRx * 0.075,
        y: region.cy + a * uy + b * vy - layout.cubeRy * 1.82,
      });
    }
  }
  return out;
}

export function quadPoint(r: Route, u: number): Pt {
  const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
  return {
    x: a * r.from.x + b * r.ctrl.x + c * r.to.x,
    y: a * r.from.y + b * r.ctrl.y + c * r.to.y,
  };
}

export function floorPoint(r: Route, u: number): Pt {
  return {
    x: r.floorFrom.x + (r.floorTo.x - r.floorFrom.x) * u,
    y: r.floorFrom.y + (r.floorTo.y - r.floorFrom.y) * u,
  };
}

export const routePath = (r: Route): string =>
  `M${r.from.x} ${r.from.y} Q${r.ctrl.x} ${r.ctrl.y} ${r.to.x} ${r.to.y}`;

export const floorPath = (r: Route): string =>
  `M${r.floorFrom.x} ${r.floorFrom.y} L${r.floorTo.x} ${r.floorTo.y}`;
