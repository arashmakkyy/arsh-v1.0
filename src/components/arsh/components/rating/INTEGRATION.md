# Rating

> A star rating input with hover preview, half-star support, keyboard control, and optional value display.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Rating when you need a star rating input with hover preview, half-star support, keyboard control, and optional value display.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Rating when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/rating
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Rating } from "@/components/arsh/components/rating";

export function Example() {
  return (
    <>
      <div className="flex justify-center rounded-surface border border-border bg-surface p-6 shadow-resting">
        <Rating label="Product rating" defaultValue={4} showValue allowHalf allowClear />
      </div>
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
| `onChange` | `(value: number) => void` | optional | Receives the committed value; 0 means the rating was cleared. |
| `max` | `number` | optional | Optional configuration value. |
| `readOnly` | `boolean` | optional | Optional configuration value. |
| `disabled` | `boolean` | optional | Optional configuration value. |
| `description` | `string` | optional | Optional configuration value. |
| `size` | `"sm" \| "md" \| "lg"` | optional | Optional configuration value. |
| `className` | `string` | optional | Optional configuration value. |
| `allowHalf` | `boolean` | optional | Pointer, touch, and arrow keys move in half stars. |
| `allowClear` | `boolean` | optional | Choosing the current value again clears it; Backspace and Delete clear from the keyboard. |
| `showValue` | `boolean` | optional | Show the word or number for the previewed value beside the stars. |
| `valueLabels` | `readonly string[]` | optional | One word per whole star. Five whole stars default to "Poor" through "Excellent"; anything else reads "4 out of 5". |
| `emptyLabel` | `string` | optional | Shown beside empty stars. |
| `name` | `string` | optional | Submits the value with a surrounding form. |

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

- Import Rating from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
