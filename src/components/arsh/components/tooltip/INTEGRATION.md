# Tooltip

> A tooltip bubble with delayed open, spring sizing, and crossfading text updates.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-tooltip`, `motion`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Tooltip when you need a tooltip bubble with delayed open, spring sizing, and crossfading text updates.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Tooltip when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/tooltip
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Tooltip } from "@/components/arsh/components/tooltip";

export function Example() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-4 rounded-surface border border-border bg-surface p-8 shadow-resting">
        <Tooltip content="Copy to clipboard">
          <button type="button" className="rounded-control border border-border bg-surface-raised px-3 py-1.5 text-sm font-medium text-foreground shadow-resting">
            Copy link
          </button>
        </Tooltip>
        <Tooltip content="Opens in a new tab" side="bottom">
          <button type="button" className="rounded-control border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground">
            Preview
          </button>
        </Tooltip>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `content` | `ReactNode` | required | Required value. |
| `children` | `ReactElement` | required | Required value. |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | optional | Optional configuration value. |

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

- Import Tooltip from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
