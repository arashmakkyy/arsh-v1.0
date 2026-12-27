# Number Field

> A bounded number with odometer digits. Buttons and arrow keys repeat and speed up while held, PageUp and PageDown take large steps, Home and End jump to the limits, and `scrub` lets the label be dragged.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Number Field when you need a bounded number with odometer digits. Buttons and arrow keys repeat and speed up while held, PageUp and PageDown take large steps, Home and End jump to the limits, and `scrub` lets the label be dragged.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Number Field when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/number-field
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { NumberField } from "@/components/arsh/components/number-field";

export function Example() {
  return (
    <>
      <NumberField label="Seats" defaultValue={8} min={1} max={50} step={1} scrub description="You can change seats at any time." />
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Required value. |
| `value` | `number` | optional | Optional configuration value. |
| `defaultValue` | `number` | optional | Optional configuration value. |
| `onValueChange` | `(value: number) => void` | optional | Optional configuration value. |
| `min` | `number` | optional | Optional configuration value. |
| `max` | `number` | optional | Optional configuration value. |
| `step` | `number` | optional | Optional configuration value. |
| `largeStep` | `number` | optional | PageUp, PageDown, and Shift with an arrow move this far. Defaults to ten steps. |
| `description` | `string` | optional | Optional configuration value. |
| `disabled` | `boolean` | optional | Optional configuration value. |
| `id` | `string` | optional | Optional configuration value. |
| `prefix` | `NumberFieldAffix` | optional | Text before the number, such as "$". |
| `suffix` | `NumberFieldAffix` | optional | Text after the number, such as " seats". |
| `scrub` | `boolean` | optional | Drag the label sideways to scrub the value, one step every few pixels. |
| `locale` | `string` | optional | Formatting locale. Fixed by default so server and client render the same digits. |
| `formatOptions` | `{ minimumFractionDigits?: number; maximumFractionDigits?: number; useGrouping?: boolean }` | optional | Fraction digits and grouping. Fraction digits follow the precision of `step` by default. |
| `size` | `NumberFieldSize` | optional | Control height, type size, and default width. |
| `limitHint` | `boolean \| ((edge: "min" \| "max", limit: number) => string)` | optional | A short note beside the label when a press meets a limit or a typed value passes one. `false` hides it; a function writes the copy. |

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

- Import NumberField from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
