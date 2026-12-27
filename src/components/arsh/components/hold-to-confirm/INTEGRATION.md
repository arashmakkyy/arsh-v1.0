# Hold To Confirm

> A button that commits only after it is held, for destructive or hard to undo actions where a stray tap must not count.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Hold To Confirm when you need a button that commits only after it is held, for destructive or hard to undo actions where a stray tap must not count.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Hold To Confirm when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/hold-to-confirm
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { HoldToConfirm } from "@/components/arsh/components/hold-to-confirm";

export function Example() {
  return (
    <>
      <div className="flex justify-center">
        <HoldToConfirm label="Hold to delete project" confirmedLabel="Deleted" tone="danger" onConfirm={() => {}} />
      </div>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | The instruction and the action, for example “Hold to delete project”. |
| `confirmedLabel` | `string` | optional | Shown once the hold completes, for example “Deleted”. |
| `onConfirm` | `() => void` | required | Called once when the hold completes. |
| `duration` | `number` | optional | Hold length in milliseconds. |
| `icon` | `ReactNode` | optional | Optional configuration value. |
| `tone` | `"accent" \| "danger" \| "neutral"` | optional | `accent` (default) fills with the selected accent; `danger` is for an irreversible action; `neutral` fills with the foreground. |
| `confirmed` | `boolean` | optional | Controls the done state. Set it back to false to reset the button; leave it undefined to let the button keep its own state. |
| `onHoldChange` | `(holding: boolean) => void` | optional | Reports when a hold starts and ends, for surrounding hints such as “Keep holding”. |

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

- Import HoldToConfirm from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
