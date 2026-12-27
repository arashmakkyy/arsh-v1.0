# Slot Text

> Text and numbers that spin into their new value like slot machine reels.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Slot Text when you need text and numbers that spin into their new value like slot machine reels.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Slot Text when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/slot-text
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { useState } from "react";
import { SlotText } from "@/components/arsh/components/slot-text";

export function Example() {
  const [value, setValue] = useState(12480);

  return (
    <>
      <div className="grid justify-items-center gap-4 rounded-surface border border-border bg-surface p-8 shadow-resting">
        <SlotText value={value} announce className="text-4xl font-semibold tabular-nums text-foreground" />
        <button type="button" onClick={() => setValue((current) => current + 137)} className="rounded-control border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground">
          Add 137
        </button>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| number` | required | The value to show. Numbers pass through format; strings render as they are. |
| `format` | `(value: number) => string` | optional | Formats a number value. Defaults to en-US grouping, so 12480 reads 12,480. |
| `duration` | `number` | optional | Seconds the first reel spins. Later reels add stagger. |
| `stagger` | `number` | optional | Seconds between reels stopping, left to right. |
| `spins` | `number` | optional | Extra full turns a digit makes before it lands. 0 rolls straight to the new digit. |
| `align` | `"start" \| "end"` | optional | Which end reels are matched from when the length changes. Numbers default to end, so 999 to 1,000 grows on the left. |
| `announce` | `boolean` | optional | Announce new values politely to screen readers. |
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

- Import SlotText from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
