# Activity Feed

A team activity feed grouped by day on a quiet avatar timeline, with a type filter, a live new updates button, expandable details, and a mark all read sweep.

## When to use

- A workspace or project activity page for a team product.
- A dashboard panel that shows what changed since someone last looked.

## When not to use

- Compliance history that needs search, export, and exact timestamps.
- A personal inbox opened from a bell.
- Public release notes.

## Installation

```bash
npx shadcn@latest add @arsh/activity-feed
```

Installs the block source plus the `arsh-motion-tokens` registry dependency. Requires the Arsh foundation tokens in the host app.

## Usage

```tsx
import { ActivityFeed } from "@/components/arsh/blocks/activity-feed";

export function ProjectActivity({ events, live }: { events: Activity[]; live: Activity[] }) {
  return <ActivityFeed items={events} incoming={live} onRead={ids => markRead(ids)} />;
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `Activity[]` | sample data | Events, newest first: id, type, actor, hue, action, target, project, day offset, time, unread, optional preview and detail. |
| `incoming` | `Activity[]` | sample data | Events that arrive while the feed is open; they wait behind the new updates button. Pass `[]` to turn off the simulation. |
| `incomingInterval` | `number` | `6000` | Milliseconds between simulated arrivals. |
| `today` | `string` | current date | ISO date the day offsets count back from. |
| `defaultRange` | `"today" \| "week" \| "month"` | `"week"` | How far back the feed reaches. |
| `onRead` | `(ids: string[]) => void` | – | Called when events are marked read, one at a time or all at once. |
| `title` | `string` | `"Activity"` | Heading. |
| `labels` | `Partial<ActivityFeedLabels>` | English | Override any UI string. |
| `className` | `string` | – | Class on the root. |

Detail kinds: `comment` (text), `diff` (file + signed lines), `deploy` (status, commit, build time), `photos` (scene indexes).

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the type filter, the new updates button, and each expandable event. |
| Enter / Space | Expands or collapses an event and marks it read. |
| Arrow keys | Move the type filter selection (RTL-aware). |

## Accessibility

- Each day is a labeled section with a heading; events are an ordered list.
- Expandable events are buttons with `aria-expanded` and `aria-controls`.
- Unread state is spoken as part of the event and shown with an accent time, not color alone.
- The type filter is a labeled group of toggle buttons with `aria-pressed` and arrow key navigation.
- A polite status region announces new updates shown and how many were marked read.

## Motion

- New events queue behind a floating button; showing them slides the new events in at the top.
- Mark all read sends a hairline down the list; each row releases its unread styling as the line passes.
- Changing the type filter crossfades the list.
- Details open with a height spring; the one-line preview gives way to the full detail.
- Reduced motion removes the sweep and travel, keeping instant state changes.

## Responsive & RTL

- Type filters scroll sideways on narrow screens; counts and the unread pill hide below 560px container width.
- Below 560px the meta preview hides and the card chrome drops to full-bleed.
- Day headings stick with a translucent material while their events scroll under them.
- Fully logical RTL: timeline, badges, and filter arrows mirror; Latin names, times, and code stay bidi-isolated.

## Notes for AI agents

- Map your events to `action` and `target` so each row reads as one sentence.
- Push websocket events into `incoming`; the new updates button counts them and merges them on click.
- Keep details short: a comment, a small diff, a deploy summary, or up to four photos.
- Persist read state through `onRead`.
