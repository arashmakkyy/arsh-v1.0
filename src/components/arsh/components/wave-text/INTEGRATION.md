# Wave Text

> Text whose letters ride a travelling wave. Hovering sends a ripple out from the letter under the pointer and a sweep can run when the text scrolls into view.

- Type: Component
- Access: Pro
- Dependencies: `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Wave Text when you need text whose letters ride a travelling wave. Hovering sends a ripple out from the letter under the pointer and a sweep can run when the text scrolls into view.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Wave Text when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/wave-text
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { WaveText } from "@/components/arsh/components/wave-text";

export function Example() {
  return (
    <>
      <div className="flex justify-center rounded-surface border border-border bg-surface p-8 shadow-resting">
        <WaveText as="h2" text="Calm motion, everywhere." variant="wave" className="font-display text-3xl font-medium text-foreground" />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | required | Required value. |
| `as` | `"h1" \| "h2" \| "h3" \| "h4" \| "p" \| "span" \| "div"` | optional | Element to render. Defaults to "span". |
| `variant` | `WaveTextVariant` | optional | "wave" rises and settles, "bounce" hops and lands with a squash, "scatter" knocks letters loose and pulls them home. |
| `trigger` | `"hover" \| "in-view" \| "both" \| "manual"` | optional | What starts the motion. "both" (default) sweeps once in view and ripples on hover. "manual" only runs play(). |
| `amplitude` | `number` | optional | Peak lift as a fraction of the font size. Defaults to 0.4. |
| `stagger` | `number` | optional | Seconds between neighbouring letters. Defaults to 0.032. |
| `color` | `string` | optional | Color a letter takes at the top of its travel, fading back as it settles. Defaults to the accent; pass "currentColor" to keep one color. |
| `ref` | `Ref<WaveTextHandle>` | optional | Optional configuration value. |
| `className` | `string` | optional | Optional configuration value. |
| `style` | `CSSProperties` | optional | Optional configuration value. |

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

- Import WaveText from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
