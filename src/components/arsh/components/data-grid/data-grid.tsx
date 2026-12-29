import { useReducedMotion } from "motion/react";
import { useMemo } from "react";
import { pasteMatrix } from "./actions";
import { bulkCopy, bulkDelete } from "./export-actions";
import { exportData } from "./export-actions";
import { CellEditor } from "./editor";
import { Header } from "./header";
import { GridRow } from "./rows";
import { SelectionOverlay, TotalsRow } from "./totals";
import { StatusBar } from "./status";
import { Toolbar } from "./toolbar";
import { useGridView } from "./use-grid-view";
import { useGridInput } from "./use-grid-input";
import type { DataGridProps, DataGridRow } from "./types";

export type {
  DataGridAggregate,
  DataGridBulkAction,
  DataGridColumn,
  DataGridColumnType,
  DataGridDataSource,
  DataGridDensity,
  DataGridExportFormat,
  DataGridExportNode,
  DataGridFilters,
  DataGridProps,
  DataGridRow,
  DataGridRowsRequest,
  DataGridRowsResult,
  DataGridSort,
  DataGridValue,
} from "./types";

export function DataGrid(props: DataGridProps) {
  const view = useGridView(props);
  const { grid, nodes, geo, rowH, editing, setEditing, focusGrid } = view;
  const { rootRef, scrollerRef, gridRef, containerW, setScroll, fillTarget, bodyH, firstVisible, lastVisible, selRect, activeRect, rectFor, rowAt, commitEdit, startEdit, onSortClick, maxHeight, slideMap } = view;
  const { cellPointer, fillStart, onKeyDown } = useGridInput(view);
  const reduced = useReducedMotion();
  const totalsRows = useMemo(
    () =>
      grid.view.filteredIds
        .map((id) => grid.rowsById.get(id))
        .filter((r): r is DataGridRow => Boolean(r)),
    [grid.view.filteredIds, grid.rowsById],
  );
  const rowCount = grid.readOnly ? grid.remoteCount : grid.view.filteredIds.length;
  const isEmpty = !props.loading && nodes.length === 0;
  const filteredOut = isEmpty && (grid.search || Object.keys(grid.filters).length > 0) && grid.rows.length > 0;

  const editingRow = editing ? rowAt(editing.r) : null;
  const editingCol = editing ? grid.visibleColumns[editing.c] : null;

  return (
    <div
      ref={rootRef}
      className={`@container relative overflow-hidden rounded-[20px] border border-border bg-surface font-sans text-foreground ${props.className ?? ""}`}
    >
      {props.toolbar !== false && (
        <Toolbar
          grid={grid}
          rowCount={rowCount}
          onExport={(f, checkedOnly) => exportData(grid, nodes, f, checkedOnly)}
          onBulkCopy={() => void bulkCopy(grid)}
          onBulkDelete={() => bulkDelete(grid)}
          focusGrid={focusGrid}
        />
      )}
      <div
        ref={scrollerRef}
        className="overflow-auto overscroll-contain"
        style={{ maxHeight }}
        onScroll={(e) => {
          const el = e.currentTarget;
          setScroll({ top: el.scrollTop, left: el.scrollLeft });
        }}
      >
        <div
          ref={gridRef}
          role={grid.groupBy.length ? "treegrid" : "grid"}
          aria-label={props.label}
          aria-multiselectable
          aria-rowcount={nodes.length + 1}
          aria-colcount={grid.visibleColumns.length + (props.rowSelection === false ? 0 : 1)}
          aria-busy={props.loading || undefined}
          aria-activedescendant={nodes.length ? `dg-cell-${grid.anchor.r}-${grid.anchor.c}` : undefined}
          tabIndex={0}
          className="relative outline-none select-none"
          style={{ width: geo.totalW }}
          onKeyDown={onKeyDown}
          onPaste={(e) => {
            const html = e.clipboardData.getData("text/html");
            const text = e.clipboardData.getData("text/plain");
            if (html || text) {
              e.preventDefault();
              if (html) {
                void import("./data-grid-clipboard").then(({ parseHtmlTable, parseTsv }) => {
                  const matrix = parseHtmlTable(html);
                  pasteMatrix(grid, nodes, matrix ?? parseTsv(text));
                });
              } else {
                void import("./data-grid-clipboard").then(({ parseTsv }) => pasteMatrix(grid, nodes, parseTsv(text)));
              }
            }
          }}
        >
          <Header grid={grid} geo={geo} onSortClick={onSortClick} focusGrid={focusGrid} />
          <div className="relative" style={{ height: props.loading ? 6 * rowH : bodyH }}>
            {props.loading &&
              Array.from({ length: 6 }, (_, i) => (
                <div
                  key={i}
                  aria-hidden
                  className="absolute start-0 flex border-b border-border-subtle"
                  style={{ top: i * rowH, height: rowH, width: geo.totalW }}
                >
                  {grid.visibleColumns.map((col, ci) => (
                    <div key={col.key} className="flex shrink-0 items-center px-3" style={{ width: geo.widths[ci] }}>
                      <span className="h-3.5 w-3/5 animate-pulse rounded bg-surface-muted" />
                    </div>
                  ))}
                </div>
              ))}
            {!props.loading &&
              nodes.slice(firstVisible, lastVisible + 1).map((node, i) => {
                const viewIndex = firstVisible + i;
                return (
                  <GridRow
                    key={node.kind === "group" ? node.key : node.id}
                    grid={grid}
                    geo={geo}
                    node={node}
                    row={rowAt(viewIndex)}
                    viewIndex={viewIndex}
                    rowH={rowH}
                    top={viewIndex * rowH}
                    slideFrom={node.kind === "row" ? (slideMap.get(node.id) ?? null) : null}
                    onCellPointer={cellPointer}
                    onCellDouble={(r, c) => startEdit(r, c)}
                  />
                );
              })}
            {!props.loading && editing && editingRow && editingCol && (
              <CellEditor
                column={editingCol}
                row={editingRow}
                editing={editing}
                options={grid.optionsFor(editingCol)}
                style={{
                  insetInlineStart: (geo.offsets[editing.c] ?? 0) + 1,
                  top: editing.r * rowH + 2,
                  width: (geo.widths[editing.c] ?? 140) - 3,
                  height: rowH - 4,
                }}
                onCommit={commitEdit}
                onCancel={() => {
                  setEditing(null);
                  focusGrid();
                }}
              />
            )}
            {!props.loading && !editing && (
              <SelectionOverlay
                rect={selRect}
                activeRect={activeRect}
                fillPreview={fillTarget ? rectFor(fillTarget.r1, fillTarget.r2, fillTarget.c1, fillTarget.c2) : null}
                onFillStart={fillStart}
                reduced={reduced}
              />
            )}
            {isEmpty && (
              <div
                className="absolute start-0 flex flex-col items-center justify-center gap-2 text-[13px] text-secondary"
                style={{ width: Math.min(geo.totalW, containerW || geo.totalW), height: 160 }}
              >
                <span>{filteredOut ? "No rows match" : (props.emptyMessage ?? "No rows yet")}</span>
                {filteredOut && (
                  <button
                    type="button"
                    className="rounded-full border border-border px-3 py-1 font-medium text-foreground hover:bg-surface-muted"
                    onClick={() => {
                      grid.setFilters({});
                      grid.setSearch("");
                    }}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </div>
          {props.totals !== false && !props.loading && (
            <TotalsRow grid={grid} geo={geo} rows={totalsRows} remoteTotals={grid.remoteTotals} />
          )}
        </div>
      </div>
      <StatusBar grid={grid} nodes={nodes} />
    </div>
  );
}
