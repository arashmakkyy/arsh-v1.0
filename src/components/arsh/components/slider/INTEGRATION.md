# Slider

> A value or a range on a track. The thumb follows the pointer 1:1, rubber-bands past its limits, and settles on the step grid with the velocity of the release; pressing the track springs the nearest thumb there.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Slider when you need a value or a range on a track. The thumb follows the pointer 1:1, rubber-bands past its limits, and settles on the step grid with the velocity of the release; pressing the track springs the nearest thumb there.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Slider when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/slider
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Slider } from "@/components/arsh/components/slider";

export function Example() {
  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
        <Slider label="Temperature" defaultValue={22} min={16} max={30} step={1} showValue format={(value) => value + "°C"} />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. Range thumbs are named from it unless `thumbLabels` says otherwise. |
| `value` | `T` | optional | A number for one thumb, a pair for a range. |
| `defaultValue` | `T` | optional | Optional configuration value. |
| `onValueChange` | `(value: T) => void` | optional | Optional configuration value. |
| `onValueCommit` | `(value: T) => void` | optional | Runs once a drag is released or a key changes the value, for work too heavy for every step. |
| `min` | `number` | optional | Optional configuration value. |
| `max` | `number` | optional | Optional configuration value. |
| `step` | `number` | optional | Optional configuration value. |
| `largeStep` | `number` | optional | PageUp, PageDown, and Shift with an arrow move this far. Defaults to a tenth of the range. |
| `marks` | `(number \| SliderMark)[]` | optional | Ticks on the track. A number draws a tick; a mark with a label also prints it under the track, and clicking it moves there. |
| `minStepsBetweenThumbs` | `number` | optional | The closest two range thumbs may sit, in steps. |
| `format` | `(value: number) => string` | optional | Formats the readout, the bubble, and the spoken value. |
| `showValue` | `boolean` | optional | Show the value beside the label. The bubble over the thumb still appears while dragging or focused. |
| `thumbLabels` | `[string, string]` | optional | Accessible names for the two range thumbs. |
| `start` | `ReactNode` | optional | Content beside the track, such as an icon or a mute button. |
| `end` | `ReactNode` | optional | Optional configuration value. |
| `name` | `string` | optional | Submits the value with a form, one hidden input per thumb. |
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

- Import Slider from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
