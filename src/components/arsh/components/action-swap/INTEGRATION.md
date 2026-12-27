# Action Swap

> A button that cycles through configured states in place, with pending labels and temporary success holds.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Action Swap when you need a button that cycles through configured states in place, with pending labels and temporary success holds.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Action Swap when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/action-swap
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { ActionSwap } from "@/components/arsh/components/action-swap";

export function Example() {
  return (
    <>
      <div className="flex justify-center">
        <ActionSwap
          defaultValue="draft"
          states={[
            { id: "draft", label: "Draft" },
            { id: "review", label: "In review", tone: "warning", pendingLabel: "Sending" },
            { id: "published", label: "Published", tone: "success", holdFor: 1800 },
          ]}
          onAction={async () => {
            await new Promise((resolve) => window.setTimeout(resolve, 550));
          }}
        />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `states` | `ActionSwapState[]` | required | Required value. |
| `value` | `string` | optional | Optional configuration value. |
| `defaultValue` | `string` | optional | Optional configuration value. |
| `onValueChange` | `(value: string, state: ActionSwapState) => void` | optional | Optional configuration value. |
| `onAction` | `(next: ActionSwapState, current: ActionSwapState) => void \| PromiseLike<unknown>` | optional | Runs on press before the control moves on. Return a promise to show the working phase; a rejection shows `failureLabel`, then returns to the current state. |
| `failureLabel` | `string` | optional | Optional configuration value. |
| `size` | `"sm" \| "md" \| "lg"` | optional | Optional configuration value. |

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

- Import ActionSwap from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
