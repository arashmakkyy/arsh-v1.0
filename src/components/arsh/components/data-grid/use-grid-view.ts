import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { rangeOf, type Range } from "./actions";
import { format } from "./data-grid-model";
import type { Editing } from "./editor";
import type { Geometry } from "./header";
import { useGridState, type ViewNode } from "./use-grid-state";
import type { DataGridColumn, DataGridProps, DataGridRow, DataGridValue } from "./types";

export const ROW_H = { compact: 32, standard: 40, comfortable: 48 } as const;
export const HEADER_H = 44;

export function useGridView(props: DataGridProps) {
  const grid = useGridState(props);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [containerW, setContainerW] = useState(0);
  const [scroll, setScroll] = useState({ top: 0, left: 0 });
  const [editing, setEditing] = useState<Editing | null>(null);
  const [fillTarget, setFillTarget] = useState<Range | null>(null);
  const [slideMap, setSlideMap] = useState<Map<string, number>>(new Map());
  const prevOrder = useRef<string[]>([]);
  const sortNonce = useRef(0);

  const rowH = ROW_H[grid.density];
  const nodes: ViewNode[] = useMemo(
    () =>
      grid.readOnly
        ? Array.from({ length: grid.remoteCount }, (_, i) => ({ kind: "row" as const, id: `remote-${i}`, level: 0 }))
        : grid.view.nodes,
    [grid.readOnly, grid.remoteCount, grid.view.nodes],
  );
  const rowAt = useCallback(
    (viewIndex: number): DataGridRow | null => {
      const node = nodes[viewIndex];
      if (!node || node.kind !== "row") return null;
      return grid.readOnly ? grid.remoteRowAt(viewIndex) : (grid.rowsById.get(node.id) ?? null);
    },
    [nodes, grid],
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setContainerW(el.clientWidth));
    ro.observe(el);
    setContainerW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const geo: Geometry = useMemo(() => {
    const gutterW = props.rowSelection === false ? 0 : props.rowNumbers === false ? 40 : 48;
    const raw = grid.visibleColumns.map((c) => grid.widths[c.key] ?? c.width ?? 140);
    const pinnedRaw = raw.slice(0, grid.pinnedCount).reduce((a, b) => a + b, 0);
    const scale =
      containerW && pinnedRaw > 0 ? Math.min(1, Math.max(0.3, (containerW - gutterW - 96) / pinnedRaw)) : 1;
    const widths = raw.map((w, i) => (i < grid.pinnedCount ? Math.round(w * scale) : w));
    let totalW = gutterW + widths.reduce((a, b) => a + b, 0);
    if (containerW && totalW < containerW && widths.length) {
      widths[widths.length - 1]! += containerW - totalW;
      totalW = containerW;
    }
    const offsets: number[] = [];
    let acc = gutterW;
    for (const w of widths) {
      offsets.push(acc);
      acc += w;
    }
    return { gutterW, widths, offsets, pinnedW: widths.slice(0, grid.pinnedCount).reduce((a, b) => a + b, 0), totalW };
  }, [grid.visibleColumns, grid.widths, grid.pinnedCount, containerW, props.rowSelection, props.rowNumbers]);

  const filterH = grid.filterRowOpen ? 37 : 0;
  const maxHeight = props.maxHeight ?? 400;
  const bodyH = nodes.length * rowH;
  const firstVisible = Math.max(0, Math.floor((scroll.top - HEADER_H - filterH) / rowH) - 6);
  const lastVisible = Math.min(
    nodes.length - 1,
    Math.ceil((scroll.top + maxHeight - HEADER_H - filterH) / rowH) + 6,
  );
  useEffect(() => {
    if (grid.readOnly) grid.ensureRange(firstVisible, lastVisible + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firstVisible, lastVisible, grid.readOnly]);

  // Animated sort: remember where each row was, slide from there once.
  useEffect(() => {
    const order = nodes.filter((n) => n.kind === "row").map((n) => (n as { id: string }).id);
    const prev = prevOrder.current;
    if (prev.length && order.length && prev.join() !== order.join() && sortNonce.current > 0) {
      const prevIndex = new Map(prev.map((id, i) => [id, i]));
      const map = new Map<string, number>();
      order.forEach((id, i) => {
        const p = prevIndex.get(id);
        if (p !== undefined && p !== i) map.set(id, (p - i) * rowH);
      });
      setSlideMap(map);
      const t = window.setTimeout(() => setSlideMap(new Map()), 750);
      prevOrder.current = order;
      return () => window.clearTimeout(t);
    }
    prevOrder.current = order;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes]);

  const range = rangeOf(grid);
  const rectFor = (r1: number, r2: number, c1: number, c2: number) => ({
    x: geo.offsets[c1] ?? geo.gutterW,
    y: r1 * rowH + 2,
    w: (geo.offsets[c2] ?? 0) + (geo.widths[c2] ?? 0) - (geo.offsets[c1] ?? 0) - 3,
    h: (r2 - r1 + 1) * rowH - 4,
  });
  const selRect = nodes.length && grid.visibleColumns.length ? rectFor(range.r1, range.r2, range.c1, range.c2) : null;
  const activeRect =
    nodes.length && grid.visibleColumns.length ? rectFor(grid.anchor.r, grid.anchor.r, grid.anchor.c, grid.anchor.c) : null;

  const focusGrid = useCallback(() => gridRef.current?.focus(), []);
  const scrollCellIntoView = useCallback(
    (r: number, c: number) => {
      const sc = scrollerRef.current;
      if (!sc) return;
      const top = HEADER_H + filterH + r * rowH;
      if (top < sc.scrollTop + HEADER_H + filterH) sc.scrollTop = top - HEADER_H - filterH;
      else if (top + rowH > sc.scrollTop + sc.clientHeight - (props.totals === false ? 0 : 44))
        sc.scrollTop = top + rowH - sc.clientHeight + (props.totals === false ? 0 : 44);
      if (c >= grid.pinnedCount) {
        const x = geo.offsets[c] ?? 0;
        const w = geo.widths[c] ?? 0;
        const rtl = document.dir === "rtl";
        const viewStart = Math.abs(sc.scrollLeft) + geo.gutterW + geo.pinnedW;
        const viewEnd = Math.abs(sc.scrollLeft) + sc.clientWidth;
        if (x < viewStart) sc.scrollLeft = (x - geo.gutterW - geo.pinnedW) * (rtl ? -1 : 1);
        else if (x + w > viewEnd) sc.scrollLeft = (x + w - sc.clientWidth) * (rtl ? -1 : 1);
      }
    },
    [filterH, rowH, geo, grid.pinnedCount, props.totals],
  );

  const moveTo = useCallback(
    (r: number, c: number, extendRange: boolean) => {
      const maxR = Math.max(0, nodes.length - 1);
      const maxC = Math.max(0, grid.visibleColumns.length - 1);
      let nr = Math.min(maxR, Math.max(0, r));
      const nc = Math.min(maxC, Math.max(0, c));
      // Skip group rows when landing.
      if (nodes[nr]?.kind === "group") {
        const dir = nr >= grid.focus.r ? 1 : -1;
        while (nr >= 0 && nr <= maxR && nodes[nr]?.kind === "group") nr += dir;
        nr = Math.min(maxR, Math.max(0, nr));
      }
      if (extendRange) grid.setFocus({ r: nr, c: nc });
      else {
        grid.setAnchor({ r: nr, c: nc });
        grid.setFocus({ r: nr, c: nc });
      }
      scrollCellIntoView(nr, nc);
    },
    [nodes, grid, scrollCellIntoView],
  );

  const startEdit = useCallback(
    (r: number, c: number, initial?: string) => {
      const col = grid.visibleColumns[c];
      const row = rowAt(r);
      if (!col || !row || col.editable === false || grid.readOnly) return;
      grid.setAnchor({ r, c });
      grid.setFocus({ r, c });
      setEditing({
        r,
        c,
        initial: initial ?? (col.type === "date" ? String(row[col.key] ?? "") : format(row[col.key], col).replace(/[$,%]/g, "")),
        commitOnArrow: initial !== undefined,
      });
    },
    [grid, rowAt],
  );

  const commitEdit = useCallback(
    (value: DataGridValue, move: { dr: number; dc: number } | null) => {
      if (!editing) return;
      const col = grid.visibleColumns[editing.c]!;
      const row = rowAt(editing.r);
      setEditing(null);
      if (row && row[col.key] !== value) {
        grid.commitRows(
          grid.rows.map((r) => (r.id === row.id ? { ...r, [col.key]: value } : r)),
          new Set([`${row.id}:${col.key}`]),
        );
      }
      focusGrid();
      if (move) moveTo(editing.r + move.dr, editing.c + move.dc, false);
    },
    [editing, grid, rowAt, focusGrid, moveTo],
  );

  const onSortClick = (col: DataGridColumn, shift: boolean) => {
    if (col.sortable === false) return;
    sortNonce.current++;
    const existing = grid.sort.find((s) => s.key === col.key);
    if (shift) {
      grid.setSort(
        !existing
          ? [...grid.sort, { key: col.key, dir: "asc" }]
          : existing.dir === "asc"
            ? grid.sort.map((s) => (s.key === col.key ? { ...s, dir: "desc" as const } : s))
            : grid.sort.filter((s) => s.key !== col.key),
      );
    } else {
      grid.setSort(!existing ? [{ key: col.key, dir: "asc" }] : existing.dir === "asc" ? [{ key: col.key, dir: "desc" }] : []);
    }
    grid.setMessage(
      existing?.dir === "desc" && !shift ? "Sort cleared" : `Sorted by ${col.label} ${existing?.dir === "asc" ? "descending" : "ascending"}`,
    );
  };

  return {
    grid, rootRef, scrollerRef, gridRef, containerW, scroll, setScroll, editing, setEditing,
    fillTarget, setFillTarget, rowH, nodes, rowAt, geo, filterH, maxHeight, bodyH,
    firstVisible, lastVisible, range, selRect, activeRect, rectFor, focusGrid, moveTo,
    startEdit, commitEdit, onSortClick, slideMap,
  };
}
export type GridView = ReturnType<typeof useGridView>;
