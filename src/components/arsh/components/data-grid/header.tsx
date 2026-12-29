import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  EyeOff,
  ListFilter,
  Pin,
  PinOff,
  Rows3,
} from "lucide-react";
import { isNumeric } from "./data-grid-model";
import { FilterRow } from "./filter-row";
import { GridCheckbox, MENU_CLASS, MENU_ITEM_CLASS } from "./shared";
import type { GridState } from "./use-grid-state";
import type { DataGridColumn } from "./types";

export interface Geometry {
  gutterW: number;
  widths: number[];
  offsets: number[];
  pinnedW: number;
  totalW: number;
}

const CELL_SHADOW = "shadow-[inset_-1px_0_0_var(--border-subtle)] rtl:shadow-[inset_1px_0_0_var(--border-subtle)]";
export const PINNED_SHADOW = "shadow-[inset_-1px_0_0_var(--border)] rtl:shadow-[inset_1px_0_0_var(--border)]";

export function Header({
  grid,
  geo,
  onSortClick,
  focusGrid,
}: {
  grid: GridState;
  geo: Geometry;
  onSortClick: (col: DataGridColumn, shift: boolean) => void;
  focusGrid: () => void;
}) {
  const { props } = grid;
  const rowSelection = props.rowSelection !== false;
  const allIds = grid.readOnly ? [] : grid.view.filteredIds;
  const checkedInView = allIds.filter((id) => grid.selectedIds.includes(id)).length;
  const selectState = checkedInView === 0 ? "off" : checkedInView === allIds.length && allIds.length ? "on" : "mixed";

  return (
    <div className="sticky top-0 z-30 bg-surface">
      <div role="row" aria-rowindex={1} className="flex h-11 border-b border-border-subtle">
        {rowSelection && (
          <div
            role="columnheader"
            aria-colindex={1}
            className={`sticky start-0 z-20 flex shrink-0 items-center justify-center bg-surface ${PINNED_SHADOW}`}
            style={{ width: geo.gutterW }}
          >
            {!grid.readOnly && (
              <GridCheckbox
                state={selectState}
                label="Select all rows"
                tabbable
                onToggle={() =>
                  grid.setSelectedIds(
                    selectState === "on"
                      ? grid.selectedIds.filter((id) => !allIds.includes(id))
                      : [...new Set([...grid.selectedIds, ...allIds])],
                  )
                }
              />
            )}
          </div>
        )}
        {grid.visibleColumns.map((col, ci) => {
          const pinnedCol = ci < grid.pinnedCount;
          const sortAt = grid.sort.findIndex((s) => s.key === col.key);
          const sortDir = sortAt >= 0 ? grid.sort[sortAt]!.dir : null;
          const groupable = col.groupable ?? !(isNumeric(col));
          const grouped = grid.groupBy.includes(col.key);
          return (
            <div
              key={col.key}
              role="columnheader"
              aria-colindex={ci + (rowSelection ? 2 : 1)}
              aria-sort={sortDir ? (sortDir === "asc" ? "ascending" : "descending") : undefined}
              className={`group/head relative flex shrink-0 items-center ${pinnedCol ? `sticky z-20 bg-[color-mix(in_oklab,var(--surface-muted)_60%,var(--surface))] ${PINNED_SHADOW}` : `bg-surface ${CELL_SHADOW}`}`}
              style={{ width: geo.widths[ci], insetInlineStart: pinnedCol ? geo.offsets[ci] : undefined }}
            >
              <button
                type="button"
                disabled={col.sortable === false}
                aria-label={`${col.label}. Sort, shift to add a sort key. Alt and arrow keys resize`}
                className={`flex h-full min-w-0 flex-1 items-center gap-1 px-3 text-[13px] font-medium ${isNumeric(col) ? "justify-center text-center" : "text-start"}`}
                onClick={(e) => onSortClick(col, e.shiftKey)}
                onKeyDown={(e) => {
                  if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
                    e.preventDefault();
                    const delta = (e.key === "ArrowRight" ? 16 : -16) * (document.dir === "rtl" ? -1 : 1);
                    grid.setWidths((w) => ({
                      ...w,
                      [col.key]: Math.min(560, Math.max(col.minWidth ?? 72, (w[col.key] ?? col.width ?? 140) + delta)),
                    }));
                  }
                }}
              >
                <span
                  className="min-w-0 truncate"
                  style={isNumeric(col) ? { maxWidth: Math.max(24, (geo.widths[ci] ?? 96) - 64) } : undefined}
                >
                  {col.label}
                </span>
                {sortDir &&
                  (sortDir === "asc" ? (
                    <ArrowUp className="size-3.5 shrink-0 text-secondary" />
                  ) : (
                    <ArrowDown className="size-3.5 shrink-0 text-secondary" />
                  ))}
                {sortDir && grid.sort.length > 1 && (
                  <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-surface-muted text-[10px] text-secondary">
                    {sortAt + 1}
                  </span>
                )}
              </button>
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    aria-label={`${col.label} column options`}
                    className="me-1.5 flex size-6 shrink-0 items-center justify-center rounded-lg text-secondary opacity-0 transition-opacity hover:bg-surface-muted focus-visible:opacity-100 group-hover/head:opacity-100 [@media(hover:none)]:opacity-100 [&_svg]:size-3.5"
                  >
                    <ChevronDown />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content className={MENU_CLASS} align="start" sideOffset={4}>
                    <DropdownMenu.Item
                      className={MENU_ITEM_CLASS}
                      disabled={col.sortable === false}
                      onSelect={() => grid.setSort([{ key: col.key, dir: "asc" }])}
                    >
                      <ArrowUp /> Sort ascending
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      className={MENU_ITEM_CLASS}
                      disabled={col.sortable === false}
                      onSelect={() => grid.setSort([{ key: col.key, dir: "desc" }])}
                    >
                      <ArrowDown /> Sort descending
                    </DropdownMenu.Item>
                    {sortDir && (
                      <DropdownMenu.Item
                        className={MENU_ITEM_CLASS}
                        onSelect={() => grid.setSort(grid.sort.filter((s) => s.key !== col.key))}
                      >
                        <ArrowUpDown /> Clear sort
                      </DropdownMenu.Item>
                    )}
                    <DropdownMenu.Separator className="mx-2 my-1.5 h-px bg-border-subtle" />
                    {col.filterable !== false && (
                      <DropdownMenu.Item className={MENU_ITEM_CLASS} onSelect={() => grid.setFilterRowOpen(true)}>
                        <ListFilter /> Filter
                      </DropdownMenu.Item>
                    )}
                    {groupable && !grid.readOnly && (
                      <DropdownMenu.Item
                        className={MENU_ITEM_CLASS}
                        onSelect={() =>
                          grid.setGroupBy(grouped ? grid.groupBy.filter((k) => k !== col.key) : [...grid.groupBy, col.key])
                        }
                      >
                        <Rows3 /> {grouped ? `Ungroup by ${col.label}` : `Group by ${col.label}`}
                      </DropdownMenu.Item>
                    )}
                    <DropdownMenu.Item
                      className={MENU_ITEM_CLASS}
                      onSelect={() =>
                        grid.setPinned(
                          grid.pinned.includes(col.key)
                            ? grid.pinned.filter((k) => k !== col.key)
                            : [...grid.pinned, col.key],
                        )
                      }
                    >
                      {grid.pinned.includes(col.key) ? <PinOff /> : <Pin />}
                      {grid.pinned.includes(col.key) ? "Unpin column" : "Pin column"}
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      className={MENU_ITEM_CLASS}
                      onSelect={() => grid.setHidden([...grid.hidden, col.key])}
                    >
                      <EyeOff /> Hide column
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
              <ResizeHandle grid={grid} col={col} width={geo.widths[ci]!} />
            </div>
          );
        })}
      </div>
      {grid.filterRowOpen && <FilterRow grid={grid} geo={geo} focusGrid={focusGrid} />}
    </div>
  );
}

function ResizeHandle({ grid, col, width }: { grid: GridState; col: DataGridColumn; width: number }) {
  return (
    <span
      aria-hidden
      className="absolute end-0 top-0 z-10 h-full w-2 cursor-col-resize touch-none"
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const startX = e.clientX;
        const rtl = document.dir === "rtl";
        const move = (ev: PointerEvent) => {
          const delta = (ev.clientX - startX) * (rtl ? -1 : 1);
          grid.setWidths((w) => ({
            ...w,
            [col.key]: Math.min(560, Math.max(col.minWidth ?? 72, width + delta)),
          }));
        };
        const up = () => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
      }}
    />
  );
}

