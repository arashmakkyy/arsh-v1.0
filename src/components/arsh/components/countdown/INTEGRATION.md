# Countdown

> A live countdown to a target time with rolling unit digits and an optional label.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Countdown when you need a live countdown to a target time with rolling unit digits and an optional label.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Countdown when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/countdown
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Countdown } from "@/components/arsh/components/countdown";

export function Example() {
  return (
    <>
      <div className="flex justify-center rounded-surface border border-border bg-surface p-6 shadow-resting">
        <Countdown target={Date.now() + 1000 * 60 * 60 * 26 + 1000 * 60 * 14} label="Launch in" />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `target` | `Date \| number \| string` | required | The moment to count down to. A number is epoch milliseconds, a Date is used as is, and an ISO string with `Z` or an offset such as `2026-10-06T10:00:00-07:00` is exact. A string without an offset is wall time in `timeZone`, or UTC when no zone is given, so the result never depends on the visitor's own time zone. |
| `timeZone` | `string` | optional | IANA zone for a target string without an offset, such as "America/Los_Angeles". Daylight saving is resolved for the target date. |
| `units` | `CountdownUnit[]` | optional | Units to show, largest first. The largest unit absorbs the rest, so hours can pass 24 when days are left out. |
| `variant` | `"large" \| "compact"` | optional | Large digits with unit labels, or one compact line for banners and table cells. |
| `completeLabel` | `ReactNode` | optional | Shown once the target passes. The digits morph into it. |
| `onComplete` | `() => void` | optional | Fires once, the moment the countdown reaches zero while mounted. It fires on time even when the tab is hidden. |
| `label` | `string` | optional | Accessible name, such as "Keynote starts in". |
| `clock` | `() => number` | optional | Clock source in epoch milliseconds. Pass a server-synced clock when the visitor's device time cannot be trusted. |
| `ref` | `Ref<HTMLDivElement>` | optional | Optional configuration value. |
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

- Import Countdown from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
