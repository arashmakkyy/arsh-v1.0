# Goal Tracker

A team goals card where objectives open into key results with owners, confidence and progress bars. A weekly check-in updates a value, confidence and note in place, fills the bar and recalculates the objective, and a quarter selector steps from last quarter's final scores to next quarter's planning.

## When to use

- Showing a team's quarterly objectives and key results with owners and confidence.
- Collecting a lightweight weekly check-in (value, confidence, note) without leaving the page.
- Comparing the active quarter against last quarter's final scores.

## When not to use

- A single KPI with a trend line; use a metric or stat card.
- Task or project tracking with assignees and due dates; use a task list or kanban block.
- Org-wide goal trees with parent and child alignment; this card is one level deep.

## Installation

```bash
npx shadcn@latest add @arsh/goal-tracker
```

Install the shared foundation once in the host app; this item never overwrites it.

## Usage

```tsx
import { GoalTracker, type GoalCheckIn, type GoalQuarter } from "@/components/arsh/blocks/goal-tracker";

export function TeamGoals({ quarters }: { quarters: GoalQuarter[] }) {
  return (
    <GoalTracker
      title="Platform goals"
      quarters={quarters}
      autoPlay={false}
      onCheckIn={async (checkIn: GoalCheckIn, { signal }) => {
        const response = await fetch("/api/check-ins", { method: "POST", body: JSON.stringify(checkIn), signal });
        if (!response.ok) throw new Error("Check-in failed");
      }}
    />
  );
}
```

## API reference

### GoalTracker

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `quarters` | `GoalQuarter[]` | `sampleGoalQuarters` | Quarters, oldest first. Each has id, label, status (`active`, `closed` or `planning`), optional meta and footnote lines, and objectives. Seeds the card; saved check-ins update it in place. |
| `title` | `string` | `"Company goals"` | Card heading. |
| `quarterId` | `string` | – | Selected quarter id. Pair with `onQuarterChange` to control the selector. |
| `defaultQuarterId` | `string` | the active quarter | Quarter shown first when uncontrolled. |
| `onQuarterChange` | `(quarterId: string) => void` | – | Called when the person steps to another quarter. |
| `onCheckIn` | `(checkIn: GoalCheckIn, context: { signal: AbortSignal }) => Promise<void> \| void` | – | Saves a check-in: quarterId, objectiveId, keyResultId, value, previousValue, confidence and note. Throw to show the error state with Retry; the signal aborts when the person cancels. Leave it out to simulate a save. |
| `autoPlay` | `boolean` | `true` with sample data, `false` with your own | Plays one scripted check-in the first time the card scrolls into view. Any pointer or key input hands control back at once. |
| `className` | `string` | – | Extra class on the card wrapper. |

### GoalKeyResult

Progress runs from `start` to `target`, so a target below start (latency, cost, ticket counts) also works.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` (required) | `string` | – | Stable id, returned in `GoalCheckIn`. |
| `title` (required) | `string` | – | What success looks like. |
| `start` (required) | `number` | – | Value when the quarter began. |
| `target` (required) | `number` | – | Value that counts as 100%. |
| `current` (required) | `number` | – | Latest checked-in value. |
| `prefix` | `string` | – | Text before the number, such as `"$"`. |
| `unit` | `string` | – | Text after the number, such as `"%"`, `" ms"` or `"k"`. |
| `decimals` | `number` | `0` | Decimal places shown and pre-filled in the check-in. |
| `confidence` (required) | `"on-track" \| "at-risk" \| "off-track"` | – | Owner's confidence, shown as an icon and label and as the bar color. |
| `source` | `{ name: string; icon?: ReactNode }` | – | Where the number is synced from, shown as a small mark. |

### GoalObjective

Progress is the mean of its key results; confidence is their rounded mean.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` (required) | `string` | – | Stable id. |
| `title` (required) | `string` | – | The objective. |
| `owner` (required) | `{ name: string; avatar?: string }` | – | Owner shown with an avatar. |
| `keyResults` (required) | `GoalKeyResult[]` | – | Two to five key results reads best. |

Helpers `keyResultProgress`, `objectiveProgress`, `formatGoalValue` and `sampleGoalQuarters` are exported.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the quarter buttons, objectives, key results and the footer Check in button. |
| Enter / Space | On an objective, expands or collapses it. On a key result, opens its check-in with the value selected. |
| Arrow keys | In the check-in, moves between On track, At risk and Off track. |
| Enter | In the check-in, saves. |
| Escape | Cancels the check-in and returns focus to the key result. |

## Accessibility

- Objectives are disclosure buttons with `aria-expanded` and `aria-controls`; collapsed bodies are inert.
- Each key result button has a label with its value, target, progress and confidence, so the visual bar is not the only source.
- Confidence is always an icon plus a text label, never color alone.
- The check-in is a labelled form; the hidden form and hidden key results are inert so focus never lands on invisible controls.
- A polite live region announces saves, errors and the recalculated objective, and says when a save was simulated.

## Motion

- Bars fill once when the card first scrolls into view, then tween to new values (560ms ease-out) with percentages counting in tabular numerals.
- The objective bar follows its key result 120ms later so cause and effect read clearly.
- Key results and the check-in form share one grid cell and crossfade (100ms out, 160ms in), so the card never changes height when the form opens.
- Objective bodies open with a bounce-free 240ms transition on measured height; quarters crossfade with an 8px directional shift and the empty state borrows the previous height.
- Reduced motion keeps the end states, crossfades and feedback, and drops the fill travel, shifts and the scripted demo.

## Responsive & RTL

- Fluid from 360px to 640px wide using container queries, so it adapts to its column rather than the viewport.
- Below 480px the card chrome drops away, key-result bars run full width and the confidence picker moves under the value field; below 380px owner names collapse to avatars.
- Titles truncate with an ellipsis; numbers, labels and bars never wrap or shift.
- Logical properties throughout, so `dir="rtl"` mirrors the card while Latin values stay in reading order.

## Notes for AI agents

- Use for OKRs, team goals or quarterly targets inside a product: a settings or team page, a dashboard column, or a weekly review.
- Pass real data through `quarters` and persist check-ins in `onCheckIn`; the card updates after the promise resolves and shows Retry if it throws.
- Set `start`, `target` and `current` in the metric's own units; the card computes progress, so decreasing targets need no special handling.
- Set `autoPlay={false}` in production. The sample data plays one demo check-in by default.
- Keep one card per team; for many teams, stack cards rather than adding more objectives to one card.
