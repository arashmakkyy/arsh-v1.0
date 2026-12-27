# Badge

> A compact badge label with semantic tones, an optional dot or icon, and animated text swaps.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Badge when you need a compact badge label with semantic tones, an optional dot or icon, and animated text swaps.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Badge when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/badge
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Sparkles } from "lucide-react";
import { Badge } from "@/components/arsh/components/badge";

export function Example() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-3 rounded-surface border border-border bg-surface p-6 shadow-resting">
        <Badge>Neutral</Badge>
        <Badge tone="success" dot>Active</Badge>
        <Badge tone="info">In review</Badge>
        <Badge tone="warning" outline>Pending</Badge>
        <Badge tone="danger" pill>Blocked</Badge>
        <Badge color="violet" icon={<Sparkles className="size-3" aria-hidden="true" />}>New</Badge>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tone` | `BadgeTone` | optional | Optional configuration value. |
| `size` | `BadgeSize` | optional | Optional configuration value. |
| `icon` | `ReactNode` | optional | Optional configuration value. |
| `dot` | `boolean` | optional | A small status dot in the tone colour. Ignored when an icon is set. |
| `color` | `BadgeColor` | optional | Categorical colour from the shared tone family, for labels such as method tags. Overrides tone. |
| `outline` | `boolean` | optional | Draws a hairline border in the tone colour. |
| `pill` | `boolean` | optional | Fully rounded ends instead of the default soft corners. |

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

- Import Badge from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
