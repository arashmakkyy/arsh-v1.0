# Range Histogram Slider

> A two-thumb range slider over a histogram of the data it filters.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Range Histogram Slider when you need a two-thumb range slider over a histogram of the data it filters.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Range Histogram Slider when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/range-histogram-slider
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { RangeHistogramSlider } from "@/components/arsh/components/range-histogram-slider";

export function Example() {
  const data = Array.from({ length: 96 }, (_, i) => Math.round(20 + 180 * Math.abs(Math.sin(i / 9)) + (i % 11) * 2));
  const min = Math.min(...data);
  const max = Math.max(...data);

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
        <RangeHistogramSlider label="Price range" data={data} defaultValue={[min, max]} format={(value) => "$" + value} />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. The thumbs are named from it unless `thumbLabels` says otherwise. |
| `data` | `number[]` | required | The raw values the histogram counts, such as every listing's price. |
| `value` | `[number, number]` | optional | Optional configuration value. |
| `defaultValue` | `[number, number]` | optional | Optional configuration value. |
| `onValueChange` | `(value: [number, number]) => void` | optional | Optional configuration value. |
| `onValueCommit` | `(value: [number, number]) => void` | optional | Runs once a drag is released or a key changes the value. |
| `min` | `number` | optional | Defaults to the smallest and largest data values. |
| `max` | `number` | optional | Optional configuration value. |
| `step` | `number` | optional | Optional configuration value. |
| `bins` | `number` | optional | How many bars the histogram draws. |
| `snapToBins` | `boolean` | optional | A released thumb that lands near the edge of a bar settles on that edge, so a range never cuts a bar in half. |
| `minStepsBetweenThumbs` | `number` | optional | The closest the two thumbs may sit, in steps. |
| `format` | `(value: number) => string` | optional | Formats the readout and the spoken values. |
| `thumbLabels` | `[string, string]` | optional | Optional configuration value. |
| `name` | `string` | optional | Submits the range with a form, one hidden input per thumb. |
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

- Import RangeHistogramSlider from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
