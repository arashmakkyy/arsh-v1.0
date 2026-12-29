# Window range

A time window over a live area chart: drag its edges to resize, drag or flick it to pan with momentum, and the dates roll to their new values.

## When to use

- Choosing the date range of an analytics report while seeing the shape of the data behind it.
- Scrubbing a window over usage, revenue or latency to compare periods.
- A compact overview with a movable window above a detailed chart or table.

## When not to use

- Use date-range-picker when people pick exact dates from a calendar or the range spans years.
- Use brush-chart when the window should zoom a large detailed chart and show events in place.
- Use slider or gooey-range for numeric ranges that have no series to show.

## Installation

```bash
npx shadcn@latest add @arsh/window-range
```

Installs the component source plus its registry dependency `arsh-motion-tokens`. The shared foundation tokens must already be present in the host app.

## Usage

```tsx
import { useState } from "react";
import { WindowRange } from "@/components/arsh/components/window-range";

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const FIRST = Date.UTC(2026, 3, 1);

export function VisitorsReport({ visits }: { visits: number[] }) {
  const last = visits.length - 1;
  const [range, setRange] = useState<[number, number]>([last - 29, last]);

  return (
    <WindowRange
      label="Report dates"
      data={visits}
      value={range}
      onValueChange={setRange}
      onValueCommit={loadReport}
      minSpan={6}
      format={(index) => day.format(FIRST + index * 86_400_000)}
      formatSpan={(span) => `${span + 1} days`}
      live
    />
  );
}
```

## API reference

### WindowRange

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` (required) | `readonly number[]` | – | The series behind the window, one number per point. Pass a new array to morph the chart to it. |
| `value` | `[number, number]` | – | Controlled window as [start, end] in domain units. Pair with onValueChange. A new value from outside glides the frame there. |
| `defaultValue` | `[number, number]` | the last quarter | Starting window when uncontrolled. |
| `onValueChange` | `(value: [number, number]) => void` | – | Runs on every change while dragging, coasting after a flick or pressing keys. |
| `onValueCommit` | `(value: [number, number]) => void` | – | Runs once the window has settled after a drag, a flick or a key. |
| `min` | `number` | `0` | Start of the domain, for example day 0. |
| `max` | `number` | `data.length - 1` | End of the domain. |
| `step` | `number` | `1` | Both ends snap to this step, counted from min. |
| `largeStep` | `number` | a tenth of the domain | How far Page Up, Page Down and Shift with an arrow move. |
| `minSpan` | `number` | `step` | The narrowest window as end minus start, in domain units. |
| `maxSpan` | `number` | the whole domain | The widest window as end minus start, in domain units. |
| `format` | `(value: number) => string` | – | Formats the start and end readouts and the spoken values. |
| `formatSpan` | `((span: number) => string) \| null` | – | Formats the middle readout from end minus start. Pass null to hide it. |
| `ticks` | `readonly { value: number; label: string }[]` | – | Labels under the chart, such as the first day of each month. |
| `label` | `string` | `"Date range"` | Names the group and prefixes the slider names. |
| `live` | `boolean` | `false` | Pulses a dot on the latest point. |
| `accent` | `string` | – | Any CSS color for the frame and the line. Defaults to the accent token, lightened in dark mode. |
| `height` | `number` | `112` | Height of the chart in px, from 64 to 240. |
| `disabled` | `boolean` | `false` | Dims the control and ignores pointer and keys. |
| `labels` | `Partial<WindowRangeLabels>` | – | Overridable slider name fragments for localization. |
| `className` / `style` | `string` / `CSSProperties` | – | Applied to the root element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves focus to the start edge, the window, then the end edge. |
| Arrow Right / Arrow Left | On an edge, moves that edge by one step. On the window, pans the whole window by one step. |
| Arrow Up / Arrow Down | Same as Arrow Right and Arrow Left. |
| Shift + Arrow, Page Up / Page Down | Moves the edge or the window by the large step. |
| Home / End | On the window, pans it to the start or end of the domain. On an edge, moves it as far as the span limits allow. |

## Accessibility

- The component is a group named by `label` with three focusable `role="slider"` elements: the start edge, the window and the end edge.
- Each edge speaks its formatted date, with `aria-valuemin` and `aria-valuemax` that respect `minSpan` and `maxSpan`. The window speaks both ends, such as "Aug 31 to Sep 29".
- The chart, the frame and the rolling readouts are decorative and hidden from assistive technology; the sliders carry every value.
- Pressing into a limit with a key nudges the frame against it instead of failing silently.
- Pointer focus draws no ring; keyboard focus shows the shared focus ring. A pressed part takes focus so keys continue where the pointer left off.

## Motion

- Dragging an edge or the window follows the finger one to one. Past either end of the domain, or past the span limits, the frame rubber-bands.
- Releasing a pan keeps the measured speed: the landing point is projected from the flick, snapped to a step and reached on a critically damped spring that starts at the flick's speed. Grabbing it mid-coast stops it where it is.
- A press outside the window glides it to center on the finger; dragging on moves it from there. Keys, presets and new values from props glide the same way.
- The full-color chart shows through a clip scaled to the window; outside it the muted copy shows.
- The readouts roll each changed digit, and month names as a whole word, in the direction of change. During a drag they update in place.
- New data morphs the line and area from the old shape. The live dot pulses.
- With reduced motion the frame jumps to each value; there is no coast, rubber band, roll, chart morph or pulse.

## Responsive & RTL

- The chart and frame fill their container from 320px up. The readouts share one row with the length in the middle; hide it with `formatSpan={null}` in very tight spaces.
- The plot takes the press with `touch-action: pan-y`, so vertical page scroll still works over the chart. The edges have 14px hit areas.
- Tick labels sit under their values; pass fewer ticks at narrow widths.
- In `dir="rtl"` the whole window mirrors: the start edge sits at the inline start, arrows flip, and Latin readouts keep their order.

## Notes for AI agents

- Map the domain to indices and format them: pass `min={0}`, one data point per day and a `format` that turns the index into a date. `formatSpan` receives end minus start, so add one for an inclusive day count.
- Recompute totals in `onValueChange` for live feedback, and fetch in `onValueCommit`, which fires once the window settles.
- Pair it with quick range buttons that set `value`; the frame glides to them and the readouts roll.
- Set `live` only when the latest point really is still changing.
- Keep the data to one point per step, a few hundred points at most.
