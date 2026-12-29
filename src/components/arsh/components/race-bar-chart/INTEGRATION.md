# Race bar chart

A ranking over time: bars overtake each other on springs as values grow,
numbers count continuously, the period rolls in, and a timeline plays,
pauses, and scrubs through time.

## When to use

- Showing how the leaders of a ranking change across many periods.
- A launch or recap moment where the motion itself is the point.
- Letting people scrub to any period and read exact values.

## When not to use

- Use line-chart when exact trends over time matter more than rank.
- Use bar-chart for a single period's comparison.
- Avoid for dashboards people glance at; autoplay competes with other content.

## Installation

```bash
npx shadcn@latest add @arsh/race-bar-chart
```

Installs the component files plus the shared `arsh-motion-tokens` bootstrap
item. The Arsh foundation tokens (`foundation.css`) must already be present
in the host app; they are never overwritten by item installs.

## Usage

```tsx
import { RaceBarChart } from "@/components/arsh/race-bar-chart";

const items = [
  { id: "chair", label: "Oak lounge chair", group: "furniture" },
  { id: "lamp", label: "Mushroom lamp", group: "lighting" },
];
const frames = [
  { period: "January", values: { chair: 14000, lamp: 66000 } },
  { period: "February", values: { chair: 30000, lamp: 128000 } },
];

export function ProductRace() {
  return (
    <RaceBarChart
      items={items}
      frames={frames}
      groups={[
        { id: "furniture", label: "Furniture" },
        { id: "lighting", label: "Lighting" },
      ]}
      label="Revenue by product"
      highlight="chair"
    />
  );
}
```

## API reference

### RaceBarChart

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` (required) | `{ id: string; label: string; group?: string }[]` | – | The things being ranked. A stable id keeps each bar's identity across frames. |
| `frames` (required) | `{ period: string; values: Record<string, number> }[]` | – | One frame per period, in order. Missing ids count as zero. |
| `label` (required) | `string` | – | What is ranked. Names the chart for assistive technology. |
| `groups` | `{ id: string; label: string }[]` | – | Names and order of the groups. The first four take the series hues and a legend appears; without groups every bar takes the first hue. |
| `formatValue` | `(value: number) => string` | compact number | Formats values on bars, in the tooltip, the total, and the table. |
| `formatTick` | `(value: number) => string` | `formatValue` | Formats the value axis. |
| `bars` | `number` | `8` | Bars shown at once. Items below the cut slide out of view. |
| `frame` | `number` | – | Controlled frame index. A new value glides the race there. |
| `defaultFrame` | `number` | `0` | Initial frame when uncontrolled. |
| `onFrameChange` | `(index: number) => void` | – | Called when the shown period changes. |
| `playing` | `boolean` | – | Controlled playback. |
| `defaultPlaying` | `boolean` | `false` | Initial playback when uncontrolled. |
| `onPlayingChange` | `(playing: boolean) => void` | – | Called when playback starts or stops. |
| `autoPlay` | `boolean` | `true` | Starts playing the first time the chart scrolls into view. Ignored with reduced motion. |
| `frameDuration` | `number` | `1400` | Milliseconds per period while playing. |
| `loop` | `boolean` | `false` | Rewinds to the first period after the last and keeps playing. |
| `highlight` | `string` | – | Item id whose name and value are emphasized, such as your own product. |
| `labels` | `Partial<RaceBarChartLabels>` | English | Overrides for total, play/pause/replay, announcements, and tooltip wording. Templates use `{value}`, `{period}`, `{name}`, `{rank}`, `{count}`, `{percent}`, `{delta}`, `{label}`. |
| `className` | `string` | – | Extra class on the root figure. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Space / Enter | Plays or pauses. At the end, replays from the start. |
| ArrowLeft / ArrowRight | Steps one period back or forward; the race glides there. |
| ArrowUp / ArrowDown | Moves the reading through the bars by rank and shows the tooltip. |
| Home / End | Jumps to the first or last period. |
| Escape | Clears the reading. |

## Accessibility

- The plot is a focusable group with a description of its keys; the timeline is `role="slider"` with the period as `aria-valuetext`.
- Stepping announces the period and the leader through a polite live region; reading a bar announces its name, rank, and value.
- A visually hidden table lists every item's value for every period.
- Group hue is never the only cue: every bar carries its name and value.

## Motion

- Time is continuous: values interpolate between periods, so bars grow smoothly and numbers count rather than jump.
- Rank changes move each row on its own spring, so overtakes read as one continuous slide; bars entering the top set rise from below and fade in.
- The drawn clock follows the requested time on a critically damped spring, so steps glide and a replay sweeps back through every period.
- Axis ticks glide with the scale; the period label rolls in with a short blur.
- Playback pauses while the chart is off screen. Reduced motion skips autoplay, steps periods without interpolation, and places bars immediately.

## Responsive & RTL

- Below a 400px container, names move inside the bars so bar length keeps its room; values sit past the name when a bar is short.
- The tick count adapts to the plot width.
- The timeline is a 36px tall touch target and scrubs with a finger.
- Fully logical layout: bars grow from the inline start, the timeline, tooltip, and arrow keys mirror under `dir="rtl"`, and Latin names and figures are bidi-isolated.

## Notes for AI agents

- Choose it for a ranking that changes over time, told as a story: top products, cities, or accounts month by month.
- Pass cumulative values (year to date) for a race that only grows, or raw values for a ranking that rises and falls.
- Keep items to about 20 and bars to 6 to 10; the table carries the rest.
- Colors derive from the accent: series 1 is the accent itself and series 2 to 4 rotate its hue, mixed toward the surface for bar fills with a saturated end cap. Set `data-accent` on an ancestor to rebrand.
