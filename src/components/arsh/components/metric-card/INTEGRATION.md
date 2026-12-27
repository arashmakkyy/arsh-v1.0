# Metric Card

> A metric card with a label, rolling value, change indicator, and context line.

- Type: Component
- Access: Pro
- Dependencies: `motion`
- Registry dependencies: `animated-counter`, `arsh-motion-tokens`

## When to use

- Use Metric Card when you need a metric card with a label, rolling value, change indicator, and context line.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Metric Card when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/metric-card
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { MetricCard } from "@/components/arsh/components/metric-card";

export function Example() {
  return (
    <>
      <MetricCard label="Active users" value={12480} suffix=" users" context="vs. last month" change="+8.2%" />
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Required value. |
| `value` | `number` | required | Required value. |
| `suffix` | `string` | optional | Optional configuration value. |
| `context` | `string` | required | Required value. |
| `change` | `string` | optional | Optional configuration value. |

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

- Import MetricCard from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
