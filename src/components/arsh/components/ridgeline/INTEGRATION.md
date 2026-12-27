# Ridgeline

> Use a ridgeline to compare the shape of many distributions at once, such as daily temperatures by month or response times by region.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Ridgeline when you need use a ridgeline to compare the shape of many distributions at once, such as daily temperatures by month or response times by region.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Ridgeline when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/ridgeline
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Ridgeline } from "@/components/arsh/components/ridgeline";

export function Example() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const series = days.map((label, row) => ({
    id: label.toLowerCase(),
    label,
    values: Array.from({ length: 24 }, (_, i) => 18 + row * 3 + Math.sin(i / 2 + row) * 6 + Math.cos(i * 1.7) * 2.4),
  }));

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <Ridgeline series={series} label="Daily temperatures" unit="°C" tint />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `series` | `RidgelineSeries[]` | required | One ridge per series, drawn top to bottom. |
| `label` | `string` | required | What is measured, such as "Daily highs in Zurich". Names the chart for assistive technology. |
| `unit` | `string` | optional | Unit after each value, such as "°C". |
| `formatValue` | `(value: number) => string` | optional | Optional configuration value. |
| `domain` | `[number, number]` | optional | Value range of the axis. Defaults to the data with a little room on each side. |
| `overlap` | `number` | optional | How far a ridge may rise into the rows above, in row heights. |
| `rowHeight` | `number` | optional | Height of one row in pixels. |
| `bandwidth` | `number` | optional | Smoothing in value units. Defaults to Silverman's rule per series. |
| `tint` | `boolean` | optional | Shades each ridge by its median, from a light tint to the full first series color, and shows the scale under the axis. |
| `active` | `string \| null` | optional | Controlled id of the lifted ridge. |
| `defaultActive` | `string \| null` | optional | Optional configuration value. |
| `onActiveChange` | `(id: string \| null) => void` | optional | Optional configuration value. |
| `emptyLabel` | `string` | optional | Optional configuration value. |
| `ref` | `Ref<HTMLElement>` | optional | Optional configuration value. |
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

- Import Ridgeline from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
