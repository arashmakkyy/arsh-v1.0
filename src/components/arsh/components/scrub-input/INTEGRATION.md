# Scrub Input

> A compact number input whose label can be dragged to scrub the value, for inspector and property panels.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Scrub Input when you need a compact number input whose label can be dragged to scrub the value, for inspector and property panels.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Scrub Input when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/scrub-input
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { ScrubInput } from "@/components/arsh/components/scrub-input";

export function Example() {
  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
        <ScrubInput label="Opacity" defaultValue={64} min={0} max={100} unit="%" />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | required | Text or a 16px icon. Icon labels need `aria-label` so the field keeps an accessible name. |
| `value` | `number` | optional | Optional configuration value. |
| `defaultValue` | `number` | optional | Optional configuration value. |
| `onValueChange` | `(value: number, details: ScrubInputChangeDetails) => void` | optional | Fires for every change, including each step of a scrub. |
| `onValueCommit` | `(value: number, details: ScrubInputChangeDetails) => void` | optional | Fires once when a change settles: a scrub ends, Enter or blur commits typing, or a key step lands. |
| `min` | `number` | optional | Optional configuration value. |
| `max` | `number` | optional | Optional configuration value. |
| `step` | `number` | optional | One step for arrows and scrubbing. Defaults to 1. |
| `fineStep` | `number` | optional | Step with Alt held. Defaults to a tenth of `step`. |
| `coarseStep` | `number` | optional | Step with Shift held. Defaults to ten times `step`. |
| `precision` | `number` | optional | Decimal places kept. Defaults to the precision of `fineStep`. |
| `pixelsPerStep` | `number` | optional | Pointer travel in px for one step while scrubbing. Defaults to 2. |
| `wrap` | `boolean` | optional | Values wrap around from `max` to `min` instead of stopping, as rotation does. Needs both limits. |
| `unit` | `string` | optional | The unit shown after the number. With more than one entry in `units`, it becomes a button that cycles them. |
| `defaultUnit` | `string` | optional | Optional configuration value. |
| `units` | `readonly string[]` | optional | Units a typed value may carry, such as ["px", "%"]. Defaults to the current unit. |
| `onUnitChange` | `(unit: string) => void` | optional | Optional configuration value. |
| `resetValue` | `number` | optional | Double click the label to return here. |
| `track` | `boolean` | optional | Shows how far the value sits between `min` and `max` as a quiet fill. On by default when both limits are set. |
| `size` | `"sm" \| "md"` | optional | Optional configuration value. |
| `pointerLock` | `boolean` | optional | Locks the pointer while scrubbing when the browser allows it. On by default. |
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

- Import ScrubInput from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
