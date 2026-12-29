import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Copy, Download, Redo2, Search, SlidersHorizontal, Trash2, Undo2, X } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { MENU_CLASS, MENU_ITEM_CLASS, TOOL_BTN_CLASS } from "./shared";
import { ColumnsMenu, DensityMenu } from "./toolbar-menus";
import type { GridState } from "./use-grid-state";
import type { DataGridExportFormat } from "./types";

export function Toolbar({
  grid,
  rowCount,
  onExport,
  onBulkCopy,
  onBulkDelete,
  focusGrid,
}: {
  grid: GridState;
  rowCount: number;
  onExport: (format: DataGridExportFormat, checkedOnly: boolean) => void;
  onBulkCopy: () => void;
  onBulkDelete: () => void;
  focusGrid: () => void;
}) {
  const { props } = grid;
  const reduced = useReducedMotion();
  const checked = grid.selectedIds.length;
  const formats = props.exportFormats ?? ["csv"];
  const activeFilters = Object.values(grid.filters).filter((f) => f !== "" && !(Array.isArray(f) && !f.length)).length;
  const transition = pickTransition(reduced, { duration: motionTokens.duration.fast, ease: motionTokens.ease.enter });

  const exportButton = (checkedOnly: boolean) =>
    formats.length === 1 ? (
      <button type="button" aria-label="Export" title="Export" className={TOOL_BTN_CLASS} onClick={() => onExport(formats[0]!, checkedOnly)}>
        <Download />
      </button>
    ) : (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button type="button" aria-label="Export" title="Export" className={TOOL_BTN_CLASS}>
            <Download />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content className={MENU_CLASS} align="end" sideOffset={6}>
            {formats.map((f) => (
              <DropdownMenu.Item key={f} className={MENU_ITEM_CLASS} onSelect={() => onExport(f, checkedOnly)}>
                <Download /> Export {f.toUpperCase()}
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    );

  return (
    <div className="relative flex h-[53px] items-center gap-2 px-3">
      <AnimatePresence mode="wait" initial={false}>
        {checked > 0 ? (
          <motion.div
            key="bulk"
            className="flex w-full items-center gap-2"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(4px)" }}
            transition={transition}
          >
            <button
              type="button"
              aria-label="Clear selection"
              className="flex h-8 w-8 items-center justify-center rounded-[14px] text-secondary transition-colors hover:bg-surface-muted [&_svg]:size-4"
              onClick={() => grid.setSelectedIds([])}
            >
              <X />
            </button>
            <span className="text-[13px] font-medium" aria-live="polite">
              <bdi dir="ltr">{checked.toLocaleString("en-US")} selected</bdi>
            </span>
            <span className="flex-1" />
            <button type="button" aria-label="Copy" title="Copy" className={TOOL_BTN_CLASS} onClick={onBulkCopy}>
              <Copy />
            </button>
            {(props.bulkActions ?? []).map((action) => (
              <button
                key={action.label}
                type="button"
                className={`${TOOL_BTN_CLASS} w-auto gap-1.5 px-2.5 text-[13px] font-medium ${action.tone === "danger" ? "text-danger" : ""}`}
                onClick={() => action.onAction(grid.rows.filter((r) => grid.selectedIds.includes(r.id)))}
              >
                {action.icon}
                <span className="@max-[639px]:hidden">{action.label}</span>
              </button>
            ))}
            {exportButton(true)}
            {props.canDeleteRows !== false && !grid.readOnly && (
              <button
                type="button"
                aria-label="Delete"
                title="Delete"
                className={`${TOOL_BTN_CLASS} text-danger`}
                onClick={onBulkDelete}
              >
                <Trash2 />
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="tools"
            className="flex w-full items-center gap-2"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(4px)" }}
            transition={transition}
          >
            <label className="flex h-8 w-60 max-w-[46%] items-center gap-2 rounded-full border border-border-subtle bg-surface ps-3 pe-3 transition-colors focus-within:border-border-strong @max-[639px]:w-44">
              <Search className="size-4 shrink-0 text-muted" />
              <input
                value={grid.search}
                onChange={(e) => grid.setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === "ArrowDown") {
                    e.preventDefault();
                    focusGrid();
                  } else if (e.key === "Escape") {
                    if (grid.search) grid.setSearch("");
                    else focusGrid();
                  }
                }}
                placeholder="Search"
                aria-label="Search"
                className="h-full min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted"
              />
              {grid.search && (
                <button type="button" aria-label="Clear search" onClick={() => grid.setSearch("")} className="text-muted [&_svg]:size-3.5">
                  <X />
                </button>
              )}
            </label>
            <span className="ps-1 text-xs whitespace-nowrap text-secondary @max-[459px]:hidden" aria-live="polite">
              <bdi dir="ltr">{rowCount.toLocaleString("en-US")} rows</bdi>
            </span>
            <span className="flex-1" />
            <span className="flex items-center @max-[459px]:hidden">
              <button
                type="button"
                aria-label="Undo"
                title="Undo"
                className={`${TOOL_BTN_CLASS} rounded-e-none border-e-0`}
                disabled={!grid.canUndo || grid.readOnly}
                onClick={grid.undo}
              >
                <Undo2 />
              </button>
              <button
                type="button"
                aria-label="Redo"
                title="Redo"
                className={`${TOOL_BTN_CLASS} rounded-s-none`}
                disabled={!grid.canRedo || grid.readOnly}
                onClick={grid.redo}
              >
                <Redo2 />
              </button>
            </span>
            <span className="mx-1 h-5 w-px bg-border @max-[459px]:hidden" aria-hidden />
            <button
              type="button"
              aria-label="Filters"
              title="Filters"
              aria-pressed={grid.filterRowOpen}
              className={`${TOOL_BTN_CLASS} relative ${grid.filterRowOpen ? "bg-surface-muted" : ""}`}
              onClick={() => grid.setFilterRowOpen(!grid.filterRowOpen)}
            >
              <SlidersHorizontal />
              {activeFilters > 0 && (
                <span className="absolute -top-1 -end-1 flex size-4 items-center justify-center rounded-full bg-accent text-[10px] font-medium text-accent-foreground">
                  {activeFilters}
                </span>
              )}
            </button>
            <ColumnsMenu grid={grid} />
            <DensityMenu grid={grid} />
            {exportButton(false)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
