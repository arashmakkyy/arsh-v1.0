import type { SunburstNode } from "./types";

export interface FlatNode {
  node: SunburstNode;
  parent: FlatNode | null;
  children: FlatNode[];
  value: number;
  depth: number;
  topIndex: number;
  path: FlatNode[];
}

export interface ArcState {
  start: number;
  end: number;
  inner: number;
  outer: number;
  opacity: number;
}

export function flatten(root: SunburstNode): { root: FlatNode; nodes: FlatNode[]; byId: Map<string, FlatNode> } {
  const nodes: FlatNode[] = [];
  const byId = new Map<string, FlatNode>();
  const walk = (
    node: SunburstNode,
    parent: FlatNode | null,
    depth: number,
    topIndex: number,
    path: FlatNode[],
  ): FlatNode => {
    const flat: FlatNode = { node, parent, children: [], value: 0, depth, topIndex, path: [] };
    flat.path = [...path, flat];
    nodes.push(flat);
    byId.set(node.id, flat);
    flat.children = (node.children ?? []).map((child, index) =>
      walk(child, flat, depth + 1, depth === 0 ? index : topIndex, flat.path),
    );
    flat.value = flat.children.length
      ? flat.children.reduce((sum, child) => sum + child.value, 0)
      : Math.max(0, node.value ?? 0);
    return flat;
  };
  const flatRoot = walk(root, null, 0, -1, []);
  return { root: flatRoot, nodes, byId };
}

const FULL = Math.PI * 2;

export function targetLayout(
  root: FlatNode,
  nodes: FlatNode[],
  focus: FlatNode,
  depth: number,
  radius: number,
): Map<string, ArcState> {
  const center = radius / 3;
  let maxLevel = 0;
  const measure = (node: FlatNode, level: number) => {
    if (level > depth) return;
    maxLevel = Math.max(maxLevel, level);
    node.children.forEach((child) => measure(child, level + 1));
  };
  focus.children.forEach((child) => measure(child, 1));
  const ring = maxLevel ? (radius - center) / maxLevel : 0;
  const radii = (level: number) => ({
    inner: center + Math.max(0, level - 1) * ring,
    outer: center + Math.max(0, level) * ring,
  });
  const map = new Map<string, ArcState>();
  // Root partition gives every node a home span to swing from/to.
  const home = new Map<string, { start: number; end: number }>();
  const partition = (node: FlatNode, start: number, end: number) => {
    home.set(node.node.id, { start, end });
    let cursor = start;
    for (const child of node.children) {
      const span = node.value > 0 ? ((end - start) * child.value) / node.value : 0;
      partition(child, cursor, cursor + span);
      cursor += span;
    }
  };
  partition(root, 0, FULL);
  const focusHome = home.get(focus.node.id) ?? { start: 0, end: FULL };
  for (const node of nodes) {
    const span = home.get(node.node.id) ?? { start: 0, end: 0 };
    map.set(node.node.id, {
      ...span,
      ...radii(Math.min(Math.max(node.depth, 1), Math.max(maxLevel, 1))),
      opacity: 0,
    });
  }
  // Ancestors (and the centre itself) expand to the full circle.
  for (const ancestor of focus.path) {
    map.set(ancestor.node.id, { start: 0, end: FULL, inner: 0, outer: center, opacity: 0 });
  }
  const assign = (node: FlatNode, start: number, end: number, level: number) => {
    map.set(node.node.id, {
      start,
      end,
      ...radii(Math.min(level, Math.max(maxLevel, 1))),
      opacity: level <= depth && end > start ? 1 : 0,
    });
    let cursor = start;
    for (const child of node.children) {
      const span = node.value > 0 ? ((end - start) * child.value) / node.value : 0;
      assign(child, cursor, cursor + span, level + 1);
      cursor += span;
    }
  };
  let cursor = 0;
  for (const child of focus.children) {
    const span = focus.value > 0 ? (FULL * child.value) / focus.value : 0;
    assign(child, cursor, cursor + span, 1);
    cursor += span;
  }
  // Branches outside the focus collapse into the focus span and fade.
  if (focus !== root) {
    for (const node of nodes) {
      if (focus.path.includes(node) || node.path.includes(focus)) continue;
      const current = map.get(node.node.id)!;
      map.set(node.node.id, { ...current, start: focusHome.start, end: focusHome.end, opacity: 0 });
    }
  }
  return map;
}

export function interpolate(
  from: Map<string, ArcState>,
  to: Map<string, ArcState>,
  t: number,
): Map<string, ArcState> {
  const out = new Map<string, ArcState>();
  for (const [id, target] of to) {
    const start = from.get(id) ?? { ...target, opacity: 0 };
    // Shift the target span by whole turns so arcs swing the short way.
    const midFrom = (start.start + start.end) / 2;
    const midTo = (target.start + target.end) / 2;
    const shift = Math.round((midFrom - midTo) / FULL) * FULL;
    const mix = (a: number, b: number) => a + (b - a) * t;
    out.set(id, {
      start: mix(start.start, target.start + shift),
      end: mix(start.end, target.end + shift),
      inner: mix(start.inner, target.inner),
      outer: mix(start.outer, target.outer),
      opacity: mix(start.opacity, target.opacity),
    });
  }
  return out;
}

export function polar(cx: number, cy: number, r: number, angle: number) {
  return [cx + r * Math.sin(angle), cy - r * Math.cos(angle)] as const;
}

export function arcPath(cx: number, cy: number, arc: ArcState): string {
  const span = Math.min(arc.end - arc.start, FULL - 0.0001);
  if (span <= 0 || arc.outer <= arc.inner) return "";
  const end = arc.start + span;
  const large = span > Math.PI ? 1 : 0;
  const [x1, y1] = polar(cx, cy, arc.outer, arc.start);
  const [x2, y2] = polar(cx, cy, arc.outer, end);
  const [x3, y3] = polar(cx, cy, arc.inner, end);
  const [x4, y4] = polar(cx, cy, arc.inner, arc.start);
  return [
    `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
    `A ${arc.outer.toFixed(2)} ${arc.outer.toFixed(2)} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
    `A ${arc.inner.toFixed(2)} ${arc.inner.toFixed(2)} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
    "Z",
  ].join(" ");
}

/** Curved label path at the ring's mid radius, directed to stay readable. */
export function labelPath(cx: number, cy: number, arc: ArcState): string {
  const r = (arc.inner + arc.outer) / 2;
  const mid = (arc.start + arc.end) / 2;
  const normalized = ((mid % FULL) + FULL) % FULL;
  const reversed = normalized > Math.PI / 2 && normalized < (Math.PI * 3) / 2;
  const from = reversed ? arc.end : arc.start;
  const to = reversed ? arc.start : arc.end;
  const [x1, y1] = polar(cx, cy, r, from);
  const [x2, y2] = polar(cx, cy, r, to);
  const large = Math.abs(arc.end - arc.start) > Math.PI ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${large} ${reversed ? 0 : 1} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

export const shareText = (part: number, whole: number) => {
  if (!(whole > 0)) return "0%";
  const pct = (part / whole) * 100;
  return `${pct.toFixed(1).replace(/\.0$/, "")}%`;
};
