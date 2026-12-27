# Sparkline

> A compact sparkline chart with optional area fill, interactive readout, value, and trend change.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Sparkline when you need a compact sparkline chart with optional area fill, interactive readout, value, and trend change.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Sparkline when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/sparkline
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Sparkline } from "@/components/arsh/components/sparkline";

export function Example() {
  const data = [12, 18, 15, 22, 21, 28, 26, 34, 31, 38, 42, 40, 47, 52];

  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
        <Sparkline data={data} label="Weekly signups" value="4,820" change="+8.2%" tone="success" width={320} height={88} area interactive />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `number[]` | required | Required value. |
| `label` | `string` | required | Required value. |
| `value` | `string` | optional | Optional configuration value. |
| `change` | `string` | optional | Optional configuration value. |
| `tone` | `"accent" \| "success" \| "warning" \| "danger"` | optional | Optional configuration value. |
| `width` | `number` | optional | Optional configuration value. |
| `height` | `number` | optional | Optional configuration value. |
| `labels` | `string[]` | optional | One label per point, such as a date. It replaces the change while that point is scrubbed. |
| `formatValue` | `(value: number, index: number) => string` | optional | Formats a scrubbed point for the headline. Defaults to a grouped number. |
| `area` | `boolean` | optional | A quiet neutral fill under the line. |
| `interactive` | `boolean` | optional | Pointer and keyboard scrubbing through the points. |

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

- Import Sparkline from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
