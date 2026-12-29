# Sunburst

A hierarchy drawn as rings. Clicking a segment swings every arc around it as
the new centre, the breadcrumb follows, and the centre total rolls digit by
digit.

## When to use

- Drilling into where a total comes from, one level at a time.
- Showing the share of each part within its parent and within the whole.
- Dashboards where a compact, explorable overview beats a long table.

## When not to use

- Use a donut chart for a single level of parts.
- Use a tree table when people need to compare exact values across many rows.
- Avoid it for more than about 150 leaves; thin slivers stop being readable.

## Installation

```bash
npx shadcn@latest add @arsh/sunburst
```

Installs the component files plus its registry dependency
(`arsh-motion-tokens`). The Arsh foundation tokens (`foundation.css`) are
installed once by the host app and are never overwritten by this item.

## Usage

```tsx
import { Sunburst } from "@/components/arsh/components/sunburst";

const spend = {
  id: "all",
  label: "All teams",
  children: [
    {
      id: "platform",
      label: "Platform",
      children: [
        {
          id: "platform/compute",
          label: "Compute",
          children: [
            { id: "api", label: "api-cluster", value: 18910 },
            { id: "batch", label: "batch-workers", value: 8160 },
          ],
        },
        { id: "platform/storage", label: "Storage", value: 8670 },
      ],
    },
    {
      id: "data",
      label: "Data",
      children: [{ id: "data/warehouse", label: "Warehouse", value: 31020 }],
    },
  ],
};

export function CloudSpend() {
  return (
    <Sunburst
      data={spend}
      label="Cloud spend, September"
      formatValue={(value) => `$${(value / 1000).toFixed(1)}K`}
    />
  );
}
```

## API reference

### Sunburst

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` (required) | `SunburstNode` | – | The root: `{ id, label, value?, children? }`. A branch's value is the sum of its children. |
| `label` (required) | `string` | – | Names the chart for assistive technology. |
| `formatValue` | `(value: number) => string` | locale number | Formats the centre value, legend, tooltip, and table. |
| `depth` | `number` | `3` | Rings shown around the centre at once. Fewer levels below a zoomed node fill the full radius. |
| `size` | `number` | `340` | Largest diameter in pixels. The chart scales down to fit its container. |
| `focus` | `string` | – | Controlled id of the node in the centre. |
| `defaultFocus` | `string` | root id | Initial centre when uncontrolled. |
| `onFocusChange` | `(id: string) => void` | – | Called when a segment, breadcrumb, legend row, or the centre zooms. |
| `legend` | `boolean` | `true` | Lists the children of the centre with values and shares, synced with the arcs. |
| `emptyLabel` | `string` | `"No data yet"` | Shown in the centre when the total is zero. |
| `labels` | `Partial<SunburstLabels>` | English defaults | Localizes groups/of-total/zoom wording, table headings, and keyboard instructions. |
| `className` | `string` | – | Extra class on the figure. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Focuses the chart and highlights the first segment. |
| ArrowLeft / ArrowRight | Moves between sibling segments (mirrored in RTL). |
| ArrowDown / ArrowUp | Moves to the first child or back to the parent segment. |
| Enter / Space | Zooms into the highlighted segment. |
| Escape / Backspace | Zooms out one level. |

## Accessibility

- The chart is a focusable group; the highlighted segment is announced with
  its path, value, and share of its parent.
- The breadcrumb is a nav landmark with the current level marked
  `aria-current`.
- Legend rows are buttons that name the segment, its value and share, and
  whether it zooms in.
- A visually hidden table lists every node's full path, value, and share of
  its parent.
- Latin labels and formatted values are bidi-isolated inside RTL layouts.

## Motion

- Zooming interpolates every arc's angles and ring radii from where it is on
  screen to its place around the new centre, on one spring.
- Rings re-share the radius as levels appear or run out, so a shallow branch
  fills the chart as it zooms.
- The centre and legend values roll digit by digit; centre labels rise in
  from a soft blur; the breadcrumb slides and reflows.
- Reduced motion jumps arcs to their final place and swaps text with a short
  fade.

## Responsive & RTL

- The ring scales to its container; the legend sits beside it when there is
  room and below it on narrow screens.
- Arc labels follow the ring's curve and appear only where the arc can hold
  them.
- Touch taps zoom; the centre is a large target to zoom back out.
- Layout uses logical properties throughout, so the breadcrumb, legend, and
  tooltip mirror under `dir="rtl"` while values keep their reading order.

## Notes for AI agents

- Choose it for exploring a two to four level hierarchy by share: spend,
  storage, headcount, time.
- Give every node a stable, unique id so switching datasets morphs the arcs
  instead of remounting them.
- Keep top-level branches to about eight; each takes the next series hue
  derived from the accent and its children step lighter; past four they fall
  back to ink.
- Control `focus` when a URL or another view should drive the zoom, and
  mirror it back through `onFocusChange`.
- Do not invent props beyond the table above; localize through `labels`.
