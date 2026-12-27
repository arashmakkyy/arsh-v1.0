# Timeline

> A vertical activity feed grouped by day, for project history, audit logs, and deploy streams. Use it when order and recency matter; use a table when people need to sort or compare.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Timeline when you need a vertical activity feed grouped by day, for project history, audit logs, and deploy streams. Use it when order and recency matter; use a table when people need to sort or compare.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Timeline when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/timeline
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Timeline, type TimelineEvent } from "@/components/arsh/components/timeline";

const now = Date.now();
const events: TimelineEvent[] = [
  {
    id: "e1",
    at: now - 1000 * 60 * 8,
    actor: "Emma Collins",
    title: "merged Checkout redesign into main",
    meta: "Pull request #482",
    avatar: "/avatars/emma.jpg",
  },
  {
    id: "e2",
    at: now - 1000 * 60 * 42,
    actor: "Marcus Johnson",
    title: "deployed preview to staging",
    meta: "Build #1290",
    avatar: "/avatars/marcus.jpg",
  },
];

export function Example() {
  return (
    <Timeline events={events} now={now} label="Project activity" maxHeight={380} />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `events` | `TimelineEvent[]` | required | Updates in any order; the newest shows first. |
| `now` | `number` | required | Reference time for relative labels and day groups, in epoch milliseconds. Pass a ticking clock to keep labels fresh. |
| `label` | `string` | required | Accessible name for the feed. |
| `timeZone` | `string` | optional | Time zone for day groups and clock times. Fixed by default so server and client agree. |
| `locale` | `string` | optional | Optional configuration value. |
| `maxHeight` | `number \| string` | optional | Height of the scrolling area. Without it the feed grows with the page and reveals on page scroll. |
| `scrollToNew` | `boolean` | optional | Scroll back to the top when a new update arrives while the feed is scrolled down. |
| `defaultExpanded` | `string[]` | optional | Optional configuration value. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | optional | Heading level for the day labels. |
| `className` | `string` | optional | Optional configuration value. |

## Keyboard interactions

- Follows native HTML and ARIA keyboard behavior for its interactive elements; focus states use the shared focus token.
- Tab moves focus through interactive controls in document order and Enter or Space activates the focused control where applicable.

## Accessibility

- Uses semantic HTML and ARIA attributes where the interaction requires them.
- Respects the shared focus ring tokens and remains legible across light, dark, and all eight accent presets.

## Motion

- Uses Motion with shared `motionTokens` presets and honors `useReducedMotion()` so spatial movement is replaced with instant or faded state changes.

## Responsive & RTL

- Built with logical utilities and logical CSS properties, so spacing, alignment, and directional motion mirror automatically under `dir="rtl"`.
- Uses fluid widths and container-aware layout so the item composes cleanly inside desktop, tablet, and mobile containers.

## Notes for AI agents

- Import Timeline from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
