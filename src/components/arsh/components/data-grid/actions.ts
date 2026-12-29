import { parseHtmlTable, parseTsv, toHtml, toTsv } from "./data-grid-clipboard";
import { extend, format, parse } from "./data-grid-model";
import type { GridState, ViewNode } from "./use-grid-state";
import type { DataGridRow, DataGridValue } from "./types";

export interface Range {
  r1: number;
  r2: number;
  c1: number;
  c2: number;
}

export function rangeOf(grid: GridState): Range {
  return {
    r1: Math.min(grid.anchor.r, grid.focus.r),
    r2: Math.max(grid.anchor.r, grid.focus.r),
    c1: Math.min(grid.anchor.c, grid.focus.c),
    c2: Math.max(grid.anchor.c, grid.focus.c),
  };
}

/** Data rows inside a view range, in view order. */
export function rowsInRange(nodes: ViewNode[], grid: GridState, range: Range): { row: DataGridRow; viewIndex: number }[] {
  const out: { row: DataGridRow; viewIndex: number }[] = [];
  for (let r = range.r1; r <= range.r2 && r < nodes.length; r++) {
    const node = nodes[r]!;
    if (node.kind !== "row") continue;
    const row = grid.rowsById.get(node.id);
    if (row) out.push({ row, viewIndex: r });
  }
  return out;
}

function applyValues(
  grid: GridState,
  changes: Map<string, Map<string, DataGridValue>>,
  note: string,
): number {
  if (!changes.size) return 0;
  const flash = new Set<string>();
  const next = grid.rows.map((row) => {
    const cells = changes.get(row.id);
    if (!cells) return row;
    const copy = { ...row };
    for (const [key, value] of cells) {
      copy[key] = value;
      flash.add(`${row.id}:${key}`);
    }
    return copy;
  });
  grid.commitRows(next, flash, note);
  return flash.size;
}

export function clearRange(grid: GridState, nodes: ViewNode[]): void {
  const range = rangeOf(grid);
  const changes = new Map<string, Map<string, DataGridValue>>();
  for (const { row } of rowsInRange(nodes, grid, range)) {
    for (let c = range.c1; c <= range.c2; c++) {
      const col = grid.visibleColumns[c]!;
      if (col.editable === false) continue;
      if (!changes.has(row.id)) changes.set(row.id, new Map());
      changes.get(row.id)!.set(col.key, col.type === "number" || col.type === "currency" || col.type === "percent" ? null : "");
    }
  }
  const n = applyValues(grid, changes, "Cleared");
  if (n) grid.setMessage(`Cleared ${n} ${n === 1 ? "cell" : "cells"}`);
}

export function fillRange(grid: GridState, nodes: ViewNode[], target: Range, source: Range = rangeOf(grid)): void {
  const changes = new Map<string, Map<string, DataGridValue>>();
  const sourceRows = rowsInRange(nodes, grid, source);
  const targetRows = rowsInRange(nodes, grid, target);
  if (!sourceRows.length || !targetRows.length) return;
  const vertical = target.r2 > source.r2 || target.r1 < source.r1;
  if (vertical) {
    const forward = target.r2 > source.r2;
    const dest = targetRows.filter(({ viewIndex }) => viewIndex < source.r1 || viewIndex > source.r2);
    for (let c = source.c1; c <= source.c2; c++) {
      const col = grid.visibleColumns[c]!;
      if (col.editable === false) continue;
      const series = sourceRows.map(({ row }) => row[col.key] ?? null);
      const values = extend(series, dest.length, forward, col.type);
      const ordered = forward ? dest : [...dest].reverse();
      ordered.forEach(({ row }, i) => {
        if (!changes.has(row.id)) changes.set(row.id, new Map());
        changes.get(row.id)!.set(col.key, values[forward ? i : values.length - 1 - i] ?? null);
      });
    }
  } else {
    const forward = target.c2 > source.c2;
    const destCols: number[] = [];
    for (let c = target.c1; c <= target.c2; c++) if (c < source.c1 || c > source.c2) destCols.push(c);
    for (const { row } of sourceRows) {
      const series: DataGridValue[] = [];
      for (let c = source.c1; c <= source.c2; c++) series.push(row[grid.visibleColumns[c]!.key] ?? null);
      const values = extend(series, destCols.length, forward);
      const ordered = forward ? destCols : [...destCols].reverse();
      ordered.forEach((c, i) => {
        const col = grid.visibleColumns[c]!;
        if (col.editable === false) return;
        if (!changes.has(row.id)) changes.set(row.id, new Map());
        changes.get(row.id)!.set(col.key, values[forward ? i : values.length - 1 - i] ?? null);
      });
    }
  }
  const n = applyValues(grid, changes, "Filled");
  if (n) grid.setMessage(`Filled ${n} ${n === 1 ? "cell" : "cells"}`);
}

export function fillDown(grid: GridState, nodes: ViewNode[]): void {
  const range = rangeOf(grid);
  if (range.r2 <= range.r1) return;
  fillRange(grid, nodes, range, { ...range, r2: range.r1 });
}

export function selectionMatrix(grid: GridState, nodes: ViewNode[]): string[][] {
  const range = rangeOf(grid);
  return rowsInRange(nodes, grid, range).map(({ row }) => {
    const cells: string[] = [];
    for (let c = range.c1; c <= range.c2; c++) {
      const col = grid.visibleColumns[c]!;
      const v = row[col.key];
      cells.push(typeof v === "number" ? String(v) : format(v, col));
    }
    return cells;
  });
}

export async function copySelection(grid: GridState, nodes: ViewNode[], cut: boolean): Promise<void> {
  const matrix = selectionMatrix(grid, nodes);
  if (!matrix.length) return;
  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        "text/plain": new Blob([toTsv(matrix)], { type: "text/plain" }),
        "text/html": new Blob([toHtml(matrix)], { type: "text/html" }),
      }),
    ]);
  } catch {
    await navigator.clipboard.writeText(toTsv(matrix)).catch(() => undefined);
  }
  const count = matrix.length * (matrix[0]?.length ?? 0);
  if (cut) {
    clearRange(grid, nodes);
    grid.setMessage(`Cut ${count} ${count === 1 ? "cell" : "cells"}`);
  } else grid.setMessage(`Copied ${count} ${count === 1 ? "cell" : "cells"}`);
}

export function pasteMatrix(grid: GridState, nodes: ViewNode[], matrix: string[][]): void {
  if (!matrix.length || grid.readOnly) return;
  const range = rangeOf(grid);
  const selRows = rowsInRange(nodes, grid, range);
  const selCols = range.c2 - range.c1 + 1;
  const tileR = selRows.length > matrix.length && selRows.length % matrix.length === 0 ? selRows.length : matrix.length;
  const tileC = selCols > (matrix[0]?.length ?? 0) && selCols % (matrix[0]?.length ?? 1) === 0 ? selCols : (matrix[0]?.length ?? 0);
  const changes = new Map<string, Map<string, DataGridValue>>();
  let skipped = 0;
  const dataNodes = nodes
    .map((node, viewIndex) => ({ node, viewIndex }))
    .filter(({ node, viewIndex }) => node.kind === "row" && viewIndex >= range.r1);
  for (let i = 0; i < tileR && i < dataNodes.length; i++) {
    const node = dataNodes[i]!.node;
    if (node.kind !== "row") continue;
    const row = grid.rowsById.get(node.id);
    if (!row) continue;
    for (let j = 0; j < tileC; j++) {
      const c = range.c1 + j;
      const col = grid.visibleColumns[c];
      if (!col) break;
      if (col.editable === false) continue;
      const text = matrix[i % matrix.length]?.[j % (matrix[0]?.length ?? 1)] ?? "";
      const parsed = parse(text, col, grid.optionsFor(col));
      if (!parsed.ok) {
        skipped++;
        continue;
      }
      if (!changes.has(row.id)) changes.set(row.id, new Map());
      changes.get(row.id)!.set(col.key, parsed.value);
    }
  }
  const n = applyValues(grid, changes, "Pasted");
  grid.setMessage(
    skipped ? `Pasted ${n} cells, skipped ${skipped} that did not parse` : `Pasted ${n} ${n === 1 ? "cell" : "cells"}`,
  );
}

export async function pasteFromClipboard(grid: GridState, nodes: ViewNode[]): Promise<void> {
  try {
    const items = await navigator.clipboard.read();
    for (const item of items) {
      if (item.types.includes("text/html")) {
        const html = await (await item.getType("text/html")).text();
        const matrix = parseHtmlTable(html);
        if (matrix) return pasteMatrix(grid, nodes, matrix);
      }
    }
    const text = await navigator.clipboard.readText();
    if (text) pasteMatrix(grid, nodes, parseTsv(text));
  } catch {
    grid.setMessage("Clipboard unavailable");
  }
}

