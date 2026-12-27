# Swipe Actions

> A list whose rows reveal actions on a horizontal swipe, the way a mail inbox does. Use it for short lists where people triage items quickly.

- Type: Component
- Access: Pro
- Dependencies: `@radix-ui/react-dropdown-menu`, `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Swipe Actions when you need a list whose rows reveal actions on a horizontal swipe, the way a mail inbox does. Use it for short lists where people triage items quickly.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Swipe Actions when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/swipe-actions
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Archive, Star, Trash2 } from "lucide-react";
import { SwipeActions, SwipeActionsRow } from "@/components/arsh/components/swipe-actions";

export function Example() {
  return (
    <>
      <div className="overflow-hidden rounded-surface border border-border shadow-resting">
        <SwipeActions label="Inbox messages">
          {[
            { id: "1", from: "Emma Collins", subject: "Checkout flow review", time: "9:42" },
            { id: "2", from: "Marcus Johnson", subject: "Release notes draft", time: "8:15" },
            { id: "3", from: "Jasmine Brooks", subject: "Design tokens audit", time: "Yesterday" },
          ].map((message) => (
            <SwipeActionsRow
              key={message.id}
              label={message.subject}
              leading={[{ label: "Archive", icon: <Archive className="size-4" aria-hidden="true" />, tone: "neutral", onSelect: () => {} }]}
              trailing={[
                { label: "Star", icon: <Star className="size-4" aria-hidden="true" />, tone: "accent", keepRow: true, onSelect: () => {} },
                { label: "Delete", icon: <Trash2 className="size-4" aria-hidden="true" />, tone: "danger", onSelect: () => {} },
              ]}
            >
              <div className="flex items-center justify-between gap-4 bg-surface px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{message.from}</p>
                  <p className="truncate text-sm text-secondary">{message.subject}</p>
                </div>
                <span className="flex-none text-xs text-muted">{message.time}</span>
              </div>
            </SwipeActionsRow>
          ))}
        </SwipeActions>
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Required value. |
| `children` | `ReactNode` | required | Required value. |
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

- Import SwipeActions from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
