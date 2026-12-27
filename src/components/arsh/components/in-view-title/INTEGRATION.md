# In View Title

> A section title that reveals itself once it scrolls into view.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use In View Title when you need a section title that reveals itself once it scrolls into view.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid In View Title when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/in-view-title
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { InViewTitle } from "@/components/arsh/components/in-view-title";

export function Example() {
  return (
    <>
      <div className="flex justify-center rounded-surface border border-border bg-surface p-8 shadow-resting">
        <InViewTitle text="Built for every surface" variant="word" as="h2" />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | required | Required value. |
| `variant` | `InViewTitleVariant` | optional | Optional configuration value. |
| `as` | `"h1" \| "h2" \| "h3"` | optional | Optional configuration value. |
| `lines` | `string[]` | optional | Optional configuration value. |
| `className` | `string` | optional | Optional configuration value. |
| `id` | `string` | optional | Optional configuration value. |
| `once` | `boolean` | optional | Optional configuration value. |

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

- Import InViewTitle from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
