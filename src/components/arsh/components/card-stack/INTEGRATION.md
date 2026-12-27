# Card Stack

> A deck of cards reviewed one at a time: drag or flick the top card left or right, or use the buttons and arrow keys.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Card Stack when you need a deck of cards reviewed one at a time: drag or flick the top card left or right, or use the buttons and arrow keys.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Card Stack when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/card-stack
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { CardStack } from "@/components/arsh/components/card-stack";

export function Example() {
  return (
    <>
      <div className="flex justify-center">
        <CardStack
          items={[
            { id: "lisbon", title: "Lisbon", blurb: "Terracotta rooftops and a yellow tram climbing the hill." },
            { id: "porto", title: "Porto", blurb: "Azulejo tiles and a slow river at dusk." },
            { id: "madeira", title: "Madeira", blurb: "Mountain ridges rising above the clouds." },
          ]}
          getKey={(item) => item.id}
          getLabel={(item) => item.title}
          renderCard={(item) => (
            <div className="flex h-full flex-col justify-between rounded-surface border border-border bg-surface p-6 shadow-floating">
              <span className="text-xs uppercase tracking-wide text-muted">Shortlist</span>
              <div>
                <h3 className="font-display text-2xl font-medium text-foreground">{item.title}</h3>
                <p className="mt-1 text-sm text-secondary">{item.blurb}</p>
              </div>
            </div>
          )}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `T[]` | required | Required value. |
| `getKey` | `(item: T) => string` | required | Required value. |
| `getLabel` | `(item: T) => string` | required | A short name for the card, used in its accessible label and announcements, such as "Lisbon". |
| `renderCard` | `(item: T) => ReactNode` | required | Required value. |
| `onDecide` | `(item: T, decision: CardDecision) => void` | optional | Optional configuration value. |
| `onUndo` | `(item: T, decision: CardDecision) => void` | optional | Optional configuration value. |
| `onReset` | `() => void` | optional | Optional configuration value. |
| `labels` | `{ left: string; right: string }` | optional | Action names for each side, used on the buttons and the stamps that appear while dragging. |
| `outcomes` | `{ left: string; right: string }` | optional | Past tense of each action for announcements, such as "skipped" and "shortlisted". |
| `label` | `string` | optional | Accessible name for the stack. |
| `renderEmpty` | `(reset: () => void) => ReactNode` | optional | Shown once every card has been decided. Receives a function that brings all cards back. |
| `className` | `string` | optional | Optional configuration value. |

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

- Import CardStack from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
