# Streamgraph

> Use a streamgraph for how the mix of several parts changes over time, when the overall shape matters more than exact values.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Streamgraph when you need use a streamgraph for how the mix of several parts changes over time, when the overall shape matters more than exact values.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Streamgraph when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/streamgraph
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Streamgraph } from "@/components/arsh/components/streamgraph";

export function Example() {
  const series = [
    { key: "billing", label: "Billing" },
    { key: "design", label: "Design" },
    { key: "bugs", label: "Bugs" },
  ];
  const data = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10"].map((label, index) => ({
    key: label,
    label,
    axisLabel: label,
    values: {
      billing: Math.round(24 + Math.sin(index / 1.8) * 10 + index),
      design: Math.round(18 + Math.cos(index / 2.2) * 8 + index * 0.6),
      bugs: Math.round(14 + Math.sin(index / 1.3 + 1.5) * 7 + index * 0.4),
    },
  }));

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
        <Streamgraph data={data} series={series} label="Support tickets by topic" directLabels />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `StreamgraphDatum[]` | required | Required value. |
| `series` | `StreamgraphSeries[]` | required | Layers from the centre out: the first runs through the middle of the stream, the rest alternate above and below it. |
| `label` | `string` | required | What is measured, such as "Support tickets by topic". Names the chart for assistive technology. |
| `unit` | `string` | optional | Unit after each value, such as "tickets". |
| `height` | `number` | optional | Plot height in pixels. The width follows the container. |
| `offset` | `"wiggle" \| "silhouette" \| "zero"` | optional | "wiggle" minimises layer slopes for a flowing stream, "silhouette" centres the stack, "zero" stacks from a flat baseline. |
| `formatValue` | `(value: number, series: StreamgraphSeries) => string` | optional | Optional configuration value. |
| `hiddenSeries` | `string[]` | optional | Controlled hidden layer keys. A hidden layer thins to nothing and the rest reflow. |
| `defaultHiddenSeries` | `string[]` | optional | Optional configuration value. |
| `onHiddenSeriesChange` | `(hidden: string[]) => void` | optional | Optional configuration value. |
| `onActiveChange` | `(index: number \| null, seriesKey: string \| null) => void` | optional | Called as the reading moves, and with nulls when it leaves. |
| `legend` | `boolean` | optional | Layer toggles above the plot. |
| `directLabels` | `boolean` | optional | Names each layer inside its widest stretch when it is thick enough to hold the text. |
| `categoryLabel` | `string` | optional | Header of the first column in the screen reader table. |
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

- Import Streamgraph from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
