# Text Morph

> A text transition that morphs one short label into the next in place.

- Type: Component
- Access: Pro
- Dependencies: `motion`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Text Morph when you need a text transition that morphs one short label into the next in place.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Text Morph when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/text-morph
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { TextMorph } from "@/components/arsh/components/text-morph";

export function Example() {
  return (
    <>
      <div className="flex justify-center rounded-surface border border-border bg-surface p-8 shadow-resting">
        <TextMorph as="h2" className="font-display text-2xl font-medium text-foreground">Calm, composable motion.</TextMorph>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `string` | required | Required value. |
| `as` | `"span" \| "div" \| "p" \| "strong" \| "h1" \| "h2" \| "h3"` | optional | Optional configuration value. |
| `className` | `string` | optional | Optional configuration value. |
| `id` | `string` | optional | Optional configuration value. |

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

- Import TextMorph from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
