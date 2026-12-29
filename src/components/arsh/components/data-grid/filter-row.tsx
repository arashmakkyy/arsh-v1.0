import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronDown } from "lucide-react";
import { useState } from "react";
import { dateFilter, isNumeric, numberFilter } from "./data-grid-model";
import { MENU_CLASS, MENU_ITEM_CLASS } from "./shared";
import { PINNED_SHADOW, type Geometry } from "./header";
import type { GridState } from "./use-grid-state";
import type { DataGridColumn } from "./types";

const CELL_SHADOW = "shadow-[inset_-1px_0_0_var(--border-subtle)] rtl:shadow-[inset_1px_0_0_var(--border-subtle)]";

export function FilterRow({ grid, geo, focusGrid }: { grid: GridState; geo: Geometry; focusGrid: () => void }) {
  const rowSelection = grid.props.rowSelection !== false;
  const setFilter = (key: string, value: string | string[]) => {
    const next = { ...grid.filters };
    if (value === "" || (Array.isArray(value) && !value.length)) delete next[key];
    else next[key] = value;
    grid.setFilters(next);
  };
  const anyActive = Object.keys(grid.filters).length > 0;
  return (
    <div className="flex h-[37px] border-b border-border-subtle bg-surface">
      {rowSelection && (
        <div
          className={`sticky start-0 z-20 flex shrink-0 items-center justify-center bg-surface ${PINNED_SHADOW}`}
          style={{ width: geo.gutterW }}
        >
          {anyActive && (
            <button
              type="button"
              className="text-[11px] font-medium text-secondary hover:text-foreground"
              onClick={() => grid.setFilters({})}
            >
              Clear
            </button>
          )}
        </div>
      )}
      {grid.visibleColumns.map((col, ci) => {
        const pinnedCol = ci < grid.pinnedCount;
        const value = grid.filters[col.key];
        return (
          <div
            key={col.key}
            className={`flex shrink-0 items-center px-1.5 ${pinnedCol ? `sticky z-20 bg-[color-mix(in_oklab,var(--surface-muted)_60%,var(--surface))] ${PINNED_SHADOW}` : `bg-surface ${CELL_SHADOW}`}`}
            style={{ width: geo.widths[ci], insetInlineStart: pinnedCol ? geo.offsets[ci] : undefined }}
          >
            {col.filterable === false ? null : col.type === "select" ? (
              <SelectFilter grid={grid} col={col} value={Array.isArray(value) ? value : []} onChange={(v) => setFilter(col.key, v)} />
            ) : (
              <TextFilter
                col={col}
                value={typeof value === "string" ? value : ""}
                onChange={(v) => setFilter(col.key, v)}
                focusGrid={focusGrid}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function TextFilter({
  col,
  value,
  onChange,
  focusGrid,
}: {
  col: DataGridColumn;
  value: string;
  onChange: (v: string) => void;
  focusGrid: () => void;
}) {
  const invalid =
    value !== "" &&
    ((isNumeric(col) && numberFilter(value) === "invalid") || (col.type === "date" && dateFilter(value) === "invalid"));
  const placeholder = isNumeric(col) ? "> 100" : col.type === "date" ? "2026-03" : "Contains";
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === "ArrowDown") {
          e.preventDefault();
          focusGrid();
        } else if (e.key === "Escape") {
          if (value) onChange("");
          else focusGrid();
        }
      }}
      placeholder={placeholder}
      aria-label={`Filter ${col.label}`}
      aria-invalid={invalid || undefined}
      aria-describedby={isNumeric(col) ? undefined : undefined}
      title={isNumeric(col) ? "Use >100, <=50, !=0, or 10..50" : col.type === "date" ? "Use a day, 2026-03, >2026-01-01, or a range" : undefined}
      className={`h-7 w-full min-w-0 rounded-lg bg-transparent px-1.5 text-[13px] outline-none placeholder:text-muted hover:bg-surface-muted focus:bg-surface-muted ${invalid ? "text-danger ring-1 ring-danger" : ""} ${isNumeric(col) ? "text-end" : ""}`}
    />
  );
}

function SelectFilter({
  grid,
  col,
  value,
  onChange,
}: {
  grid: GridState;
  col: DataGridColumn;
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const options = grid.optionsFor(col);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={`Filter ${col.label}`}
          className="flex h-7 w-full items-center justify-between gap-1 rounded-lg px-1.5 text-[13px] outline-none hover:bg-surface-muted focus:bg-surface-muted"
        >
          <span className={`truncate ${value.length ? "" : "text-muted"}`}>
            {value.length === 0 ? "All" : value.length === 1 ? value[0] : `${value.length} selected`}
          </span>
          <ChevronDown className="size-3.5 shrink-0 text-muted" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className={`${MENU_CLASS} max-h-72 overflow-auto`} align="start" sideOffset={4}>
          <div role="group" aria-label={`${col.label} filter options`}>
            {options.map((option) => {
              const on = value.includes(option);
              return (
                <button
                  key={option}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  className={`${MENU_ITEM_CLASS} w-full`}
                  onClick={() => onChange(on ? value.filter((v) => v !== option) : [...value, option])}
                >
                  <span
                    className={`flex size-4 items-center justify-center rounded border ${on ? "border-accent bg-accent text-accent-foreground" : "border-border-strong text-transparent"}`}
                  >
                    <Check className="size-3" strokeWidth={2.5} />
                  </span>
                  <span className="flex-1 truncate text-start">{option}</span>
                </button>
              );
            })}
            {value.length > 0 && (
              <button type="button" className={`${MENU_ITEM_CLASS} w-full text-secondary`} onClick={() => onChange([])}>
                Clear filter
              </button>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
