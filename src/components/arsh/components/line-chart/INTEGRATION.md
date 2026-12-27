# Line Chart

> Use a line chart for one or more measures over time, when the shape of the trend matters more than any single value.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Line Chart when you need use a line chart for one or more measures over time, when the shape of the trend matters more than any single value.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Line Chart when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/line-chart
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { LineChart } from "@/components/arsh/components/line-chart";

export function Example() {
  const data = ["Mar 2", "Mar 9", "Mar 16", "Mar 23", "Mar 30", "Apr 6", "Apr 13", "Apr 20"].map((label) => ({
    key: label,
    label,
    axisLabel: label,
    values: {},
  }));
  const series = [
    { key: "visits", label: "Visits", area: true },
    { key: "signups", label: "Signups", dashed: true },
  ];
  const chartData = data.map((datum, index) => ({
    ...datum,
    values: {
      visits: Math.round(3200 + index * 260 + Math.sin(index / 1.4) * 380),
      signups: Math.round(420 + index * 46 + Math.cos(index / 1.6) * 90),
    },
  }));

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <LineChart data={chartData} series={series} label="Signups and visits" />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `LineChartDatum[]` | required | Required value. |
| `series` | `LineChartSeries[]` | required | Required value. |
| `label` | `string` | required | What is measured, such as "Signups". Names the chart for assistive technology. |
| `unit` | `string` | optional | Unit after each value in the tooltip, such as "ms". |
| `height` | `number` | optional | Plot height in pixels. The width follows the container. |
| `formatValue` | `(value: number, series: LineChartSeries) => string` | optional | Formats values in the tooltip and data table. |
| `formatTick` | `(value: number) => string` | optional | Formats the value axis. Defaults to a compact number, such as 1.2K. |
| `hiddenSeries` | `string[]` | optional | Controlled hidden series keys. |
| `defaultHiddenSeries` | `string[]` | optional | Optional configuration value. |
| `onHiddenSeriesChange` | `(hidden: string[]) => void` | optional | Optional configuration value. |
| `onActiveChange` | `(index: number \| null, datum: LineChartDatum \| null) => void` | optional | Called as the crosshair moves, and with null when it leaves. Use it to drive a headline readout. |
| `loading` | `boolean` | optional | Keeps the current lines on screen, dimmed, while the next range loads. |
| `emptyLabel` | `string` | optional | Shown when there are no points. |
| `legend` | `boolean` | optional | Series toggles above the plot. Shown by default when there is more than one series. |
| `categoryLabel` | `string` | optional | Header of the first column in the data table read by screen readers. |
| `curve` | `"smooth" \| "linear"` | optional | Smooth monotone curves that never swing past the data, or straight segments. |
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

- Import LineChart from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
