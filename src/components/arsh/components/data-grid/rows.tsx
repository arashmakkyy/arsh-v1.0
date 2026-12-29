import { motion, useReducedMotion } from "motion/react";
import { ChevronRight } from "lucide-react";
import { memo } from "react";
import { aggregate, defaultAggregate, format, formatAggregate, isNumeric } from "./data-grid-model";
import { PINNED_SHADOW, type Geometry } from "./header";
import { GridCheckbox } from "./shared";
import type { GridState, ViewNode } from "./use-grid-state";
import type { DataGridRow } from "./types";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

const CELL_SHADOW = "shadow-[inset_-1px_0_0_var(--border-subtle)] rtl:shadow-[inset_1px_0_0_var(--border-subtle)]";

export const GridRow = memo(function GridRow({
  grid,
  geo,
  node,
  row,
  viewIndex,
  rowH,
  top,
  slideFrom,
  onCellPointer,
  onCellDouble,
}: {
  grid: GridState;
  geo: Geometry;
  node: ViewNode;
  row: DataGridRow | null;
  viewIndex: number;
  rowH: number;
  top: number;
  slideFrom: number | null;
  onCellPointer: (r: number, c: number, e: React.PointerEvent) => void;
  onCellDouble: (r: number, c: number) => void;
}) {
  const reduced = useReducedMotion();
  const { props } = grid;
  const rowSelection = props.rowSelection !== false;
  const rowNumbers = props.rowNumbers !== false;

  if (node.kind === "group") {
    const groupRows = node.ids.map((id) => grid.rowsById.get(id)).filter((r): r is DataGridRow => Boolean(r));
    return (
      <div
        role="row"
        aria-rowindex={viewIndex + 2}
        aria-level={node.level + 1}
        aria-expanded={node.expanded}
        className="absolute start-0 flex w-full border-b border-border-subtle bg-[color-mix(in_oklab,var(--surface-muted)_70%,var(--surface))]"
        style={{ top, height: rowH, width: geo.totalW }}
      >
        {rowSelection && (
          <div className={`sticky start-0 z-10 shrink-0 bg-surface-muted ${PINNED_SHADOW}`} style={{ width: geo.gutterW }} />
        )}
        {grid.visibleColumns.map((col, ci) => {
          const pinnedCol = ci < grid.pinnedCount;
          const kind = defaultAggregate(col);
          const value = kind === "none" ? null : aggregate(groupRows, col, kind);
          return (
            <div
              key={col.key}
              role="gridcell"
              aria-colindex={ci + (rowSelection ? 2 : 1)}
              aria-label={value !== null ? `${col.label} ${kind} ${formatAggregate(value, col, kind)}` : undefined}
              className={`flex shrink-0 items-center px-3 text-[13px] ${pinnedCol ? `sticky z-10 bg-surface-muted ${PINNED_SHADOW}` : CELL_SHADOW} ${isNumeric(col) ? "justify-end" : ""}`}
              style={{ width: geo.widths[ci], insetInlineStart: pinnedCol ? geo.offsets[ci] : undefined }}
            >
              {ci === 0 ? (
                <button
                  type="button"
                  aria-label={`${node.label}, ${node.count} rows, ${node.expanded ? "collapse" : "expand"}`}
                  className="flex min-w-0 items-center gap-1.5 font-medium"
                  style={{ paddingInlineStart: node.level * 16 }}
                  onClick={() =>
                    grid.setCollapsed((prev) => {
                      const next = new Set(prev);
                      if (next.has(node.key)) next.delete(node.key);
                      else next.add(node.key);
                      return next;
                    })
                  }
                >
                  <motion.span
                    animate={{ rotate: node.expanded ? 90 : 0 }}
                    transition={pickTransition(reduced, motionTokens.spring.snappy)}
                    className="flex shrink-0 rtl:-scale-x-100"
                  >
                    <ChevronRight className="size-4 text-secondary" />
                  </motion.span>
                  <span className="truncate">{node.label}</span>
                  <span className="shrink-0 font-normal text-muted">{node.count.toLocaleString("en-US")}</span>
                </button>
              ) : value !== null ? (
                <span className="font-medium tabular-nums">{formatAggregate(value, col, kind)}</span>
              ) : null}
            </div>
          );
        })}
      </div>
    );
  }

  const checked = row ? grid.selectedIds.includes(row.id) : false;
  const dataIndex = viewIndex;
  return (
    <motion.div
      role="row"
      aria-rowindex={viewIndex + 2}
      aria-level={node.level + 1}
      aria-selected={checked || undefined}
      aria-busy={!row || undefined}
      initial={slideFrom !== null && !reduced ? { y: slideFrom } : false}
      animate={{ y: 0 }}
      transition={{ duration: 0.7, ease: motionTokens.ease.standard }}
      className={`group/row absolute start-0 flex border-b border-border-subtle ${checked ? "bg-accent-subtle/50" : "bg-surface"}`}
      style={{ top, height: rowH, width: geo.totalW }}
    >
      {rowSelection && (
        <div
          role="rowheader"
          aria-colindex={1}
          className={`sticky start-0 z-10 flex shrink-0 items-center justify-center ${checked ? "bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))]" : "bg-[color-mix(in_oklab,var(--surface-muted)_60%,var(--surface))]"} ${PINNED_SHADOW}`}
          style={{ width: geo.gutterW }}
        >
          {row &&
            (checked || !rowNumbers || grid.selectedIds.length > 0 ? (
              <GridCheckbox
                state={checked ? "on" : "off"}
                label={`Select row ${dataIndex + 1}`}
                onToggle={() =>
                  grid.setSelectedIds(
                    checked ? grid.selectedIds.filter((id) => id !== row.id) : [...grid.selectedIds, row.id],
                  )
                }
              />
            ) : (
              <>
                <span className="text-xs text-secondary tabular-nums group-hover/row:hidden [@media(hover:none)]:hidden">
                  {dataIndex + 1}
                </span>
                <span className="hidden group-hover/row:block [@media(hover:none)]:block">
                  <GridCheckbox
                    state="off"
                    label={`Select row ${dataIndex + 1}`}
                    onToggle={() => grid.setSelectedIds([...grid.selectedIds, row.id])}
                  />
                </span>
              </>
            ))}
        </div>
      )}
      {grid.visibleColumns.map((col, ci) => {
        const pinnedCol = ci < grid.pinnedCount;
        const value = row?.[col.key];
        const flashing = row ? grid.flash.has(`${row.id}:${col.key}`) : false;
        return (
          <div
            key={col.key}
            id={`dg-cell-${viewIndex}-${ci}`}
            role="gridcell"
            aria-colindex={ci + (rowSelection ? 2 : 1)}
            aria-readonly={col.editable === false || grid.readOnly || undefined}
            className={`flex shrink-0 items-center overflow-hidden px-3 text-[13px] whitespace-nowrap transition-colors duration-700 ${
              pinnedCol
                ? `sticky z-10 ${checked ? "bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))]" : "bg-surface"} ${PINNED_SHADOW} font-medium`
                : CELL_SHADOW
            } ${isNumeric(col) ? "justify-end tabular-nums" : ""} ${flashing ? "bg-accent-subtle" : ""}`}
            style={{ width: geo.widths[ci], insetInlineStart: pinnedCol ? geo.offsets[ci] : undefined }}
            onPointerDown={(e) => row && onCellPointer(viewIndex, ci, e)}
            onDoubleClick={() => row && onCellDouble(viewIndex, ci)}
          >
            {!row ? (
              <span className="h-3.5 w-3/5 animate-pulse rounded bg-surface-muted" aria-hidden />
            ) : col.renderCell ? (
              col.renderCell(value ?? null, row)
            ) : (
              <span className="truncate">{format(value, col)}</span>
            )}
          </div>
        );
      })}
    </motion.div>
  );
});

