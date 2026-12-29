# Data grid

A spreadsheet grid with range selection, inline editing, a fill handle, and animated sorting.

## When to use

- Editing many values in place like a spreadsheet, such as budgets, price lists, or inventory.
- Data people move to and from Excel or Google Sheets with copy and paste.
- Work that needs range selection, a fill handle, fill down, and undo.
- Large tables, up to tens of thousands of rows, that people filter, sort, group with subtotals, and total.
- Server data too large to send at once, loaded in blocks as people scroll through a dataSource.
- Finance tables with many period columns, date columns, and exports people open in Excel.
- Bulk work on checked rows: copy, CSV export, delete, or your own actions.

## When not to use

- Use sortable-data-table for read-only records with sorting and row selection.
- Use a form when people edit one record at a time.
- Use a card list or card grid when each record needs rich content like images or long text.

## Installation

```bash
npx shadcn@latest add @arsh/data-grid
```

## Usage

```tsx
import { useState } from "react";
import { Archive } from "lucide-react";
import { DataGrid, type DataGridColumn, type DataGridRow, type DataGridSort } from "@/components/arsh/components/data-grid";

const columns: DataGridColumn[] = [
  { key: "item", label: "Item", width: 180, pinned: true },
  { key: "status", label: "Status", type: "select", options: ["Planned", "Active", "Done"] },
  { key: "q1", label: "Q1", type: "currency" },
  { key: "q2", label: "Q2", type: "currency" },
  { key: "margin", label: "Margin", type: "percent", decimals: 1, editable: false },
  { key: "notes", label: "Notes", hidden: true, aggregate: "count" },
];

export function Budget() {
  const [rows, setRows] = useState<DataGridRow[]>([
    { id: "r1", item: "Design", status: "Active", q1: 12000, q2: 14500, margin: 32.5, notes: "" },
    { id: "r2", item: "Hosting", status: "Planned", q1: 3200, q2: 3400, margin: 18, notes: "Annual plan" },
  ]);
  const [sort, setSort] = useState<DataGridSort[]>([{ key: "q1", dir: "desc" }]);
  return (
    <DataGrid
      label="Budget"
      columns={columns}
      rows={rows}
      onRowsChange={setRows}
      sort={sort}
      onSortChange={setSort}
      maxHeight={480}
      exportFileName="budget-2026"
      bulkActions={[{ label: "Archive", icon: <Archive size={16} aria-hidden />, onAction: checked => console.log(checked.map(r => r.id)) }]}
    />
  );
}
```

## API reference

### DataGrid

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `columns` (required) | `DataGridColumn[]` | – | Column definitions in definition order. Pinned columns are drawn first. |
| `label` (required) | `string` | – | Accessible name for the grid. Also names the exported CSV file. |
| `rows` / `defaultRows` / `onRowsChange` | `DataGridRow[]` | – | Controlled or uncontrolled rows; onRowsChange gets the full list after every edit, fill, paste, cut, clear, delete, undo, or redo. |
| `maxHeight` | `number` | `400` | Tallest the scrolling area grows before it scrolls, in px. |
| `sort` / `defaultSort` / `onSortChange` | `DataGridSort[]` | `[]` | Sort keys in priority order. |
| `filters` / `defaultFilters` / `onFiltersChange` | `DataGridFilters` | `{}` | Column filters keyed by column key. The filter row starts open when any filter is set. |
| `selectedRowIds` / `defaultSelectedRowIds` / `onSelectedRowIdsChange` | `string[]` | `[]` | Checked row ids, reported in data order. |
| `hiddenColumns` / `defaultHiddenColumns` / `onHiddenColumnsChange` | `string[]` | columns with `hidden: true` | Hidden column keys. |
| `pinnedColumns` / `defaultPinnedColumns` / `onPinnedColumnsChange` | `string[]` | pinned columns, else the first | Pinned column keys. |
| `density` / `defaultDensity` / `onDensityChange` | `"compact" \| "standard" \| "comfortable"` | `"standard"` | Row density: 32, 40, or 48px rows. |
| `rowSelection` | `boolean` | `true` | Shows the row gutter with row numbers and checkboxes. |
| `rowNumbers` | `boolean` | `true` | Shows the row number in the gutter. When false the gutter narrows to 40px and checkboxes always show. |
| `selectionStats` | `boolean` | `true` | Shows the active cell address and Count, Sum, and Average in the status bar. |
| `toolbar` | `boolean` | `true` | Shows search, undo and redo, filters, columns, density, and export. |
| `totals` | `boolean` | `true` | Shows the sticky totals row over every row the filters keep. |
| `groupBy` / `defaultGroupBy` / `onGroupByChange` | `string[]` | `[]` | Group-by column keys, outermost first, with subtotals per aggregate. |
| `exportFormats` | `("csv" \| "xlsx")[]` | `["csv"]` | Formats Export offers; more than one opens a menu. xlsx keeps formats, widths, frozen header and pinned columns, bold totals, and groups as outlined SUBTOTAL rows. |
| `dataSource` | `DataGridDataSource` | – | Loads server rows in blocks while scrolling. Read only, no grouping, exports checked rows only. Keep it stable with useMemo. |
| `bulkActions` | `DataGridBulkAction[]` | – | Extra actions for checked rows, between Export and Delete. |
| `canDeleteRows` | `boolean` | `true` | Shows Delete for checked rows. Deleting can be undone. |
| `exportFileName` | `string` | slug of label | Export file name without the extension. |
| `loading` | `boolean` | `false` | Shows six placeholder rows and sets aria-busy. |
| `emptyMessage` | `string` | `"No rows yet"` | Shown when there are no rows at all. |

### DataGridColumn

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `key` (required) | `string` | – | Row field this column reads and writes. |
| `label` (required) | `string` | – | Header text, also used in CSV and copied headers. |
| `width` / `minWidth` | `number` | `140` / `72` | Starting width; resize stops at 560px. The last column absorbs spare width. |
| `type` | `"text" \| "number" \| "currency" \| "percent" \| "select" \| "date"` | `"text"` | Numeric types align end, parse typed numbers, and total. Date stores an ISO day string and edits with a calendar. |
| `dateFormat` | `Intl.DateTimeFormatOptions` | short month, day, year | Date display, en-US and UTC so a day never shifts. |
| `decimals` | `number` | `0` | Decimal places for numeric values. |
| `editable` | `boolean` | `true` | false makes the column read only; edits, pastes, fills, and clears skip it. |
| `options` | `string[]` | distinct values | Select choices; also sets the sort order. |
| `pinned` / `hidden` | `boolean` | – | Starts pinned to the inline-start edge / hidden. |
| `aggregate` | `"sum" \| "average" \| "min" \| "max" \| "count" \| "none"` | sum, average for percent | Totals row aggregate. |
| `sortable` / `filterable` / `groupable` | `boolean` | `true` / `true` / text-like only | Header sort, filter cell, and Group by availability. |
| `renderCell` | `(value, row) => ReactNode` | – | Custom cell content; editing, copy, and totals still use the raw value. |

### Types and model helpers

Exported types: `DataGridValue`, `DataGridRow`, `DataGridSort`, `DataGridFilters`, `DataGridColumnType`, `DataGridRowsRequest`, `DataGridRowsResult`, `DataGridExportFormat`, `DataGridExportNode`, `DataGridAggregate`, `DataGridDensity`, `DataGridProps`, `DataGridBulkAction`, `DataGridDataSource`.

Pure helpers from `data-grid-model.ts`: `format`, `parse` (numbers accept $, %, commas, spaces, accounting parentheses; select matches without case), `parseDay` / `formatDay` / `isIsoDay` (refuses ambiguous all-number dates), `dateFilter` and `numberFilter` (comparisons and `a..b` ranges), `rowMatcher`, `sortRows` (stable, empty cells sink), `aggregate` / `defaultAggregate`, and `extend` (fill series for numbers and daily/monthly dates). Clipboard helpers from `data-grid-clipboard.ts`: `toTsv` / `parseTsv` / `toHtml` / `parseHtmlTable` / `toCsv`. `toXlsx(columns, nodes, options)` from `data-grid-xlsx.ts` writes a workbook with no dependencies.

## Keyboard interactions

Arrow keys move the active cell; Shift extends the range; Cmd/Ctrl + arrows jump to edges; Home/End and Cmd/Ctrl + Home/End move within the row or grid; PageUp/PageDown move by a page. Cmd/Ctrl + A selects all; Ctrl + Space extends to whole columns; Shift + Space checks rows. Enter or F2 edits keeping the value; typing replaces it and arrows then commit and move. Alt + ArrowDown opens the select list or date calendar. Enter/Shift + Enter and Tab/Shift + Tab commit and move; an invalid value stays open and is marked. Escape closes popups, cancels edits, collapses the range, or clears checked rows. Delete/Backspace clears the range. Cmd/Ctrl + D fills down; Cmd/Ctrl + C/X/V copy, cut, and paste with Excel and Sheets; Cmd/Ctrl + Z and Cmd/Ctrl + Shift + Z / Y undo and redo. Shift + click a header adds a sort key; plain click cycles ascending, descending, off. Alt + ArrowLeft/Right on a header resizes by 16px. Enter or ArrowDown in search or a filter returns focus to the grid; Escape clears the input or returns.

## Accessibility

One focusable `role="grid"` (or `treegrid` when grouped) with aria-multiselectable, aria-rowcount, aria-colcount, aria-busy while loading, and the active cell exposed through aria-activedescendant. Rows and cells carry aria-rowindex and aria-colindex; cells report aria-selected and aria-readonly; headers are columnheaders with aria-sort. The editor is labelled by column and row and sets aria-invalid on a bad value; select and date editors are comboboxes. Row checkboxes stay out of the tab order; select-all is tabbable with a mixed state. Number and date filter inputs describe their syntax and set aria-invalid. Edits, sorts, checks, copies, pastes, fills, undo, and redo are announced in a polite live region, as is the row count. Totals and subtotal cells carry full labels such as "Q1 sum $15,200". Group rows carry aria-level and aria-expanded. Rows still loading from a data source render as placeholders with aria-busy.

## Motion

The selection rectangle and active cell spring between ranges on the snappy spring; scrolling and column resizing snap them. After a sort, rows slide to their new place over 700ms. Pasted, filled, undone, and redone cells flash a wash that fades over 0.9s. The toolbar swaps to bulk actions with a short slide, fade, and blur; status messages enter the same way. Totals, the selection summary, and the checked count roll. An invalid edit shakes once. Menus and the option list fade and scale in from their anchor. A group's chevron turns on the spring curve. Reduced motion jumps the selection, drops the row slide, shake, and skeleton pulse, and keeps short fades.

## Responsive & RTL

The grid scrolls in both directions inside maxHeight; the header and totals row stay sticky, and pinned columns and the row gutter stay at the inline-start edge, scaled down to about half the grid width on narrow grids. Layout reacts to the grid's own width: below 640px toolbar buttons become icons, below 460px the row count and undo/redo hide, below 480px the status message wraps. On touch a pan scrolls, a tap selects, a second tap edits, and only the fill handle takes over a drag. Checkboxes and header menu buttons are always visible without hover. All layout uses logical properties, so `dir="rtl"` mirrors the gutter, pinned columns, selection, and arrow-key movement; numeric values stay bidi-isolated by alignment.

## Notes for AI agents

Choose it when people edit many values in place like a spreadsheet; use sortable-data-table for read-only records. Every row needs a unique, stable id; keep rows from onRowsChange to persist edits. Use number, currency, or percent so parsing, alignment, totals, and the status sum work; store raw numbers, not formatted strings. Mark computed columns editable: false and give select columns options. Copy writes TSV plus an HTML table; paste reads HTML first, then TSV, tiles whole multiples of the clipboard, and reports values that do not parse. A sort reorders once — editing does not re-sort or re-filter. Undo holds 100 steps over edits, fills, pastes, clears, and deletes; view state is not undone. Text filters match accent-insensitive substrings, `=` is exact, `!` excludes; quick search matches every word across visible columns. For server data pass a dataSource; sort, filters, and search go with each request. Date values stay ISO day strings with no time zone shift. Grouping reuses each column's aggregate for subtotals, and grouped xlsx exports write SUBTOTAL formulas.
