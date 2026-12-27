# Status Badge

> A compact semantic status pill with optional indicator dot or icon, full RTL support, and reduced-motion layout transitions.

- Type: Component (feedback)
- Access: Pro
- Dependencies: `motion`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Displaying short record statuses (`Active`, `Pending`, `At risk`, `Paid`) in tables, headers, or detail cards.
- Pairing a semantic color token with a text label so status never relies on color alone.

## When not to use

- Interactive filter chips or removable tags; use a dedicated tag/chip control instead.
- Long multi-word sentences or toast notifications.

## Installation

```bash
npx shadcn@latest add @arsh/status-badge
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { StatusBadge } from "@/components/arsh/components/status-badge";

export function DealStatus() {
  return <StatusBadge label="Active" tone="success" />;
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible status label text. |
| `tone` | `"neutral" \| "success" \| "warning" \| "danger" \| "info" \| "accent"` | `"neutral"` | Semantic color token mapping. |
| `dot` | `boolean` | `true` | Renders a leading 6px indicator dot when `icon` is omitted. |
| `icon` | `ReactNode` | `undefined` | Optional leading icon (replaces the dot). |
| `className` | `string` | `""` | Additional Tailwind classes merged onto the pill. |

## Keyboard interactions

Non-interactive inline status indicator; does not capture focus.

## Accessibility

- Always pairs semantic color tokens with an explicit text `label`.
- Decorative dot and icon slots carry `aria-hidden="true"`.

## Motion

- Uses `motionTokens.spring.snappy` for subtle width transitions when `label` changes.
- Respects `useReducedMotion()` via `pickTransition()`.

## Responsive & RTL

- Uses logical flex gaps and inline padding; mirrors automatically under `dir="rtl"`.

## Notes for AI agents

- Pass semantic `tone` values (`success`, `warning`, `danger`, `info`, `accent`, `neutral`) rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme `tone="accent"` automatically.
