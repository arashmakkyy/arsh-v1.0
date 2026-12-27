# Reorderable List

> A drag-and-drop reorderable list with keyboard support and spring-settled drop animation.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Reorderable List when you need a drag-and-drop reorderable list with keyboard support and spring-settled drop animation.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Reorderable List when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/reorderable-list
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { useState } from "react";
import { ReorderableList } from "@/components/arsh/components/reorderable-list";

export function Example() {
  const [items, setItems] = useState<Array<{ id: string; title: string; detail?: string }>>([
    { id: "hero", title: "Hero section", detail: "Headline, subcopy, and primary action" },
    { id: "features", title: "Feature grid", detail: "Six cards in a responsive layout" },
    { id: "pricing", title: "Pricing", detail: "Three plans with a billing toggle" },
    { id: "faq", title: "FAQ", detail: "Common questions and answers" },
  ]);

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <ReorderableList label="Page sections" items={items} onReorder={setItems} />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `ReorderableItem[]` | required | Items to display, each `{ id, title, detail? }`. |
| `onReorder` | `(items: ReorderableItem[]) => void` | required | Called with the new order after a drag, keyboard move, or drop. |
| `label` | `string` | `"Reorder items"` | Accessible name for the list. |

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

- Import ReorderableList from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
