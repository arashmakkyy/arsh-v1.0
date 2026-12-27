# Tree Table

> A table whose rows nest. Rows expand and collapse on a spring with indent guides, parents carry tri-state checkboxes, sorting reorders siblings without breaking the hierarchy, and children can load on first expand.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `checkbox`, `arsh-motion-tokens`

## When to use

- Use Tree Table when you need a table whose rows nest. Rows expand and collapse on a spring with indent guides, parents carry tri-state checkboxes, sorting reorders siblings without breaking the hierarchy, and children can load on first expand.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Tree Table when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/tree-table
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { TreeTable } from "@/components/arsh/components/tree-table";
import type { TreeTableColumn, TreeTableRow } from "@/components/arsh/components/tree-table";

type FileRow = { name: string; kind: string; size: string };

const rows: TreeTableRow<FileRow>[] = [
  {
    id: "src",
    data: { name: "src", kind: "Folder", size: "—" },
    children: [
      {
        id: "components",
        data: { name: "components", kind: "Folder", size: "—" },
        children: [
          { id: "button", data: { name: "button.tsx", kind: "File", size: "4.2 KB" } },
          { id: "dialog", data: { name: "dialog.tsx", kind: "File", size: "6.8 KB" } },
          { id: "tabs", data: { name: "tabs.tsx", kind: "File", size: "7.1 KB" } },
        ],
      },
      {
        id: "blocks",
        data: { name: "blocks", kind: "Folder", size: "—" },
        children: [
          { id: "hero", data: { name: "hero-section.tsx", kind: "File", size: "9.4 KB" } },
          { id: "pricing", data: { name: "plan-comparison.tsx", kind: "File", size: "8.2 KB" } },
        ],
      },
      { id: "foundation", data: { name: "foundation.css", kind: "File", size: "12.6 KB" } },
    ],
  },
  { id: "package", data: { name: "package.json", kind: "File", size: "1.1 KB" } },
  { id: "readme", data: { name: "README.md", kind: "File", size: "3.4 KB" } },
];

const columns: TreeTableColumn<FileRow>[] = [
  {
    id: "name",
    header: "Name",
    sortValue: (data) => data.name,
    cell: (data) => <span className="font-medium text-foreground">{data.name}</span>,
  },
  {
    id: "kind",
    header: "Kind",
    width: "120px",
    cell: (data) => <span className="text-secondary">{data.kind}</span>,
  },
  {
    id: "size",
    header: "Size",
    width: "100px",
    align: "end",
    sortValue: (data) => data.size,
    cell: (data) => <span className="tabular-nums text-secondary">{data.size}</span>,
  },
];

export function Example() {
  return (
    <>
      <TreeTable rows={rows} columns={columns} label="Project files" defaultExpanded={["src", "components"]} selectable rowLabel={(data) => data.name} />
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `rows` | `TreeTableRow<T>[]` | required | Required value. |
| `columns` | `TreeTableColumn<T>[]` | required | Required value. |
| `label` | `string` | required | Accessible name of the table. |
| `expanded` | `string[]` | optional | Optional configuration value. |
| `defaultExpanded` | `string[]` | optional | Optional configuration value. |
| `onExpandedChange` | `(ids: string[]) => void` | optional | Optional configuration value. |
| `selectable` | `boolean` | optional | Adds a checkbox column. Checking a parent checks everything under it. |
| `selected` | `string[]` | optional | Optional configuration value. |
| `defaultSelected` | `string[]` | optional | Optional configuration value. |
| `onSelectedChange` | `(ids: string[]) => void` | optional | Optional configuration value. |
| `sort` | `TreeTableSort \| null` | optional | Optional configuration value. |
| `defaultSort` | `TreeTableSort \| null` | optional | Optional configuration value. |
| `onSortChange` | `(sort: TreeTableSort \| null) => void` | optional | Optional configuration value. |
| `loadChildren` | `(row: TreeTableRow<T>) => Promise<TreeTableRow<T>[]>` | optional | Loads the children of a row with hasChildren the first time it expands. A rejected promise shows a retry row. |
| `rowLabel` | `(data: T) => string` | optional | Names a row for its checkbox, such as the file or team name. |
| `onRowActivate` | `(row: TreeTableRow<T>) => void` | optional | Called when a row without children is clicked or gets Enter. Parent rows toggle instead. |
| `maxHeight` | `number \| string` | optional | Caps the height; the header stays pinned while the body scrolls. |
| `emptyState` | `ReactNode` | optional | Optional configuration value. |
| `className` | `string` | optional | Optional configuration value. |
| `ref` | `Ref<HTMLDivElement>` | optional | Optional configuration value. |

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

- Import TreeTable from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
