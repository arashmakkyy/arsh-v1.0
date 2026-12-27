# Brush Chart

> Use a brush chart for a long, dense time series where people need the whole history and a close look at any stretch of it.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Brush Chart when you need use a brush chart for a long, dense time series where people need the whole history and a close look at any stretch of it.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Brush Chart when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/brush-chart
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { BrushChart } from "@/components/arsh/components/brush-chart";

export function Example() {
  const start = new Date(2026, 0, 1).getTime();
  const data = Array.from({ length: 64 }, (_, i) => ({
    date: start + i * 86400000,
    value: Math.round(180 + 60 * Math.sin(i / 6) + i * 1.5),
  }));

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <BrushChart data={data} label="Daily active users" unit="users" />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `BrushChartDatum[]` | required | Required value. |
| `label` | `string` | required | What is measured, such as "Daily active users". Names the chart for assistive technology. |
| `unit` | `string` | optional | Unit after each value, such as "users". |
| `formatValue` | `(value: number) => string` | optional | Optional configuration value. |
| `formatTick` | `(value: number) => string` | optional | Formats the value axis. Defaults to a compact number, such as 12K. |
| `formatDate` | `(date: Date) => string` | optional | Formats a date in the tooltip and announcements. |
| `annotations` | `BrushChartAnnotation[]` | optional | Events drawn as markers on both charts. |
| `range` | `[number, number]` | optional | Controlled window as [start, end] epoch milliseconds. A new value glides the window there. |
| `defaultRange` | `[number, number]` | optional | Initial window when uncontrolled. Defaults to the whole series. |
| `onRangeChange` | `(range: [number, number]) => void` | optional | Called while the window is dragged, resized, stepped, or reset. |
| `minSpan` | `number` | optional | Smallest window in milliseconds. Defaults to seven days. |
| `height` | `number` | optional | Main plot height in pixels. |
| `overviewHeight` | `number` | optional | Overview strip height in pixels. |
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

- Import BrushChart from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
