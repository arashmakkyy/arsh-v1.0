# Funnel chart

A tapered conversion funnel drawn as one smooth band: flat across each step
and eased between them, with drop-off at every boundary. Segments can be
isolated or split with a 2px gap, and every change morphs the band.
Optional dots stream through it and the share that leaves at each step
falls out.

## When to use

- Conversion through a fixed sequence of steps.
- Comparing how two segments convert through the same steps.
- A hero chart on a growth or analytics page where the drop-off is the story.

## When not to use

- Use sankey-flow when people can branch, skip, or loop between steps.
- Use bar-chart for unordered categories.
- Use line-chart for conversion over time.

## Installation

```bash
npx shadcn@latest add @arsh/funnel-chart
```

Installs the component files plus the shared `arsh-motion-tokens` bootstrap
item. The Arsh foundation tokens (`foundation.css`) must already be present
in the host app; they are never overwritten by item installs.

## Usage

```tsx
import { useState } from "react";
import { FunnelChart } from "@/components/arsh/funnel-chart";

const segments = [
  { key: "mobile", label: "Mobile" },
  { key: "desktop", label: "Desktop" },
];
const stages = [
  { key: "visit", label: "Visited store", values: { mobile: 68420, desktop: 31580 } },
  { key: "cart", label: "Added to cart", values: { mobile: 9140, desktop: 7280 } },
  { key: "purchase", label: "Purchased", values: { mobile: 1540, desktop: 2050 } },
];

export function Checkout() {
  const [view, setView] = useState("total");
  return (
    <FunnelChart
      stages={stages}
      segments={segments}
      view={view}
      label="Checkout funnel"
      unit="sessions"
    />
  );
}
```

Drive `view` from a segmented control: `"total"` for the combined band,
`"split"` to stack every segment with a gap, or a segment key to isolate it
(the band rescales to fill the height).

## API reference

### FunnelChart

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `stages` (required) | `FunnelStage[]` | – | Ordered steps: `{ key, label, value?, values? }`. Use `value` without segments, `values` keyed by segment with them. |
| `segments` | `FunnelSegment[]` | – | Parts of every step, such as devices: `{ key, label }`. Leave it out for one total per step. |
| `label` (required) | `string` | – | What is counted. Names the chart, the summary, and the table. |
| `unit` | `string` | `""` | Noun after counts in the tooltip and table, such as `"sessions"`. |
| `view` | `"total" \| "split" \| string` | `"total"` | `"total"` draws one band, `"split"` stacks every segment with a gap, and a segment key isolates it and rescales the band to fill the height. |
| `flow` | `boolean` | `true` | Dots that stream through the band. Each decides up front where it leaves, so the falling share matches the real drop-off. |
| `orientation` | `"auto" \| "horizontal" \| "vertical"` | `"auto"` | Auto turns the funnel vertical below 420px of container width, with steps listed down the side. |
| `height` | `number` | `200` | Band area thickness in pixels when horizontal. |
| `formatValue` | `(value: number) => string` | – | Formats counts. Defaults to compact numbers in headings and full numbers in the tooltip. |
| `activeIndex` | `number \| null` | – | Controlled step in focus. |
| `onActiveChange` | `(index: number \| null) => void` | – | Called as the step in focus changes. |
| `emptyLabel` | `string` | `"No data"` | Message when the first step is zero. |
| `ref` | `Ref<HTMLElement>` | – | Forwarded to the figure. |
| `className` | `string` | – | Extra class on the figure. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Focuses the funnel and reads the first step. |
| ArrowRight / ArrowDown | Next step (mirrored in RTL). |
| ArrowLeft / ArrowUp | Previous step (mirrored in RTL). |
| Home / End | First or last step. |
| Escape | Clears the reading. |

## Accessibility

- The chart is a focusable group with a roledescription and instructions; the band, dots, and headings are aria-hidden.
- A polite live region reads the step, its count, the share kept from the previous step, and the share of the first.
- A visually hidden summary and a table list every step per segment with both rates.
- Drop-off uses an arrow glyph and a number, never colour alone.

## Motion

- Switching views morphs the band from the shape on screen with a spring; the split gap opens and closes with the same spring.
- Counts and rates roll to their new values.
- A soft column and an accent clip glide to the step in focus; the tooltip follows on its own spring and stays inside the chart.
- The band grows out of its centre line the first time it is seen.
- Dots run on a canvas at the display rate, pause off screen and in hidden tabs, and are never drawn with reduced motion, where the morphs also land immediately.

## Responsive & RTL

- Horizontal from 420px of container width, vertical below with step names down the side.
- The tooltip flips and clamps so it never leaves the chart.
- Touch reads steps with a press and drag; the page still scrolls vertically.
- In RTL the band flows right-to-left, headings and drop-off markers mirror, arrow keys follow the visual direction, and Latin labels/numbers are bidi-isolated so punctuation trails correctly.

## Notes for AI agents

- Choose it for ordered steps where each keeps part of the previous one: signup, checkout, onboarding, sales pipeline.
- Pass segments and drive `view` from a segmented control to compare devices, plans, or channels.
- Keep stage labels short; they wrap to two lines above the band.
- Turn `flow` off for dense dashboards where motion would distract.
- Segment colours come from Arsh tokens (accent first, then sampled category hues) and lighten automatically in dark mode; do not hardcode hex values.
