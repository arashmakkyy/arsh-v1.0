# Activity Rings

> Daily goals as concentric tick rings that sweep, count up, and trace a second lap past 100%.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Daily goals that fill up and can be exceeded, such as move, exercise, and stand.
- Fitness or habit dashboards with a week picker to compare days.
- Cases where the average completion of several goals should read at a glance in the center, and one goal can be isolated from the legend.

## When not to use

- A single value against a range: use Progress or Gauge instead.
- Quotas and allowances that should stay under a limit: use Usage Meter instead.
- Streaks across many weeks: use Activity Heatmap instead.
- More than about five or six goals on one dial; the rings tighten automatically, but consider splitting the view.

## Installation

```bash
npx shadcn@latest add @arsh/activity-rings
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout. The component ships no CSS file; it relies on the shared foundation tokens and `arsh-motion-tokens`.

## Usage

```tsx
import { useState } from "react";
import { ActivityRings, type ActivityRingsDay, type ActivityRingsMetric } from "@/components/arsh/components/activity-rings";

const metrics: ActivityRingsMetric[] = [
  { id: "move", label: "Move", unit: "kcal", goal: 500 },
  { id: "exercise", label: "Exercise", unit: "min", goal: 30 },
  { id: "stand", label: "Stand", unit: "hr", goal: 12 },
];

const week: ActivityRingsDay[] = [
  { id: "mon", label: "Monday, March 2", short: "Mon", values: { move: 430, exercise: 26, stand: 11 } },
  { id: "tue", label: "Tuesday, March 3", short: "Tue", values: { move: 540, exercise: 34, stand: 12 } },
  { id: "wed", label: "Wednesday, March 4", short: "Wed", values: { move: 380, exercise: 18, stand: 8 } },
];

export function Today() {
  const [day, setDay] = useState("wed");
  return (
    <ActivityRings
      metrics={metrics}
      days={week}
      day={day}
      onDayChange={setDay}
      onRingClose={(metric, dayId) => console.log("closed", metric, dayId)}
    />
  );
}
```

## API reference

### ActivityRings

Daily goals drawn as concentric tick rings, one ring per metric from the outside in. Arcs sweep to the selected day's values, a second lap traces the inside edge past 100%, and numbers count to their new amounts.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `metrics` (required) | `{ id: string; label: string; unit: string; goal: number; color?: string }[]` | – | One ring per metric, from the outside in. `color` accepts any CSS color and falls back to the built-in indigo, amber, and sage palette (cycling after three). |
| `days` (required) | `{ id: string; label: string; short: string; values: Record<string, number> }[]` | – | Days for the week picker, in display order. `label` is the full date for assistive technology; `short` is shown under the day. `values` is keyed by metric id. |
| `day` | `string` | – | Controlled selected day id. |
| `defaultDay` | `string` | last day | Initial selected day when uncontrolled. Falls back to the last day if the id is unknown. |
| `onDayChange` | `(day: string) => void` | – | Called when a day is picked from the week picker. |
| `focused` | `string \| null` | – | Controlled isolated metric id. |
| `defaultFocused` | `string \| null` | `null` | Initial isolated metric when uncontrolled. |
| `onFocusedChange` | `(metric: string \| null) => void` | – | Called when a goal is selected or cleared from the legend. |
| `onRingClose` | `(metric: string, day: string) => void` | – | Called when a value on the same day crosses its goal (from below the goal to at or above it). Does not fire on mount, day switches, or goal edits alone. |
| `label` | `string` | `"Activity"` | Accessible name of the section. |
| `className` | `string` | – | Extra class on the root. |

### Exported types

| Type | Shape |
| --- | --- |
| `ActivityRingsMetric` | `{ id: string; label: string; unit: string; goal: number; color?: string }` |
| `ActivityRingsDay` | `{ id: string; label: string; short: string; values: Record<string, number> }` |
| `ActivityRingsProps` | Props of `ActivityRings` shown above. |

## Keyboard interactions

| Keys | Where | Action |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | Whole component | Moves to the selected day (single tab stop), then through the legend rows. |
| `ArrowRight` / `ArrowLeft` | Week picker | Picks the next or previous day; mirrored automatically under `dir="rtl"`. Wraps at the ends. |
| `ArrowDown` / `ArrowUp` | Week picker | Picks the next or previous day in display order. Wraps at the ends. |
| `Home` / `End` | Week picker | Picks the first or last day. |
| `Enter` / `Space` | Legend row | Isolates that goal, or clears the isolation if it is already selected. |

## Accessibility

- The dial is a single `role="img"` labelled with the selected day's full date and every goal's percent, e.g. `"Wednesday, March 4: Move 76%, Exercise 60%, Stand 67%"`. The SVG itself is hidden from assistive technology.
- Legend rows are toggle buttons with `aria-pressed` and a spoken summary such as `"Move, 420 of 500 kcal, 84 percent"`. Visible counters are hidden from assistive technology so mid-animation digits are never announced.
- The week picker is a `role="radiogroup"` named `"Day"`. Each day is a `role="radio"` named by its full `label` with `aria-checked`, and only the selected day is in the tab order (roving tabindex).
- Every interactive control uses the shared focus outline tokens. The legend's closed-goal check is decorative; closure is also stated in the spoken summary and percent.
- Light, both dark modes (`.dark` and `[data-theme="dark"]`), and all eight `data-accent` presets are supported through foundation tokens.

## Motion

- `MotionConfig` sets `reducedMotion="user"`. Under reduced motion the arcs, counters, and day indicator jump to their new values without a sweep, and CSS transitions are disabled.
- Ring sweeps and counters are spring `MotionValue`s driven by `animate`, with no animation loop between changes. A change mid-flight continues from the on-screen value, so rapid day switches redirect smoothly.
- Each ring uses a local spring preset (`motionTokens.activity.sweep`), counters use a critically damped spring (`motionTokens.activity.count`), and the day indicator uses the shared snappy spring, all built on `arsh-motion-tokens`.
- First animation waits until the component scrolls into view (`useInView`, once). Hovering or selecting a goal dims the other rings and legend rows through opacity transitions.
- Past 100%, a second arc traces the inside edge of the same ring; values are capped at two laps on the dial while the readout keeps the true percentage.

## Responsive & RTL

- The root is a named inline-size container with a maximum width of `38rem`.
- At container widths of `30rem` and wider, the legend sits beside the rings. Narrower containers stack the rings above a compact legend.
- Layout uses logical properties and utilities only, so the dial, picker, legend, and second-lap direction mirror under `dir="rtl"`. Arrow keys in the week picker read the computed direction and swap Left and Right accordingly.
- The SVG uses a fixed `220` unit viewBox and scales fluidly with the container; stroke widths and ring spacing adapt automatically when four or more metrics are supplied.

## Notes for AI agents

- Import `ActivityRings` from the item index and pass semantic props only; do not invent extra props or override ring colors with raw Tailwind palette classes. Use `metric.color` when a custom CSS color is required.
- Keep metric ids stable and use the same ids as keys in every day's `values`. Missing or non-finite values count as zero; non-positive goals count as zero progress.
- Control `day` when another view (date navigation, routing) drives the selected date; leave it uncontrolled and use `defaultDay` otherwise. The same pattern applies to `focused` and `defaultFocused`.
- `onRingClose` fires only when a value rises from below its goal to at or above it on the same day. It is safe to use for celebrations or analytics; guard against duplicate side effects in your own handler.
- Keep demo data, celebration toasts, and page framing in the host app rather than inside the registry item.
- Related items: `progress`, `gauge`, `usage-meter`, `activity-heatmap`, `animated-counter`.
