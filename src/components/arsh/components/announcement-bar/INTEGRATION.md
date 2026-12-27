# Announcement Bar

> A slim announcement bar that rotates through messages with optional controls, auto-play, action links, and dismiss.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Announcement Bar when you need a slim announcement bar that rotates through messages with optional controls, auto-play, action links, and dismiss.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Announcement Bar when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/announcement-bar
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { AnnouncementBar } from "@/components/arsh/components/announcement-bar";

export function Example() {
  return (
    <>
      <div className="overflow-hidden rounded-surface border border-border">
        <AnnouncementBar
          id="demo-announcement"
          controls
          autoPlay={false}
          messages={[
            { id: "launch", message: "Arsh UI 2.0 is here — 146 refreshed components and blocks.", action: { label: "Read the notes", href: "#" } },
            { id: "sale", message: "Save 20% on annual plans this week.", action: { label: "View pricing", href: "#" } },
          ]}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `messages` | `Announcement[]` | required | Required value. |
| `id` | `string` | optional | Remembers dismissal under this id. Change the id to show a new campaign to everyone again. |
| `open` | `boolean` | optional | Whether the bar is shown. Leave it out to let the component manage it. |
| `defaultOpen` | `boolean` | optional | Optional configuration value. |
| `onOpenChange` | `(open: boolean) => void` | optional | Optional configuration value. |
| `index` | `number` | optional | Index of the visible message. |
| `defaultIndex` | `number` | optional | Optional configuration value. |
| `onIndexChange` | `(index: number) => void` | optional | Optional configuration value. |
| `interval` | `number` | optional | Milliseconds each message stays before the next one. Defaults to 6000. |
| `autoPlay` | `boolean` | optional | Rotate automatically. Pauses on hover, focus, or a hidden tab, and is turned off when the visitor prefers reduced motion. Defaults to true. |
| `controls` | `boolean` | optional | Show previous, next, and pause controls when there are several messages. Defaults to false: only the close button shows. |
| `dismissible` | `boolean` | optional | Optional configuration value. |
| `tone` | `"neutral" \| "inverted"` | optional | Optional configuration value. |
| `onAction` | `(announcement: Announcement) => void` | optional | Optional configuration value. |
| `onCountdownEnd` | `(announcement: Announcement) => void` | optional | Optional configuration value. |
| `label` | `string` | optional | Accessible name of the region. |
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

- Import AnnouncementBar from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
