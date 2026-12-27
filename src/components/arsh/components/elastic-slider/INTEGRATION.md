# Elastic Slider

> A single-value slider with elastic rubber-band travel past its limits.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Elastic Slider when you need a single-value slider with elastic rubber-band travel past its limits.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Elastic Slider when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/elastic-slider
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { ElasticSlider } from "@/components/arsh/components/elastic-slider";

export function Example() {
  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
        <ElasticSlider label="Volume" defaultValue={62} showValue format={(value) => value + "%"} />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label; it also names the thumb. |
| `value` | `number` | optional | Optional configuration value. |
| `defaultValue` | `number` | optional | Optional configuration value. |
| `onValueChange` | `(value: number) => void` | optional | Optional configuration value. |
| `onValueCommit` | `(value: number) => void` | optional | Runs once a drag is released or a key changes the value. |
| `min` | `number` | optional | Optional configuration value. |
| `max` | `number` | optional | Optional configuration value. |
| `step` | `number` | optional | Optional configuration value. |
| `largeStep` | `number` | optional | PageUp, PageDown, and Shift with an arrow move this far. Defaults to a tenth of the range. |
| `marks` | `(number \| ElasticSliderMark)[]` | optional | Detents. A dragged thumb clicks into each one and holds for a few pixels before letting go. Labels print under the track. |
| `format` | `(value: number) => string` | optional | Formats the readout, the bubble, and the spoken value. |
| `showValue` | `boolean` | optional | Show the value beside the label. The bubble over the thumb still appears while dragging or using keys. |
| `startIcon` | `ReactNode` | optional | Icons at either end. The one on the side being pulled past its limit is pushed outward with the track. |
| `endIcon` | `ReactNode` | optional | Optional configuration value. |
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

- Import ElasticSlider from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
