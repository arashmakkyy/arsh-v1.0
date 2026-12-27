# Chip Group

> Selectable filter chips for narrowing a list by facets people toggle often, such as topics, statuses, or tags.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Chip Group when you need selectable filter chips for narrowing a list by facets people toggle often, such as topics, statuses, or tags.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Chip Group when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/chip-group
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { useState } from "react";
import { ChipGroup } from "@/components/arsh/components/chip-group";

export function Example() {
  const [value, setValue] = useState<string[]>(["design", "engineering"]);

  return (
    <>
      <ChipGroup
        label="Topics"
        multiple
        value={value}
        onValueChange={setValue}
        options={[
          { value: "design", label: "Design" },
          { value: "engineering", label: "Engineering" },
          { value: "product", label: "Product" },
          { value: "research", label: "Research" },
          { value: "marketing", label: "Marketing" },
          { value: "operations", label: "Operations" },
        ]}
      />
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `ChipOption[]` | required | Required value. |
| `value` | `string[]` | required | Required value. |
| `onValueChange` | `(value: string[]) => void` | required | Required value. |
| `label` | `string` | required | Accessible name of the group, such as “Topics”. |
| `multiple` | `boolean` | optional | Allow several chips at once. In single mode the selected chip can still be cleared. |
| `maxVisible` | `number` | optional | Chips shown before the rest fold behind a “+N more” chip. Chips selected when it folds stay in view. |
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

- Import ChipGroup from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
