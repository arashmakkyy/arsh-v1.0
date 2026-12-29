# Radar chart

Two or three profiles on one web: shapes morph when you swap a profile, and a sweep across the axes compares values in place.

## When to use

- Comparing the profile of a few options across shared measures.
- Showing strengths and gaps at a glance, such as scores or ratings.

## When not to use

- Use bar-chart when the precise difference on one measure matters.
- Use plan-matrix for feature comparisons with yes or no values.
- Avoid more than three profiles; the shapes stop being readable.

## Installation

```bash
npx shadcn@latest add @arsh/radar-chart
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` in the host app.

## Usage

```tsx
import { RadarChart } from "@/components/arsh/radar-chart";
import type { RadarSeries } from "@/components/arsh/radar-chart";

const axes = [
  { key: "talent", label: "Talent pool" },
  { key: "afford", label: "Affordability" },
  { key: "transit", label: "Transit" },
  { key: "life", label: "Quality of life" },
  { key: "tax", label: "Tax climate" },
];

export function Offices({ rival }: { rival: RadarSeries }) {
  return <RadarChart axes={axes} series={[lisbon, rival]} label="Office locations" />;
}
```

## API reference

### RadarChart

Two or three profiles on one web of five to eight measures. Profiles are drawn by position, so replacing one morphs its shape into the next. Moving across the web picks the nearest axis and compares every profile's value there.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `axes` (required) | `RadarAxis[]` | – | Measures around the web, clockwise from the top: { key, label, max? }. At least three. |
| `series` (required) | `RadarSeries[]` | – | Up to three profiles: { key, label, values }. They take the series hues in order, the first derived from the accent; replacing the series at a position morphs that shape. |
| `label` (required) | `string` | – | What is compared. Names the chart, the summary, and the table. |
| `max` | `number` | `100` | Default top of every axis. |
| `rings` | `number` | `4` | Concentric guides. |
| `size` | `number` | `320` | Largest web diameter in pixels. It shrinks to fit narrow containers. |
| `formatValue` | `(value: number, axis: RadarAxis) => string` | – | Formats values in the tooltip and table. |
| `activeAxis` | `string \| null` | – | Controlled axis in focus. |
| `onActiveAxisChange` | `(key: string \| null) => void` | – | Called as the axis in focus changes. |
| `legend` | `boolean` | `true` | Profile names with a line key. Hovering or pressing one brings its shape forward. |
| `emptyLabel` | `string` | `"No data"` | Message with fewer than three axes or no series. |
| `labels` | `Partial<RadarChartLabels>` | – | Localised accessible name and hidden-table strings. |
| `ref` | `Ref<HTMLElement>` | – | Forwarded to the figure. |
| `className` | `string` | – | Extra class on the figure. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Focuses the web and reads the first axis, then the legend. |
| ArrowRight / ArrowDown | Next axis, clockwise. |
| ArrowLeft / ArrowUp | Previous axis. |
| Home / End | First or last axis. |
| Escape | Clears the reading. |

## Accessibility

- The web is a focusable group with a roledescription and instructions; shapes and labels are aria-hidden.
- A polite live region reads the axis and every profile's value there.
- A visually hidden summary and a table list every value by measure and profile.
- Profiles are named in the legend and the tooltip with a line key, so identity never relies on colour alone.

## Motion

- Swapping a profile morphs its shape from the one on screen with a gently bouncing spring.
- The web unfolds from the centre the first time it is seen.
- Vertex markers and the tooltip glide between axes on springs; the tooltip sits past the axis label so the label and vertices stay visible.
- Reduced motion swaps shapes and moves markers immediately.

## Responsive & RTL

- The web shrinks to the container and the label ring tightens below 360px; axis labels wrap.
- The tooltip clamps inside the chart at every width.
- Touch reads axes with a press and drag.
- In RTL the web mirrors, arrow keys follow the mirrored order, and Latin labels and figures stay bidi-isolated.

## Notes for AI agents

- Choose it for the overall shape of two or three profiles on the same five to eight measures: products, plans, locations, candidates.
- Put the subject of the story first so it takes the accent-derived first series, and drive the second position from a picker to get the morph.
- Every axis must point the same way, higher is better, or the shape misleads.
- For exact comparison of values, pair it with a table or use bar-chart.
