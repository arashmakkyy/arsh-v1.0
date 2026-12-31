# Pivot Builder

A pivot table builder where you drag dimensions and measures into Rows, Columns, Values and Filters wells, with a live preview while you hover, per value aggregation, subtotals, a grand total, heat shading, collapsible row groups, swap and CSV export.

## When to use

- Self-serve analysis where the viewer picks the rows, columns and measures.
- Internal reporting screens that replace a spreadsheet pivot table.
- Exploring a flat export before deciding which fixed chart or report to build.

## When not to use

- Use a data grid to browse, edit or select individual records; the pivot only shows aggregates.
- Use a tree table for a hierarchy that already exists in the data.
- Use a fixed chart when the question is already known.

## Installation

```bash
npx shadcn@latest add @arsh/pivot-builder
```

## Usage

```tsx
import { PivotBuilder, type PivotField } from "@/components/arsh/blocks/pivot-builder";

const fields: PivotField[] = [
  { id: "team", label: "Team", kind: "dimension" },
  { id: "month", label: "Month", kind: "dimension", values: ["Jan", "Feb", "Mar"] },
  { id: "hours", label: "Hours", kind: "measure", format: "number", aggs: ["sum", "average", "percent"] },
];

export function TimeReport({ rows }: { rows: { team: string; month: string; hours: number }[] }) {
  return (
    <PivotBuilder
      title="Logged hours"
      description="Q1 2026, all teams"
      records={rows}
      fields={fields}
      defaultLayout={{
        filters: [],
        columns: [{ id: "c-month", field: "month" }],
        rows: [{ id: "r-team", field: "team" }],
        values: [{ id: "v-hours", field: "hours", agg: "sum", heat: true }],
      }}
      fileName="logged-hours.csv"
      onLayoutChange={(layout) => saveView(layout)}
    />
  );
}
```

Render `<PivotBuilder />` with no props for the Ridgeline Coffee demo (1,184 seeded 2025 orders).

## API reference

### PivotBuilder

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `records` | `PivotRecord[]` | `pivotOrders` | Flat records to aggregate, one object per row keyed by field id. |
| `fields` | `PivotField[]` | `pivotFields` | `{ id, label, kind, values?, format?, aggs? }`. `values` sets dimension order; `format` is currency, number, percent or text; `aggs` lists offered aggregations, first is the default. |
| `defaultLayout` | `PivotLayout` | `starterLayout` | Opening lanes `{ filters, columns, rows, values }` of `{ id, field, agg?, heat? }` chips. Empty lists open on the empty state. |
| `defaultExclusions` | `PivotExclusions` | `{}` | Values hidden by the Filters lane, keyed by field id. Only fields placed in Filters apply. |
| `title` | `string` | `"Sales pivot"` | Heading. |
| `description` | `string` | `"Ridgeline Coffee orders, January to December 2025"` | Line under the heading; empty string hides it. |
| `fileName` | `string` | `"ridgeline-sales-pivot.csv"` | Export CSV file name. |
| `onLayoutChange` | `(layout: PivotLayout) => void` | – | Called after every committed lane, aggregation or heat change. Hover previews do not call it. |
| `className` | `string` | – | Class on the root element. |

### Aggregations

Set per value chip from its menu; the same measure can sit in Values twice with different aggregations: `sum`, `average`, `count`, `distinct` (unique values, for text measures) and `percent` (share of the filtered grand total, shown as % of total).

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter / Space on a field | Opens the field menu: add a dimension to rows, columns or filters, or a measure to values with a chosen aggregation. |
| Enter / Space on a chip | Opens the chip menu: aggregation and heat for values, shown values for filters, move, reorder and remove. |
| Alt + Arrow left / Arrow right | Moves the focused chip one place within its well. |
| Delete / Backspace | Removes the focused chip. |
| Arrow keys in a menu, Escape | Move through menu items and close, returning focus to the chip. |
| Enter / Space on a row group | Expands or collapses that group; the corner button toggles all groups. |

## Accessibility

- The result is a table with `table`, `row`, `rowheader`, `columnheader` and `cell` roles and `aria-colspan` on grouped column headers.
- Every drag has a menu path, so the whole pivot can be built without a pointer.
- Row groups are buttons with `aria-expanded`; the scroll area is focusable and named.
- Changes are announced in a polite live region.
- Heat shading is never the only signal: every shaded cell prints its value and the footer names the shaded measure with a low-to-high key.

## Motion

- The table previews a drop while you hover a well; changed numbers rise into their cells.
- Group chevrons rotate, heat shading fades by opacity, and the swap icon turns half a turn per swap.
- Reduced motion removes the rise and rotation; values change in place.

## Responsive & RTL

- From 880px container width the field list sits beside the wells; below it wraps above them.
- Wells sit in a two-by-two grid from 640px and stack below it, with the well name above its chips on phones.
- The table scrolls inside its card with the header row, first column and grand total pinned.
- Fully logical RTL: lanes, table and menus mirror, Latin labels and numbers stay bidi-isolated.

## Notes for AI agents

- Feed records as flat objects keyed by field id; give dimensions an explicit `values` order when natural order is not alphabetical.
- Start with a meaningful `defaultLayout`; use the empty layout only where building from scratch is the point.
- Persist views with `onLayoutChange` and restore by passing the saved layout as `defaultLayout` with a `key`.
- The engine is synchronous and client-side; aggregate on the server first beyond tens of thousands of records.
