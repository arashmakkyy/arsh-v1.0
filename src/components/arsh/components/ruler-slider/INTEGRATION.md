# Ruler Slider

> A ruler-style slider with tick marks, spring-settled thumb motion, and keyboard stepping.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Ruler Slider when you need a ruler-style slider with tick marks, spring-settled thumb motion, and keyboard stepping.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Ruler Slider when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/ruler-slider
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { RulerSlider } from "@/components/arsh/components/ruler-slider";

export function Example() {
  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
        <RulerSlider label="Width" defaultValue={320} min={0} max={640} step={4} unit="px" />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label; it also names the control. |
| `value` | `number` | optional | Optional configuration value. |
| `defaultValue` | `number` | optional | Optional configuration value. |
| `onValueChange` | `(value: number) => void` | optional | Optional configuration value. |
| `onValueCommit` | `(value: number) => void` | optional | Runs once the tape comes to rest after a drag, a flick, a tap, or a key. |
| `min` | `number` | optional | Optional configuration value. |
| `max` | `number` | optional | Optional configuration value. |
| `step` | `number` | optional | The value of one small tick. The tape always rests on a tick. |
| `largeStep` | `number` | optional | PageUp, PageDown, and Shift with an arrow move this far. Defaults to one labelled tick. |
| `majorEvery` | `number` | optional | Small ticks between labelled ticks. |
| `spacing` | `number` | optional | Pixels between small ticks. Wider spacing gives finer control. |
| `format` | `(value: number) => string` | optional | Formats the readout, the tick labels, and the spoken value. |
| `unit` | `string` | optional | Unit shown after the readout and spoken with the value, such as "cm". |
| `name` | `string` | optional | Submits the value with a form. |
| `disabled` | `boolean` | optional | Optional configuration value. |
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

- Import RulerSlider from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
