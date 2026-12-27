# Expanding Search

> A search that waits as an icon button until it is needed. Use it in headers and toolbars where a full field would crowd the layout.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Expanding Search when you need a search that waits as an icon button until it is needed. Use it in headers and toolbars where a full field would crowd the layout.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Expanding Search when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/expanding-search
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { FileText, Folder, Users } from "lucide-react";
import { ExpandingSearch } from "@/components/arsh/components/expanding-search";

export function Example() {
  return (
    <>
      <div className="flex min-h-72 justify-center rounded-surface border border-border bg-surface p-6 shadow-resting">
        <ExpandingSearch
          label="Search projects and docs"
          anchor="center"
          items={[
            { id: "1", title: "Design tokens", meta: "Doc · Updated 2h ago", group: "Docs", icon: <FileText className="size-4" aria-hidden="true" />, keywords: ["color", "foundation"] },
            { id: "2", title: "Arsh UI", meta: "Project · 146 items", group: "Projects", icon: <Folder className="size-4" aria-hidden="true" />, keywords: ["registry"] },
            { id: "3", title: "Emma Collins", meta: "Product designer", group: "People", icon: <Users className="size-4" aria-hidden="true" /> },
          ]}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Names the button, the field, and the results, such as "Search projects and docs". |
| `items` | `ExpandingSearchItem[]` | required | Required value. |
| `suggestions` | `ExpandingSearchItem[]` | optional | Shown before anything is typed, such as recent searches. |
| `suggestionsLabel` | `string` | optional | Optional configuration value. |
| `placeholder` | `string` | optional | Optional configuration value. |
| `onSelect` | `(item: ExpandingSearchItem) => void` | optional | Optional configuration value. |
| `onExpandedChange` | `(expanded: boolean) => void` | optional | Optional configuration value. |
| `expandedWidth` | `number` | optional | The widest the field grows. It never grows past its container. |
| `maxResults` | `number` | optional | Optional configuration value. |
| `anchor` | `"start" \| "center" \| "end"` | optional | Where the button sits: on the start or end edge, growing away from it, or in the middle, growing evenly to both sides. |
| `emptyHint` | `string` | optional | A short tip under the empty state. |
| `className` | `string` | optional | Optional configuration value. |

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

- Import ExpandingSearch from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
