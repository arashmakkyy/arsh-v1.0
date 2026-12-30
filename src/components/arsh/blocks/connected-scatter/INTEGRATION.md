# Connected Scatter

A connected scatterplot of two metrics over time. Each month is a point, joined in time order by a smooth path with small direction arrows. The path draws itself in once, a head marks the selected month and a time scrubber moves it along the path, a channel switch morphs the path point by point to another series, and a dashed target line (LTV = 3x CAC) splits the plot with the healthy side lightly shaded. Hovering a point shows its date and both values.

## When to use

- A growth or finance screen that shows whether unit economics are moving toward or away from a target ratio.
- Comparing how a few segments or channels travelled through the same two metrics over the same months.
- A report where specific months (a pricing change, a campaign) explain a turn and deserve a label on the path.

## When not to use

- Use a line chart or metric explorer when time itself is the axis and one metric is enough.
- Use an efficient frontier for risk against return of a portfolio you can change.
- Use a plain scatter or beeswarm when points have no time order to connect.

## Installation

```bash
npx shadcn@latest add @arsh/connected-scatter
```

## Usage

```tsx
import { ConnectedScatter } from "@/components/arsh/blocks/connected-scatter";

export function UnitEconomics() {
  return (
    <ConnectedScatter
      defaultSeries="partners"
      onMonthChange={(index) => setSelectedMonth(index)}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `series` | `ScatterSeries[]` | sample `SERIES` | Series to switch between: id, name, points in time order ({ label, x, y }) and optional notes ({ index, text, side }). Every series needs the same number of points so the path can morph. |
| `defaultSeries` | `string` | first series | Id of the series shown first. |
| `xAxis` | `ScatterAxis` | CAC $200–$1,800 | Horizontal axis: short name, title, min, max, gridline step. |
| `yAxis` | `ScatterAxis` | LTV $2,000–$6,000 | Vertical axis, same shape. |
| `targetRatio` | `number` | `3` | Slope of the reference line y = targetRatio × x; the region above is shaded healthy. |
| `formatValue` | `(value: number) => string` | whole US dollars | Formats readout, tooltip, axis ticks and the screen-reader table. |
| `title` | `string` | `"CAC and LTV by channel"` | Block heading. |
| `description` | `string` | sentence naming the metrics | One line under the heading. |
| `onMonthChange` | `(index: number) => void` | – | Called when the head settles on a month: released scrub, key press, tap on a point, or end of playback. |
| `labels` | `Partial<ConnectedScatterLabels>` | English defaults | Override any UI string. |
| `className` | `string` | – | Class on the root element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the channel switch, the play button and the month scrubber. |
| Arrow left / Arrow right | On the scrubber, moves the head one month back or forward (RTL-aware). |
| Page up / Page down | On the scrubber, moves three months at a time. |
| Home / End | On the scrubber, jumps to the first or last month. |
| Arrow keys in the channel switch | Switch channel; the path morphs to the new series. |
| Enter / Space on the play button | Plays through the months, pauses, or replays from the first month at the end. |

## Accessibility

- The scrubber is `role="slider"` over the months, with value text reading the date, both values, the ratio and whether it is above or below target.
- A polite live region announces the month when the head settles and the new values when the channel changes; playback announces only where it stops.
- The readout is a description list, so the selected month, both values and the ratio are always available as text.
- The chart drawing is hidden from assistive technology; a visually hidden table lists every month with both values and the ratio.
- Above or below target is written out in the badge, never shown by color alone.
- Keyboard focus shows a visible ring on the switch, play button and scrubber.

## Motion

- First time in view, the head travels every month and the path draws in behind it; arrows and labels appear once it lands.
- Scrubbing moves the head along the real Catmull-Rom curve; release settles on the nearest month.
- Switching channel morphs every point and the path; readout values follow the interpolated points.
- Reduced motion shows the finished path at once and jumps the head between months.

## Responsive & RTL

- Container queries: four readout cells in a row from 720px, two by two below.
- The plot is 380px tall on wide layouts, 330px at tablet widths, 300px on phones, drawn in real pixels.
- Below 480px of plot width the notes, target label and zone label hide and x ticks thin to every other gridline.
- The scrubber is 44px tall for touch; on phones the play button sits above it and quarter labels reduce to first/last.
- Logical properties throughout; the scrubber, switch arrows and labels mirror under `dir="rtl"` while Latin sample data stays bidi-isolated.

## Notes for AI agents

- Replace `SERIES`, `X_AXIS` and `Y_AXIS` with your own metrics; keep the same number of points in every series.
- Use notes sparingly (one or two per series); first and last months are labelled automatically.
- The target line passes through the origin, so it suits ratio targets; set axis mins to zoom into where the data lives.
