# Changelog Feed

> A release-notes feed grouped by month with expandable entries, version and change-type badges, and optional photo or code media.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `copy-button`, `arsh-motion-tokens`

## When to use

- Use Changelog Feed when you need a release-notes feed grouped by month with expandable entries, version and change-type badges, and optional photo or code media.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Changelog Feed when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/changelog-feed
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import {
  ChangelogFeed,
  type ChangelogEntry,
  type ChangelogMonth,
} from "@/components/arsh/blocks/changelog-feed";

const months: ChangelogMonth[] = [
  { key: "2026-09", label: "September 2026", short: "Sep" },
  { key: "2026-08", label: "August 2026", short: "Aug" },
];

const entries: ChangelogEntry[] = [
  {
    id: "masonry",
    month: "2026-09",
    date: "Sep 18",
    iso: "2026-09-18",
    version: "4.12.0",
    kind: "new",
    title: "Masonry gallery layout",
    summary: "Mix portrait and landscape work without cropping a single frame.",
    details: [
      "Choose two to five columns for each breakpoint.",
      "Drag an image and the columns rebalance.",
    ],
  },
];

export function Example() {
  return (
    <ChangelogFeed
      title="Product changelog"
      subtitle="New features, improvements and fixes, shipped every week."
      entries={entries}
      months={months}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `entries` | `ChangelogEntry[]` | optional | Release notes, newest first. Each entry belongs to one of `months` by key. |
| `months` | `ChangelogMonth[]` | optional | Months shown in the month bar, newest first. |
| `title` | `string` | optional | Optional configuration value. |
| `subtitle` | `string` | optional | One line under the title, such as the latest release. |
| `endNote` | `string` | optional | Closing line at the end of the list. |
| `defaultOpen` | `string[]` | optional | Entry ids open on first render. Defaults to the newest entry. |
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

- Import ChangelogFeed from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
