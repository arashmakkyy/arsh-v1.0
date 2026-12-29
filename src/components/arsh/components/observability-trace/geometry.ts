import type { TraceService, TraceSpan } from "./types";

export interface SpanNode extends TraceSpan {
  depth: number;
  row: number;
  children: SpanNode[];
  self: number;
}

export interface ServiceNode {
  id: string;
  label: string;
  detail: string;
  col: number;
  row: number;
  x: number;
  y: number;
  spans: SpanNode[];
  error: boolean;
}

export interface Edge {
  from: string;
  to: string;
  span: SpanNode;
  d: string;
  points: { x: number; y: number }[];
  length: number;
}

export interface Layout {
  width: number;
  bodyH: number;
  mobile: boolean;
  map: boolean;
  plotX: number;
  plotW: number;
  scale: number;
  total: number;
  dividerX: number;
  mapTop: number;
  rowY: (row: number) => number;
  barY: (row: number) => number;
  ticks: number[];
  tickUnit: boolean;
}

export function buildTree(spans: TraceSpan[]): SpanNode[] {
  const byId = new Map<string, SpanNode>();
  for (const s of spans) byId.set(s.id, { ...s, depth: 0, row: 0, children: [], self: s.duration });
  const roots: SpanNode[] = [];
  for (const node of byId.values()) {
    const parent = node.parent ? byId.get(node.parent) : undefined;
    if (parent && parent !== node) parent.children.push(node);
    else roots.push(node);
  }
  const ordered: SpanNode[] = [];
  const walk = (node: SpanNode, depth: number) => {
    node.depth = depth;
    node.row = ordered.length;
    node.children.sort((a, b) => a.start - b.start);
    node.self = Math.max(0, node.duration - node.children.reduce((sum, c) => sum + c.duration, 0));
    ordered.push(node);
    for (const child of node.children) walk(child, depth + 1);
  };
  roots.sort((a, b) => a.start - b.start).forEach((r) => walk(r, 0));
  return ordered;
}

export function pickSlow(spans: SpanNode[]): SpanNode | undefined {
  return spans.find((s) => s.slow) ?? [...spans].sort((a, b) => b.self - a.self)[0];
}

function tickStep(total: number): number {
  const steps = [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000];
  return steps.find((s) => total / s <= 4.2) ?? 10000;
}

export function computeLayout(width: number, spans: SpanNode[], hideMap: boolean): Layout {
  const total = Math.max(1, ...spans.map((s) => s.start + s.duration));
  const mobile = width < 640;
  const map = !hideMap;
  const step = tickStep(total);
  const ticks: number[] = [];
  for (let t = 0; t <= total; t += step) ticks.push(t);
  if (mobile) {
    const plotX = 16;
    const plotW = Math.max(80, width - 32);
    const rowsH = 44 * spans.length;
    const mapH = map ? 240 : 0;
    return {
      width, mobile, map, total, ticks, tickUnit: false,
      bodyH: 28 + rowsH + mapH + 14,
      plotX, plotW, scale: plotW / total,
      dividerX: width, mapTop: 28 + rowsH + 14,
      rowY: (r) => 38 + 44 * r,
      barY: (r) => 60 + 44 * r,
    };
  }
  const dividerX = map ? width - 307.5 : width;
  const plotX = 208;
  const plotW = Math.max(80, dividerX - plotX - 80.5);
  return {
    width, mobile, map, total, ticks, tickUnit: true,
    bodyH: 50 + 30 * spans.length,
    plotX, plotW, scale: plotW / total,
    dividerX, mapTop: 0,
    rowY: (r) => 34 + 30 * r,
    barY: (r) => 44 + 30 * r,
  };
}

/** Service columns follow span depth; rows spread leaves then average up. */
export function layoutServices(
  spans: SpanNode[],
  services: TraceService[],
  layout: Layout,
): { nodes: ServiceNode[]; edges: Edge[] } {
  const defs = new Map(services.map((s) => [s.id, s]));
  const order: string[] = [];
  for (const s of spans) if (!order.includes(s.service)) order.push(s.service);
  const colOf = new Map<string, number>();
  for (const s of spans) {
    const prev = colOf.get(s.service);
    if (prev === undefined || s.depth < prev) colOf.set(s.service, s.depth);
  }
  const childrenOf = new Map<string, string[]>();
  for (const s of spans) {
    if (!s.parent) continue;
    const parent = spans.find((p) => p.id === s.parent);
    if (!parent || parent.service === s.service) continue;
    const list = childrenOf.get(parent.service) ?? [];
    if (!list.includes(s.service)) list.push(s.service);
    childrenOf.set(parent.service, list);
  }
  const rowOf = new Map<string, number>();
  let leaf = 0;
  const assign = (id: string, seen: Set<string>): number => {
    const cached = rowOf.get(id);
    if (cached !== undefined) return cached;
    if (seen.has(id)) return leaf;
    seen.add(id);
    const kids = (childrenOf.get(id) ?? []).filter((k) => (colOf.get(k) ?? 0) > (colOf.get(id) ?? 0));
    const row = kids.length ? kids.reduce((sum, k) => sum + assign(k, seen), 0) / kids.length : leaf++;
    rowOf.set(id, row);
    return row;
  };
  for (const id of order) assign(id, new Set());
  const maxRow = Math.max(0, ...rowOf.values());
  const maxCol = Math.max(0, ...colOf.values());
  const { mobile, width, dividerX, mapTop } = layout;
  const colPitch = mobile ? Math.min(86, (width - 56) / Math.max(1, maxCol)) : 77;
  const rowPitch = mobile ? 52 : 56;
  const originX = mobile ? 42 : dividerX + 37.5;
  const originY = mobile ? mapTop + 34 : 38 + ((3 - maxRow) * rowPitch) / 2;
  const nodes: ServiceNode[] = order.map((id) => {
    const def = defs.get(id);
    const own = spans.filter((s) => s.service === id);
    const label = def?.label ?? id;
    const detail =
      def?.detail ??
      `${label}, ${own.length} span${own.length === 1 ? "" : "s"}, ${own.reduce((a, s) => a + s.duration, 0)} ms`;
    return {
      id, label, detail,
      col: colOf.get(id) ?? 0,
      row: rowOf.get(id) ?? 0,
      x: originX + (colOf.get(id) ?? 0) * colPitch,
      y: originY + (rowOf.get(id) ?? 0) * rowPitch,
      spans: own,
      error: own.some((s) => s.error),
    };
  });
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const edges: Edge[] = [];
  const seenEdge = new Set<string>();
  for (const s of spans) {
    if (!s.parent) continue;
    const parent = spans.find((p) => p.id === s.parent);
    if (!parent || parent.service === s.service) continue;
    const key = `${parent.service}->${s.service}`;
    if (seenEdge.has(key)) continue;
    seenEdge.add(key);
    const a = nodeById.get(parent.service)!;
    const b = nodeById.get(s.service)!;
    const x1 = a.x + 16, y1 = a.y, x2 = b.x - 18, y2 = b.y;
    const bend = Math.max(14, (x2 - x1) * 0.6);
    const pts: { x: number; y: number }[] = [];
    let length = 0;
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, u = 1 - t;
      const p = {
        x: u ** 3 * x1 + 3 * u * u * t * (x1 + bend) + 3 * u * t * t * (x2 - bend) + t ** 3 * x2,
        y: u ** 3 * y1 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * y2,
      };
      if (pts.length) length += Math.hypot(p.x - pts[pts.length - 1]!.x, p.y - pts[pts.length - 1]!.y);
      pts.push(p);
    }
    edges.push({
      from: a.id, to: b.id, span: s, points: pts, length,
      d: `M${x1.toFixed(1)} ${y1.toFixed(1)} C${(x1 + bend).toFixed(1)} ${y1.toFixed(1)} ${(x2 - bend).toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    });
  }
  return { nodes, edges };
}

export const CYCLE = 9.5;
export const SWEEP = 4.6;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const easeOut = (v: number) => 1 - (1 - clamp01(v)) ** 3;
export const ramp = (t: number, from: number, dur: number) => easeOut((t - from) / dur);

/** Trace milliseconds shown at cycle time t (seconds). */
export function traceTime(t: number, total: number): number {
  if (t >= SWEEP) return total;
  const u = clamp01(t / SWEEP);
  return total * (u - (0.35 / (2 * Math.PI)) * Math.sin(2 * Math.PI * u));
}
