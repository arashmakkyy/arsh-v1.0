import type { KeyboardEvent } from "react";
import { BAR, point, type Layout, type NodeGeom } from "./layout";
import type { Focus } from "./trace";
import type { Geom } from "./use-sankey";

export function tipPointFor(
  node: NodeGeom,
  layout: Layout | null,
  geom: Geom | null,
  rtl: boolean,
  upright: boolean,
) {
  if (!layout) return { x: 0, y: 0 };
  const g = geom?.nodes.get(node.id) ?? node;
  if (upright) return { x: g.cross, y: g.main + BAR + 44 };
  const [x] = point(layout, rtl, g.main + BAR, g.cross);
  return { x: rtl ? x - 180 : x + 14, y: g.cross + g.size / 2 - 30 };
}

export interface KeyContext {
  layout: Layout | null;
  empty: boolean;
  focus: Focus | null;
  upright: boolean;
  rtl: boolean;
  activate: (focus: Focus, at: { x: number; y: number }) => void;
  tipPoint: (node: NodeGeom) => { x: number; y: number };
  clear: () => void;
}

export function handleKeys(event: KeyboardEvent, ctx: KeyContext) {
  const { layout, empty, upright, rtl } = ctx;
  if (!layout || empty) return;
  const current =
    ctx.focus?.type === "node" ? layout.byId.get(ctx.focus.id) : undefined;
  const cols = Array.from({ length: layout.columns }, (_, ci) =>
    layout.nodes.filter((n) => n.column === ci),
  );
  const pick = (node: NodeGeom | undefined) => {
    if (!node) return;
    event.preventDefault();
    ctx.activate({ type: "node", id: node.id }, ctx.tipPoint(node));
  };
  const across = upright
    ? { prev: "ArrowUp", next: "ArrowDown" }
    : { prev: "ArrowLeft", next: "ArrowRight" };
  const within = upright
    ? { prev: "ArrowLeft", next: "ArrowRight" }
    : { prev: "ArrowUp", next: "ArrowDown" };
  if (event.key === "Escape") {
    ctx.clear();
  } else if (!current) {
    if (event.key.startsWith("Arrow") || event.key === "Home")
      pick(cols[0]?.[0]);
  } else if (event.key === within.prev || event.key === within.next) {
    const col = cols[current.column]!;
    const delta = event.key === within.next ? 1 : -1;
    pick(col[Math.min(col.length - 1, Math.max(0, current.index + delta))]);
  } else if (event.key === across.prev || event.key === across.next) {
    const delta = (event.key === across.next ? 1 : -1) * (rtl && !upright ? -1 : 1);
    const target = cols[current.column + delta];
    if (target?.length) {
      const center = current.cross + current.size / 2;
      pick(
        [...target].sort(
          (a, b) =>
            Math.abs(a.cross + a.size / 2 - center) -
            Math.abs(b.cross + b.size / 2 - center),
        )[0],
      );
    }
  } else if (event.key === "Home") pick(cols[0]?.[0]);
  else if (event.key === "End") pick(cols[cols.length - 1]?.[0]);
}
