# Expandable Text

> Long text clamped to a few lines with a soft fade over the last one.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Expandable Text when you need long text clamped to a few lines with a soft fade over the last one.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Expandable Text when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/expandable-text
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { ExpandableText } from "@/components/arsh/components/expandable-text";

export function Example() {
  return (
    <>
      <div className="rounded-surface border border-border bg-surface p-5 text-sm leading-6 text-secondary shadow-resting">
        <ExpandableText lines={3}>
          Arsh UI is a source-owned component registry designed for AI-assisted product teams. Every item ships with Tailwind v4 utilities, shared OKLCH tokens, Motion presets, and logical properties so interfaces feel consistent across light, dark, and right-to-left layouts. Copy the files you need, own the source, and compose them freely.
        </ExpandableText>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | required | The text. Plain strings, paragraphs, and inline links all work; the whole text stays available to screen readers while clamped. |
| `lines` | `number` | optional | How many lines show while collapsed. |
| `expanded` | `boolean` | optional | Controlled open state. |
| `defaultExpanded` | `boolean` | optional | Optional configuration value. |
| `onExpandedChange` | `(expanded: boolean) => void` | optional | Optional configuration value. |
| `moreLabel` | `string` | optional | Toggle label while collapsed. |
| `lessLabel` | `string` | optional | Toggle label while open. |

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

- Import ExpandableText from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
