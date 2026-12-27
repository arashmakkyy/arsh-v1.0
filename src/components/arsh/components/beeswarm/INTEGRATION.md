# Beeswarm

Every item as a dot, packed without overlap along one axis. Switching the metric or the rows sends each dot on its own spring to its new place in one sweeping wave. Drag to brush a range.

## When to use

- Showing all customers, deals, or requests by one measure, with the option to split into rows.
- Finding outliers and selecting a band of items to act on.
- Explaining how a population re-sorts when the lens changes.

## When not to use

- Use bar-chart when only the aggregate per group matters.
- Use a histogram for tens of thousands of items; dots stop being individually visible.
- Use data-grid when people need to compare several fields at once.

## Installation

```bash
npx shadcn@latest add @arsh/beeswarm
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` in the host app.

## Usage

```tsx
import { useState } from "react";
import { Beeswarm } from "@/components/arsh/beeswarm";

const metrics = [
  { key: "mrr", label: "MRR", scale: "log" as const, format: (v: number) => `$${v.toLocaleString()}` },
  { key: "seats", label: "Seats", scale: "log" as const },
];
const categories = [
  { key: "enterprise", label: "Enterprise" },
  { key: "mid", label: "Mid-market" },
  { key: "self", label: "Self-serve" },
];

export function Customers({ customers }) {
  const [metric, setMetric] = useState("mrr");
  const data = customers.map((c) => ({
    id: c.id,
    label: c.name,
    category: c.plan,
    values: { mrr: c.mrr, seats: c.seats },
    groups: { region: c.region },
  }));
  return (
    <Beeswarm
      data={data}
      metrics={metrics}
      metric={metric}
      categories={categories}
      groupBy="region"
      label="Customers by MRR"
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` (required) | `{ id; label; category; values; groups? }[]` | – | One entry per dot. Stable ids let dots flow between layouts. |
| `metrics` (required) | `{ key; label; scale?; format?; formatTick? }[]` | – | The measures the x axis can show. |
| `metric` (required) | `string` | – | Key of the metric on the x axis. |
| `categories` (required) | `{ key; label; color? }[]` | – | Legend entries and dot colors. Colors follow the category, never its rank. |
| `groupBy` | `string \| null` | `null` | Attribute key in `groups` to split the swarm into rows. |
| `groupOrder` | `Record<string, string[]>` | – | Row order per attribute; unlisted values follow in order of appearance. |
| `label` (required) | `string` | – | Names the chart for assistive technology. |
| `brush` | `[number, number] \| null` | – | Controlled selection in metric units. |
| `defaultBrush` | `[number, number] \| null` | `null` | Initial selection when uncontrolled. |
| `onBrushChange` | `(range, selected) => void` | – | Called while brushing and with `null` when cleared. Changing the metric clears it. |
| `hiddenCategories` | `string[]` | – | Controlled hidden categories. Hidden dots shrink away and the rest re-pack. |
| `defaultHiddenCategories` | `string[]` | – | Initial hidden categories when uncontrolled. |
| `onHiddenCategoriesChange` | `(hidden: string[]) => void` | – | Called when a legend toggle is pressed. |
| `summarize` | `(items, brushed) => string` | – | The live line above the plot. Receives the brushed items, or every shown item. |
| `height` | `number` | `340` | Plot height in pixels, shared by the rows. |
| `emptyLabel` | `string` | `"Nothing to show"` | Shown when every category is hidden. |
| `labels` | `Partial<BeeswarmLabels>` | – | Overrides for the built-in summary and table strings. |
| `className` | `string` | – | Extra class on the figure. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Focuses the plot. |
| ArrowLeft / ArrowRight | Moves to the previous or next dot in value order. |
| ArrowUp / ArrowDown | Moves to the nearest dot in the row above or below. |
| Shift + ArrowLeft / ArrowRight | Extends a brush from where the selection started. |
| Home / End | Jumps to the lowest or highest value. |
| Escape | Clears the highlighted dot and the brush. |

## Accessibility

- The plot is a focusable group; the dot in focus is announced with its name, value, category, and row.
- The summary line above the plot is a polite live region, so brushing reads its count and total.
- Legend toggles are buttons with `aria-pressed` and a count; hovering or focusing one isolates its dots.
- A visually hidden table lists every item with all metrics, in value order.

## Motion

- On first view the dots unfurl from each row's centre line, left to right.
- Every dot runs its own interruptible spring, released left to right by its new x so a re-sort reads as one wave.
- Hidden categories shrink away while the rest re-pack; the tooltip glides between dots.
- Reduced motion places dots directly and swaps the summary with a fade.

## Responsive & RTL

- The dot radius follows the width and shrinks until the densest row fits its band, down to 1.4px.
- Hover targets are the nearest dot within 24px, so small dots stay easy to hit.
- Touch taps a dot for details and drags horizontally to brush, while vertical page scroll stays free.
- In `dir="rtl"` the axis mirrors and arrow keys follow the visual direction. Summary, tooltip, legend, row, and axis strings are bidi-isolated (`dir="auto"`/`<bdi>`), so mixed number-and-word text such as `300 customers, $880.4K MRR` keeps its logical order in RTL while Persian labels still read right-to-left.

## Notes for AI agents

- Choose it to show every item in a distribution, up to about 1,000 dots, when outliers and clusters matter.
- Use a log scale for money and counts that span orders of magnitude.
- Pass `summarize` to make the live line speak your domain, such as count and total revenue.
- Keep categories to three; each takes a series hue derived from the accent, and a ring in the same hue marks the dot in focus.
- Packing runs once per metric, grouping, filter, and width change; dots are plain SVG circles updated by attribute.
