# Segmented Control

> A segmented control with a sliding active indicator for switching between views.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Segmented Control when you need a segmented control with a sliding active indicator for switching between views.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Segmented Control when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/segmented-control
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { useState } from "react";
import { SegmentedControl } from "@/components/arsh/components/segmented-control";

export function Example() {
  const [value, setValue] = useState("week");

  return (
    <>
      <div className="flex flex-col items-center gap-4">
        <SegmentedControl
          label="Range"
          value={value}
          onValueChange={setValue}
          options={[
            { value: "day", label: "Day" },
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ]}
        />
        <p className="text-sm text-secondary">Showing: <span className="font-medium text-foreground">{value}</span></p>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `Segment[]` | required | Required value. |
| `value` | `string` | required | Required value. |
| `onValueChange` | `(value: string) => void` | required | Required value. |
| `label` | `string` | optional | Optional configuration value. |
| `onOptionIntent` | `(value: string) => void` | optional | Called when the pointer or focus reaches an option, before it is chosen. Use it to start loading what that option shows. |
| `fullWidth` | `boolean` | optional | Stretch to the container's width and share it equally between the segments, like an iOS segmented control on a phone. |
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

- Import SegmentedControl from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
