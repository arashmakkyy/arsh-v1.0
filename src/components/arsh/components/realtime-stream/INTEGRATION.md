# Realtime stream

A live line chart on a canvas that scrolls continuously at the display
rate. It draws one interval behind the newest reading so each point
slides in, eases its value axis, pops a marker for anomalies, and holds
still on hover so a point can be read while new ones queue.

## When to use

- Live monitoring panels and status pages.
- A hero on an infrastructure or observability page where motion shows
  the system is alive.

## When not to use

- Use line-chart for static time series.
- Use brush-chart for long histories people zoom into.
- Use sparkline for a tiny trend inside a stat.

## Installation

```bash
npx shadcn@latest add @arsh/realtime-stream
```

Installs the component plus the `arsh-motion-tokens` registry
dependency. The Arsh foundation tokens (`foundation.css`) must already
be present in the host app; they are never overwritten by this item.

## Usage

```tsx
import { RealtimeStream, type StreamPoint } from "@/components/arsh/realtime-stream";

export function Latency({ socket }: { socket: WebSocket }) {
  const [points, setPoints] = useState<StreamPoint[]>([]);
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const { t, p95 } = JSON.parse(event.data);
      setPoints((list) => [
        ...list.slice(-200),
        { t, value: p95, anomaly: p95 > 300 ? "Spike" : undefined },
      ]);
    };
    socket.addEventListener("message", onMessage);
    return () => socket.removeEventListener("message", onMessage);
  }, [socket]);
  return (
    <RealtimeStream points={points} label="p95 latency" unit="ms" interval={500} />
  );
}
```

## API reference

### RealtimeStream

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `points` (required) | `StreamPoint[]` | – | Append-only feed in ascending time: { t, value, anomaly? }. A string anomaly becomes the marker tag. |
| `label` (required) | `string` | – | What is measured. Names the chart, the current value, and the table. |
| `unit` | `string` | `""` | Unit after values, such as "ms". |
| `windowMs` | `number` | `30000` | Visible span of time. |
| `interval` | `number` | `1000` | Typical time between points. The view trails the newest point by this much. |
| `height` | `number` | `200` | Plot height in pixels. |
| `formatValue` | `(value: number) => string` | rounded | Formats values in the readout, tooltip, ticks, and table. |
| `formatTime` | `(t: number) => string` | `HH:MM:SS` | Formats times in the tooltip and table. |
| `paused` | `boolean` | – | Controlled pause. |
| `defaultPaused` | `boolean` | `false` | Initial pause when uncontrolled. |
| `onPausedChange` | `(paused: boolean) => void` | – | Called when the status button or Space toggles the pause. |
| `pauseOnHover` | `boolean` | `true` | Holds the view while the pointer is over the plot. |
| `min` | `number` | – | Fixed bottom of the value axis. Leave it out to follow the data. |
| `max` | `number` | – | Fixed top of the value axis. |
| `emptyLabel` | `string` | `"Waiting for data"` | Shown before the first point. |
| `labels` | `Partial<RealtimeStreamLabels>` | English | Overrides for live/paused/new, pause/resume, anomaly, table headings, and "now". |
| `ref` | `Ref<HTMLElement>` | – | Forwarded to the figure. |
| `className` | `string` | – | Extra class on the figure. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Focuses the plot, holds the view, and reads the newest visible point. |
| ArrowLeft / ArrowRight | Previous or next point (mirrored in RTL). |
| PageUp / PageDown | Ten points back or forward. |
| Home / End | Oldest or newest visible point. |
| Space / Enter | Pauses or resumes the stream. |
| Escape | Clears the reading and resumes. |

## Accessibility

- The current value is text with an accessible name; the rolling digits
  are aria-hidden.
- The status button is a toggle with aria-pressed and shows live or
  paused with a shape and a label, never colour alone. While held it
  counts queued readings ("Paused, 2 new").
- Anomalies are announced once in a polite live region as they arrive;
  point readings are announced as the keyboard moves.
- A visually hidden table lists the latest twenty readings with notes.

## Motion

- The line scrolls continuously at the display rate; the head
  interpolates between readings, so new points slide in rather than pop.
- The value axis eases toward the visible range, so gridlines slide
  instead of jumping.
- Anomaly markers and tags pop in with one overshoot as the head
  reaches them, then fade after a few seconds.
- Resuming glides from the held view back to live.
- Reduced motion stops the scroll: the chart redraws only when a
  reading arrives, without interpolation or pops.

## Responsive & RTL

- The canvas fills its container at the device pixel ratio and redraws
  on resize. Time labels thin out as the plot narrows.
- Touch reads points with a press and drag, which also holds the view.
- In `dir="rtl"` the plot mirrors: newest at the inline end, value
  labels in the inline-end gutter, arrow keys mirrored, Latin values
  bidi-isolated.
- One canvas, one requestAnimationFrame loop, stopped off screen and in
  hidden tabs. Theme tokens are resolved from hidden probes a few times
  a second, not every frame; the accent is lifted in dark mode.

## Notes for AI agents

- Choose it for one live measure where the last seconds or minutes
  matter: latency, throughput, queue depth, active users.
- Set `interval` to the feed's cadence and `windowMs` to a few dozen
  points; trim the array to a few windows.
- Flag anomalies on the data itself with a short tag; the chart does
  not detect them.
- For history or several series, use line-chart or brush-chart instead.
