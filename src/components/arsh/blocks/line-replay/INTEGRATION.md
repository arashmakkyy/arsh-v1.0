# Line Replay

A time replay line chart that draws a day of traffic with a moving playhead, a value label on the tip, a scrubber, speed control and key moments annotated as the playhead passes them.

## When to use

- Post-launch or campaign reviews where the team wants to watch traffic respond to each announcement.
- Incident retrospectives that step through a metric with the alert, the deploy and the recovery marked.
- Storytelling pages and reports where a single series over one session or day is best understood in sequence.

## When not to use

- Use an annotated trend when people need to add and edit their own notes on a static trend.
- Use a connected scatter to replay how two measures moved together over time.
- Use a metric explorer or a line chart to compare several series or ranges at a glance without playback.

## Installation

```bash
npx shadcn@latest add @arsh/line-replay
```

Requires the shared Arsh foundation tokens and `arsh-motion-tokens`.

## Usage

```tsx
import { LineReplay, type ReplayMoment, type ReplayPoint } from "@/components/arsh/blocks/line-replay";

export function IncidentReplay({ points, moments }: { points: ReplayPoint[]; moments: ReplayMoment[] }) {
  return (
    <LineReplay
      title="Checkout errors, 14 May"
      description="Failed payments per minute across the incident window, UTC."
      data={points}
      moments={moments}
      seriesLabel="14 May"
      baselineLabel="Previous Tuesday"
      valueLabel="Errors"
      duration={20}
      onMomentReached={(moment) => analytics.track("replay_moment", { id: moment.id })}
    />
  );
}
```

Render `<LineReplay />` with no props for the launch day sample.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `ReplayPoint[]` | sample | Points in time order: `time` in minutes from the start, the replayed `value`, and an optional `baseline` drawn in full as a quiet dashed comparison. Leave `baseline` out of every point to hide the comparison, its legend entry and the ratio readout. |
| `moments` | `ReplayMoment[]` | sample | Key moments on the same clock: `id`, `time`, `title`, an optional one-line `detail` and a `kind` (`launch`, `press`, `email`, `incident`, `milestone`) that picks the icon. Incidents use the warning color and their effect is the dip over 20 minutes; every other moment reports the rise to the highest point in the next hour. |
| `title` | `string` | `"Launch day"` | Heading of the block. |
| `description` | `string` | sample text | One line under the heading that names what is measured and when. |
| `seriesLabel` | `string` | `"Launch day"` | Legend name of the replayed line. |
| `baselineLabel` | `string` | `"Typical Tuesday"` | Legend name of the comparison line, also used in the ratio readout. |
| `valueLabel` | `string` | `"On site"` | Label of the value under the playhead, in the readout and the scrubber's value text. |
| `formatTime` | `(minutes: number) => string` | clock | Formats a time on the replay clock. The default prints 9:40 am. |
| `formatTick` | `(minutes: number) => string` | hour | Formats the time axis labels. The default prints 6 am. |
| `formatValue` | `(value: number) => string` | count | Formats values in the readout, the tip label and moment effects. |
| `duration` | `number` | `16` | Seconds a full replay takes at 1×. |
| `defaultSpeed` | `0.5 \| 1 \| 2 \| 4` | `1` | Starting playback speed. |
| `defaultPosition` | `"start" \| "end"` | `"end"` | Where the playhead rests before the first play. |
| `autoPlay` | `boolean` | `false` | Plays from the start the first time the block is 40% in view. Ignored with reduced motion. |
| `onMomentReached` | `(moment: ReplayMoment) => void` | – | Called when playback passes a moment (not when scrubbing or jumping). |
| `className` | `string` | – | Class on the root element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the play button, the scrubber, the speed control and each key moment. |
| Space / Enter / K | On the scrubber, plays or pauses the replay. At the end it replays from the start. |
| Arrow left / Arrow right | On the scrubber, steps one point. Hold Shift to step an hour. |
| Page up / Page down | On the scrubber, steps an hour. |
| Home / End | On the scrubber, jumps to the start or the end. |
| Arrow keys | On the speed control, moves between 0.5×, 1×, 2× and 4×. |
| Enter / Space | On a key moment, moves the playhead to it; playback continues from there if it was playing. |

## Accessibility

- The scrubber is a `role="slider"` measured in minutes; its value text reads the time and the value.
- The readout above the chart repeats the time, the value, the ratio to the comparison and the peak so far as text; the drawing itself is hidden from assistive technology.
- Passing a moment during playback, pausing, jumping and finishing are announced through a polite live region.
- Key moments are an ordered list of buttons; the latest reached one has `aria-current`. A moment's effect line stays hidden until the replay has played through its window.
- The play button has a specific name for each state: Play replay, Pause replay, Replay from the start.
- Incidents carry a warning icon and their own title, never color alone.

## Motion

- Playback advances the playhead with requestAnimationFrame; the line, area, tip label, axis clock, scrubber and readout stay in sync.
- Replay and jumping to a moment glide the playhead without overshoot; a new jump mid-way picks up from where it is.
- Passing a moment settles its marker onto the line and rises its callout into the lane above the plot.
- Time axis labels fade out of the way of the playhead clock instead of overlapping it.
- Reduced motion keeps playback but makes rewinds, jumps and callouts instant and turns off autoplay.

## Responsive & RTL

- From a block width of 1000px the key moments sit in a divided column beside the chart; below that they move under it in two columns, and in one column below 560px.
- Below 560px the readout becomes a three-column grid with the peak on its own row, the time axis labels every six hours, the chart is 300px tall, and the scrubber takes a full row above the play button and the speed control.
- The chart keeps vertical page scrolling; a horizontal drag or a tap scrubs.
- Layout mirrors with logical properties in RTL; the chart itself keeps its time direction and Latin copy stays bidi-isolated.

## Notes for AI agents

- Choose it when the order in which something happened is the story: a launch day, an incident, an election night, a match, a trading session.
- Pass points on one clock in minutes from the start, and moments on the same clock. Points do not need to be evenly spaced; moments between points are placed by interpolation.
- The value axis is fixed to the whole series, so the line never rescales while it plays.
- The sample is an illustrative launch day for a fictional product; replace the sample data and connect the callbacks. Do not invent props.
