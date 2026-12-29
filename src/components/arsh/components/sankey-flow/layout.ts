import type { SankeyLink, SankeyNode } from "./types";

export const BAR = 10;
export const GAP = 14;

export interface NodeGeom {
  id: string;
  label: string;
  column: number;
  index: number;
  value: number;
  inflow: number;
  outflow: number;
  main: number;
  cross: number;
  size: number;
}

export interface LinkGeom {
  key: string;
  source: string;
  target: string;
  value: number;
  sMain: number;
  tMain: number;
  s0: number;
  t0: number;
  thick: number;
}

export interface Layout {
  nodes: NodeGeom[];
  byId: Map<string, NodeGeom>;
  links: LinkGeom[];
  columns: number;
  total: number;
  scale: number;
  colMain: number[];
  upright: boolean;
  width: number;
  height: number;
}

const keyOf = (l: SankeyLink) => `${l.source}->${l.target}`;

/** Series palette derived from the accent: accent, orchid, amber, teal. */
export function seriesColor(index: number): string {
  const derived = [
    "light-dark(var(--accent), oklch(from var(--accent) max(l, 0.66) c h))",
    "oklch(from var(--accent) calc(l * 0.82) c calc(h + 57))",
    "oklch(from var(--accent) calc(min(l * 1.24, 0.7)) c calc(h - 176))",
    "oklch(from var(--accent) calc(l * 0.95) c calc(h + 128))",
  ];
  return derived[index] ?? `var(--series-${(index % 4) + 1})`;
}

export function computeLayout(
  nodesIn: SankeyNode[],
  linksIn: SankeyLink[],
  width: number,
  height: number,
  upright: boolean,
  labelGutter: number,
): Layout {
  const links = linksIn.filter((l) => l.value > 0);
  const inflow = new Map<string, number>();
  const outflow = new Map<string, number>();
  for (const l of links) {
    outflow.set(l.source, (outflow.get(l.source) ?? 0) + l.value);
    inflow.set(l.target, (inflow.get(l.target) ?? 0) + l.value);
  }
  // Columns: explicit, else longest distance from a source.
  const column = new Map<string, number>();
  for (const n of nodesIn) if (n.column != null) column.set(n.id, n.column);
  for (let pass = 0; pass < nodesIn.length + 1; pass++) {
    let changed = false;
    for (const n of nodesIn) {
      if (column.has(n.id)) continue;
      const ins = links.filter((l) => l.target === n.id);
      if (!ins.length) {
        column.set(n.id, 0);
        changed = true;
      } else if (ins.every((l) => column.has(l.source))) {
        column.set(n.id, Math.max(...ins.map((l) => column.get(l.source)!)) + 1);
        changed = true;
      }
    }
    if (!changed) break;
  }
  for (const n of nodesIn) if (!column.has(n.id)) column.set(n.id, 0);
  const columns = Math.max(1, ...[...column.values()].map((c) => c + 1));

  const byColumn: SankeyNode[][] = Array.from({ length: columns }, () => []);
  for (const n of nodesIn) byColumn[column.get(n.id)!]!.push(n);
  const valueOf = (id: string) =>
    Math.max(inflow.get(id) ?? 0, outflow.get(id) ?? 0);
  const colTotals = byColumn.map((col) =>
    col.reduce((sum, n) => sum + valueOf(n.id), 0),
  );
  const maxTotal = Math.max(1, ...colTotals);
  const maxGaps = Math.max(0, ...byColumn.map((c) => (c.length - 1) * GAP));
  const crossExtent = upright ? width : height;
  const scale = Math.max(0, upright
    ? (crossExtent - maxGaps) / maxTotal
    : (crossExtent - 4 - maxGaps) / maxTotal);

  const pitch = columns > 1
    ? (upright ? height - 50 : width - labelGutter - BAR) / (columns - 1)
    : 0;
  const colMain = Array.from({ length: columns }, (_, i) => i * pitch);

  const nodes: NodeGeom[] = [];
  const byId = new Map<string, NodeGeom>();
  byColumn.forEach((col, ci) => {
    const gaps = Math.max(0, (col.length - 1) * GAP);
    let cross = crossExtent - (colTotals[ci]! * scale + gaps);
    col.forEach((n, index) => {
      const size = valueOf(n.id) * scale;
      const geom: NodeGeom = {
        id: n.id,
        label: n.label,
        column: ci,
        index,
        value: valueOf(n.id),
        inflow: inflow.get(n.id) ?? 0,
        outflow: outflow.get(n.id) ?? 0,
        main: colMain[ci]!,
        cross,
        size,
      };
      nodes.push(geom);
      byId.set(n.id, geom);
      cross += size + GAP;
    });
  });

  // Stack link segments at each node end, ordered by the far node's place.
  const sCursor = new Map<string, number>();
  const tCursor = new Map<string, number>();
  const sorted = [...links].sort((a, b) => {
    const sa = byId.get(a.source)!;
    const sb = byId.get(b.source)!;
    if (sa.column !== sb.column) return sa.column - sb.column;
    if (sa.index !== sb.index) return sa.index - sb.index;
    return byId.get(a.target)!.index - byId.get(b.target)!.index;
  });
  const partial = new Map<string, Partial<LinkGeom>>();
  for (const l of sorted) {
    const s = byId.get(l.source)!;
    const off = sCursor.get(l.source) ?? 0;
    sCursor.set(l.source, off + l.value * scale);
    partial.set(keyOf(l), { s0: s.cross + off });
  }
  const sortedIn = [...links].sort((a, b) => {
    const ta = byId.get(a.target)!;
    const tb = byId.get(b.target)!;
    if (ta.column !== tb.column) return ta.column - tb.column;
    if (ta.index !== tb.index) return ta.index - tb.index;
    return byId.get(a.source)!.index - byId.get(b.source)!.index;
  });
  for (const l of sortedIn) {
    const t = byId.get(l.target)!;
    const off = tCursor.get(l.target) ?? 0;
    tCursor.set(l.target, off + l.value * scale);
    partial.get(keyOf(l))!.t0 = t.cross + off;
  }
  const linkGeoms: LinkGeom[] = links.map((l) => ({
    key: keyOf(l),
    source: l.source,
    target: l.target,
    value: l.value,
    sMain: byId.get(l.source)!.main,
    tMain: byId.get(l.target)!.main,
    s0: partial.get(keyOf(l))!.s0!,
    t0: partial.get(keyOf(l))!.t0!,
    thick: l.value * scale,
  }));

  return {
    nodes,
    byId,
    links: linkGeoms,
    columns,
    total: colTotals[0] ?? 0,
    scale,
    colMain,
    upright,
    width,
    height,
  };
}

/** Point transform: (main, cross) -> [x, y], mirroring for RTL. */
export function point(
  layout: Layout,
  rtl: boolean,
  main: number,
  cross: number,
): [number, number] {
  if (layout.upright) return [rtl ? layout.width - cross : cross, main];
  return [rtl ? layout.width - main : main, cross];
}

/** Ribbon path for a link segment of the given thickness, anchored at its start edge. */
export function ribbonPath(
  layout: Layout,
  rtl: boolean,
  link: LinkGeom,
  thick: number,
): string {
  if (thick <= 0.01) return "";
  const m0 = link.sMain + BAR;
  const m1 = link.tMain;
  const mid = (m0 + m1) / 2;
  const p = (main: number, cross: number) => {
    const [x, y] = point(layout, rtl, main, cross);
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  };
  return [
    `M${p(m0, link.s0)}`,
    `C${p(mid, link.s0)} ${p(mid, link.t0)} ${p(m1, link.t0)}`,
    `L${p(m1, link.t0 + thick)}`,
    `C${p(mid, link.t0 + thick)} ${p(mid, link.s0 + thick)} ${p(m0, link.s0 + thick)}`,
    "Z",
  ].join("");
}


/** Right gutter sized to the last column's labels. */
export function measureLabelGutter(
  nodes: SankeyNode[], links: SankeyLink[],
  formatValue: (value: number) => string,
): number {
  const measure = (text: string, font: string) => {
    if (typeof document === "undefined") return text.length * 6.4;
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return text.length * 6.4;
    ctx.font = font;
    return ctx.measureText(text).width;
  };
  const last = nodes.filter((n) => !links.some((x) => x.source === n.id));
  const longest = Math.max(0, ...last.map((n) => Math.max(
    measure(n.label, "12px 'Inter Variable', Inter, sans-serif"),
    measure(formatValue(0), "500 13px 'Inter Variable', Inter, sans-serif"),
  )));
  return Math.min(128, Math.max(64, longest + 50));
}
