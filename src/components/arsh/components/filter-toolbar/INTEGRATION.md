# Filter Toolbar

> An Add filter button that grows into its own menu: pick a field, then a value. The shape springs between the button and the panel, and the panel renders in place, so keep its ancestors free of overflow clipping.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Filter Toolbar when you need an Add filter button that grows into its own menu: pick a field, then a value. The shape springs between the button and the panel, and the panel renders in place, so keep its ancestors free of overflow clipping.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Filter Toolbar when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/filter-toolbar
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { useState } from "react";
import { FilterToolbar } from "@/components/arsh/components/filter-toolbar";

export function Example() {
  const [filters, setFilters] = useState<Array<{ id: string; label: string; value?: string }>>([
    { id: "status", label: "Status", value: "Active" },
    { id: "owner", label: "Owner", value: "Emma Collins" },
  ]);

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <FilterToolbar
          filters={filters}
          onRemove={(id) => setFilters((previous) => previous.filter((filter) => filter.id !== id))}
          onClearAll={() => setFilters([])}
          addFilter={{
            fields: [
              { id: "status", label: "Status", options: ["Active", "Paused", "Draft"] },
              {
                id: "owner",
                label: "Owner",
                options: [
                  { value: "emma", label: "Emma Collins" },
                  { value: "marcus", label: "Marcus Johnson" },
                  { value: "jasmine", label: "Jasmine Brooks" },
                ],
              },
            ],
            onAdd: (filter) => setFilters((previous) => [...previous.filter((item) => item.id !== filter.id), filter]),
          }}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `fields` | `FilterField[]` | required | Required value. |
| `onSelect` | `(filter: FilterChip, field: FilterField) => void` | required | Receives a chip whose id is the field id, so a second pick for a field replaces the first. |
| `active` | `FilterChip[]` | optional | Applied filters. Each field shows its current value and the value step marks it. |
| `label` | `string` | optional | Optional configuration value. |
| `align` | `"start" \| "end"` | optional | The trigger edge the panel lines up with. It flips or shifts when the viewport, or a clipping ancestor, has no room. |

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

- Import FilterToolbar from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
