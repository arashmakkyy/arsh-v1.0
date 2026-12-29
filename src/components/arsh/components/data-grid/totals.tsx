import { motion } from "motion/react";
import { aggregate, defaultAggregate, formatAggregate, isNumeric } from "./data-grid-model";
import { PINNED_SHADOW, type Geometry } from "./header";
import { RollingNumber } from "./shared";
import type { GridState } from "./use-grid-state";
import type { DataGridRow } from "./types";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

const CELL_SHADOW = "shadow-[inset_-1px_0_0_var(--border-subtle)] rtl:shadow-[inset_1px_0_0_var(--border-subtle)]";

export function TotalsRow({
  grid,
  geo,
  rows,
  remoteTotals,
}: {
  grid: GridState;
  geo: Geometry;
  rows: DataGridRow[];
  remoteTotals: Record<string, number | null>;
}) {
  const rowSelection = grid.props.rowSelection !== false;
  const count = grid.readOnly ? (grid.remoteCount ?? rows.length) : rows.length;
  return (
    <div
      role="row"
      className="sticky bottom-0 z-30 flex h-11 border-t border-border-subtle bg-surface"
      style={{ width: geo.totalW }}
    >
      {rowSelection && (
        <div className={`sticky start-0 z-20 shrink-0 bg-surface ${PINNED_SHADOW}`} style={{ width: geo.gutterW }} />
      )}
      {grid.visibleColumns.map((col, ci) => {
        const pinnedCol = ci < grid.pinnedCount;
        const kind = defaultAggregate(col);
        const value = grid.readOnly ? (remoteTotals[col.key] ?? null) : kind === "none" ? null : aggregate(rows, col, kind);
        const label = kind === "average" ? "Avg" : kind === "count" ? "Count" : kind === "min" ? "Min" : kind === "max" ? "Max" : "Sum";
        return (
          <div
            key={col.key}
            role="gridcell"
            aria-label={value !== null ? `${col.label} ${kind} ${formatAggregate(value, col, kind)}` : undefined}
            className={`flex shrink-0 items-center gap-1.5 px-3 text-[13px] ${pinnedCol ? `sticky z-20 bg-surface ${PINNED_SHADOW}` : CELL_SHADOW} ${isNumeric(col) ? "justify-end" : ""}`}
            style={{ width: geo.widths[ci], insetInlineStart: pinnedCol ? geo.offsets[ci] : undefined }}
          >
            {ci === 0 ? (
              <span className="truncate text-secondary"><bdi dir="ltr">{count.toLocaleString("en-US")} rows</bdi></span>
            ) : value !== null ? (
              <bdi dir="ltr" className="flex items-center gap-1.5">
                <span className="text-xs text-muted">{label}</span>
                <span className="font-medium tabular-nums">
                  <RollingNumber value={value} render={(n) => formatAggregate(n, col, kind)} />
                </span>
              </bdi>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function SelectionOverlay({
  rect,
  activeRect,
  fillPreview,
  onFillStart,
  reduced,
}: {
  rect: { x: number; y: number; w: number; h: number } | null;
  activeRect: { x: number; y: number; w: number; h: number } | null;
  fillPreview: { x: number; y: number; w: number; h: number } | null;
  onFillStart: (e: React.PointerEvent) => void;
  reduced: boolean | null;
}) {
  if (!rect || !activeRect) return null;
  const transition = pickTransition(reduced, motionTokens.spring.snappy);
  const multi = rect.w !== activeRect.w || rect.h !== activeRect.h;
  return (
    <>
      {fillPreview && (
        <div
          aria-hidden
          className="pointer-events-none absolute z-20 rounded-md border border-dashed border-accent bg-accent-subtle/40"
          style={{ insetInlineStart: fillPreview.x, top: fillPreview.y, width: fillPreview.w, height: fillPreview.h }}
        />
      )}
      <motion.div
        aria-hidden
        className={`pointer-events-none absolute z-20 rounded-lg border-2 border-accent ${multi ? "bg-accent-subtle/60" : "bg-accent-subtle/70"}`}
        initial={false}
        animate={{ insetInlineStart: rect.x, top: rect.y, width: rect.w, height: rect.h }}
        transition={transition}
      />
      {multi && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute z-20 rounded-lg border-2 border-accent bg-surface/40"
          initial={false}
          animate={{ insetInlineStart: activeRect.x, top: activeRect.y, width: activeRect.w, height: activeRect.h }}
          transition={transition}
        />
      )}
      <div
        aria-hidden
        className="absolute z-30 size-2.5 cursor-crosshair touch-none rounded-full border-2 border-surface bg-accent"
        style={{ insetInlineStart: rect.x + rect.w - 5, top: rect.y + rect.h - 5 }}
        onPointerDown={onFillStart}
      />
    </>
  );
}
