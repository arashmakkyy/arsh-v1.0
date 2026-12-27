# Expanding Button Group

> A button group whose secondary actions expand out from the primary button on hover or focus.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Expanding Button Group when you need a button group whose secondary actions expand out from the primary button on hover or focus.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Expanding Button Group when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/expanding-button-group
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Archive, Forward, Trash2 } from "lucide-react";
import { ExpandingButtonGroup } from "@/components/arsh/components/expanding-button-group";

export function Example() {
  return (
    <>
      <div className="flex justify-center rounded-surface border border-border bg-surface p-6 shadow-resting">
        <ExpandingButtonGroup
          label="Message actions"
          items={[
            { id: "archive", label: "Archive", icon: <Archive className="size-4" aria-hidden="true" />, doneLabel: "Archived" },
            { id: "forward", label: "Forward", icon: <Forward className="size-4" aria-hidden="true" /> },
            { id: "delete", label: "Delete", icon: <Trash2 className="size-4" aria-hidden="true" />, tone: "danger" },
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
| `items` | `readonly ExpandingButtonGroupItem[]` | required | Required value. |
| `label` | `string` | required | Accessible name of the toolbar, such as "Message actions". |
| `size` | `ExpandingButtonGroupSize` | optional | Optional configuration value. |
| `defaultExpanded` | `string \| null` | optional | Id of the action whose label shows at rest, usually the primary one. Defaults to the first enabled action: one action is always expanded. Pointing at or focusing another moves the expansion there, and it returns here when the pointer and focus leave. |
| `onAction` | `(id: string) => void` | optional | Called with the item id whenever an action runs, before its own onSelect. |
| `confirmDuration` | `number` | optional | How long the confirmation stays, in milliseconds. |
| `className` | `string` | optional | Optional configuration value. |
| `style` | `CSSProperties` | optional | Optional configuration value. |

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

- Import ExpandingButtonGroup from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
