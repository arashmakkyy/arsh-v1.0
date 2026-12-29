import { toCsv, toHtml, toTsv } from "./data-grid-clipboard";
import { format } from "./data-grid-model";
import { toXlsx } from "./data-grid-xlsx";
import type { GridState, ViewNode } from "./use-grid-state";
import type { DataGridExportFormat, DataGridExportNode, DataGridRow } from "./types";

function download(name: string, data: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportData(
  grid: GridState,
  nodes: ViewNode[],
  formatKind: DataGridExportFormat,
  checkedOnly: boolean,
): void {
  const columns = grid.visibleColumns;
  const checkedRows = grid.rows.filter((r) => grid.selectedIds.includes(r.id));
  const viewRows = grid.view.filteredIds
    .map((id) => grid.rowsById.get(id))
    .filter((r): r is DataGridRow => Boolean(r));
  const rows = checkedOnly || grid.readOnly ? checkedRows : viewRows;
  const slug =
    grid.props.exportFileName ??
    grid.props.label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (formatKind === "csv") {
    download(`${slug}.csv`, toCsv(columns, rows), "text/csv;charset=utf-8");
  } else {
    let exportNodes: DataGridExportNode[] = rows;
    if (!checkedOnly && grid.groupBy.length) {
      const build = (list: ViewNode[], level: number): DataGridExportNode[] => {
        const out: DataGridExportNode[] = [];
        let i = 0;
        while (i < list.length) {
          const node = list[i]!;
          if (node.kind === "row") {
            const row = grid.rowsById.get(node.id);
            if (row) out.push(row);
            i++;
          } else if (node.level === level) {
            const children: ViewNode[] = [];
            i++;
            while (i < list.length && !(list[i]!.kind === "group" && (list[i] as { level: number }).level <= level)) {
              children.push(list[i]!);
              i++;
            }
            out.push({ label: node.label, children: build(children, level + 1) });
          } else i++;
        }
        return out;
      };
      exportNodes = build(nodes, 0);
    }
    const bytes = toXlsx(columns, exportNodes, {
      sheetName: grid.props.label,
      freezeColumns: grid.pinnedCount,
      totals: grid.props.totals !== false,
      widths: grid.widths,
    });
    download(
      `${slug}.xlsx`,
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer,
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
  }
  grid.setMessage(`Exported ${rows.length.toLocaleString("en-US")} rows`);
}

export async function bulkCopy(grid: GridState): Promise<void> {
  const rows = grid.rows.filter((r) => grid.selectedIds.includes(r.id));
  const matrix = [
    grid.visibleColumns.map((c) => c.label),
    ...rows.map((row) => grid.visibleColumns.map((c) => format(row[c.key], c))),
  ];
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
  grid.setMessage(`Copied ${rows.length} ${rows.length === 1 ? "row" : "rows"}`);
}

export function bulkDelete(grid: GridState): void {
  const count = grid.selectedIds.length;
  grid.commitRows(
    grid.rows.filter((r) => !grid.selectedIds.includes(r.id)),
    undefined,
    `Deleted ${count} ${count === 1 ? "row" : "rows"}. Undo to restore`,
  );
  grid.setSelectedIds([]);
}
