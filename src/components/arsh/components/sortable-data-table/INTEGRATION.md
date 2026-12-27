# Sortable Data Table

> A production-ready component with Tailwind CSS v4 styling, native RTL support, dual dark mode, and Arsh UI design tokens.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Sortable Data Table when you need a production-ready component with Tailwind CSS v4 styling, native RTL support, dual dark mode, and Arsh UI design tokens.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Sortable Data Table when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/sortable-data-table
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { SortableDataTable } from "@/components/arsh/components/sortable-data-table";

export function Example() {
  const rows = [
    { id: "arsh", name: "Arsh UI", owner: "Emma Collins", items: 146, status: "Active" },
    { id: "lumen", name: "Lumen", owner: "Marcus Johnson", items: 38, status: "Active" },
    { id: "harbour", name: "Harbour", owner: "Jasmine Brooks", items: 24, status: "Paused" },
    { id: "fieldnotes", name: "Field Notes", owner: "Olivia Bennett", items: 19, status: "Draft" },
    { id: "atlas", name: "Atlas", owner: "Sofia Ramirez", items: 57, status: "Active" },
  ];
  const columns = [
    { key: "name", label: "Project", sortable: true },
    { key: "owner", label: "Owner", sortable: true },
    { key: "items", label: "Items", sortable: true, numeric: true },
    { key: "status", label: "Status" },
  ];

  return (
    <>
      <SortableDataTable rows={rows} columns={columns} rowKey="id" caption="Projects" selectable itemName={{ one: "project", other: "projects" }} />
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `rows` | `T[]` | required | Table rows. |
| `columns` | `DataColumn<T>[]` | required | Column definitions (`key`, `label`, `sortable?`, `render?`, `numeric?`, `width?`). |
| `rowKey` | `keyof T \| ((row: T) => string)` | required | Unique key per row. |
| `caption` | `string` | `"Data table"` | Accessible table caption. |
| `emptyMessage` | `string` | `"No rows to show"` | Shown when there are no rows. |
| `defaultSort` | `SortState` | optional | Sort applied on first render (`{ key, direction }`). |
| `onSortChange` | `(sort: SortState) => void` | optional | Called when the sort column or direction changes. |
| `selectable` | `boolean` | `false` | Adds a checkbox column, row click selection, and a count line with a clear action. |
| `selectedKeys` | `string[]` | optional | Controlled selected row keys. |
| `defaultSelectedKeys` | `string[]` | optional | Initial selected row keys when uncontrolled. |
| `onSelectionChange` | `(keys: string[]) => void` | optional | Called with the selected row keys. |
| `itemName` | `{ one: string; other: string }` | `{ one: "row", other: "rows" }` | Noun for the selection count line. |

## Keyboard interactions

- Follows native HTML and ARIA keyboard behavior for its interactive elements; focus states use the shared focus token.
- Tab moves focus through interactive controls in document order and Enter or Space activates the focused control where applicable.

## Accessibility

- Uses semantic HTML and ARIA attributes where the interaction requires them.
- Respects the shared focus ring tokens and remains legible across light, dark, and all eight accent presets.

## Motion

- Uses Motion with shared `motionTokens` presets and honors `useReducedMotion()` so spatial movement is replaced with instant or faded state changes.

## Responsive & RTL

- Built with logical utilities and logical CSS properties, so spacing, alignment, and directional motion mirror automatically under `dir="rtl"`.
- Uses fluid widths and container-aware layout so the item composes cleanly inside desktop, tablet, and mobile containers.

## Notes for AI agents

- Import SortableDataTable from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
