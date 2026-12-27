# Text Reveal

> Reveals a short headline or sentence once, as it mounts: each word rises out of its own clip while it sharpens from a soft blur.

- Type: Component
- Access: Pro
- Dependencies: `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Text Reveal when you need reveals a short headline or sentence once, as it mounts: each word rises out of its own clip while it sharpens from a soft blur.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Text Reveal when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/text-reveal
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { TextReveal } from "@/components/arsh/components/text-reveal";

export function Example() {
  return (
    <>
      <div className="flex justify-center rounded-surface border border-border bg-surface p-8 shadow-resting">
        <TextReveal as="h2" text="Interfaces that feel considered." className="max-w-lg text-center font-display text-3xl font-medium text-foreground" />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | required | Required value. |
| `as` | `"h1" \| "h2" \| "h3" \| "p"` | optional | Optional configuration value. |
| `className` | `string` | optional | Optional configuration value. |
| `id` | `string` | optional | Optional configuration value. |
| `delay` | `number` | optional | Optional configuration value. |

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

- Import TextReveal from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
