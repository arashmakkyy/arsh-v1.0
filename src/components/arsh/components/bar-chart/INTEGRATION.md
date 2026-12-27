# Bar Chart

> Use a bar chart for one measure across a run of days, weeks, or months, when people compare each period against the rest and against the average.

- Type: Component
- Access: Pro
- Dependencies: `motion`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Bar Chart when you need use a bar chart for one measure across a run of days, weeks, or months, when people compare each period against the rest and against the average.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Bar Chart when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/bar-chart
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { BarChart } from "@/components/arsh/components/bar-chart";

export function Example() {
  const data = [
    { key: "mon", label: "Monday", axisLabel: "Mon", value: 42 },
    { key: "tue", label: "Tuesday", axisLabel: "Tue", value: 58 },
    { key: "wed", label: "Wednesday", axisLabel: "Wed", value: 51 },
    { key: "thu", label: "Thursday", axisLabel: "Thu", value: 74 },
    { key: "fri", label: "Friday", axisLabel: "Fri", value: 66 },
    { key: "sat", label: "Saturday", axisLabel: "Sat", value: 38 },
    { key: "sun", label: "Sunday", axisLabel: "Sun", value: 47 },
  ];

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <BarChart data={data} label="Active minutes" period="Sep 15 – 21, 2026" unit="min" showAverage />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `BarChartDatum[]` | required | Required value. |
| `label` | `string` | required | What is measured, such as "Active minutes". Names the chart for assistive technology. |
| `period` | `string` | required | The range on show, such as "Sep 15–21, 2026". It rests under the headline. |
| `unit` | `string` | optional | Unit after each value, such as "min". |
| `averageLabel` | `string` | optional | Headline label at rest, above the average. |
| `valueLabel` | `string` | optional | Headline label while a bar is scrubbed. |
| `categoryLabel` | `string` | optional | Header of the first column in the data table read by screen readers. |
| `showAverage` | `boolean` | optional | Draws the average as a reference line that springs to each new range. |
| `height` | `number` | optional | Plot height in pixels. |
| `formatValue` | `(value: number) => string` | optional | Optional configuration value. |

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

- Import BarChart from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
