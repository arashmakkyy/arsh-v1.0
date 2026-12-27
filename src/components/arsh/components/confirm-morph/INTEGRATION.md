# Confirm Morph

> A button for destructive or important actions that asks in place. Pressing it morphs the same pill into an inline question with Cancel and Confirm, then into a spinner, then into a result with Undo.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Confirm Morph when you need a button for destructive or important actions that asks in place. Pressing it morphs the same pill into an inline question with Cancel and Confirm, then into a spinner, then into a result with Undo.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Confirm Morph when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/confirm-morph
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { Trash2 } from "lucide-react";
import { ConfirmMorph } from "@/components/arsh/components/confirm-morph";

export function Example() {
  return (
    <>
      <div className="flex justify-center">
        <ConfirmMorph
          label="Delete project"
          icon={<Trash2 className="size-4" aria-hidden="true" />}
          prompt="Delete this project and its 12 files?"
          tone="danger"
          onConfirm={async () => {
            await new Promise((resolve) => window.setTimeout(resolve, 900));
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
| `label` | `ReactNode` | required | The resting label, such as "Delete project". |
| `icon` | `ReactNode` | optional | A plain icon before the resting label. |
| `prompt` | `ReactNode` | optional | The question shown while confirming, such as "Delete 3 files?". Defaults to the label with a question mark. |
| `confirmLabel` | `string` | optional | Optional configuration value. |
| `cancelLabel` | `string` | optional | Optional configuration value. |
| `pendingLabel` | `string` | optional | Shown beside the spinner while `onConfirm` resolves. |
| `doneLabel` | `string` | optional | Optional configuration value. |
| `errorLabel` | `string` | optional | Optional configuration value. |
| `retryLabel` | `string` | optional | Optional configuration value. |
| `undoLabel` | `string` | optional | Optional configuration value. |
| `undoingLabel` | `string` | optional | Shown beside the spinner while `onUndo` resolves. |
| `tone` | `"danger" \| "neutral"` | optional | `danger` (default) gives the confirm button the danger colour, for actions that destroy something. `neutral` gives it the accent, for important actions that can be reversed. The resting button is neutral either way. |
| `confirmMode` | `ConfirmMorphMode` | optional | `press` confirms on a press. `hold` asks for a press held for `holdDuration`. `countdown` confirms, then counts down `countdown` seconds that Cancel or Escape can still stop. |
| `holdDuration` | `number` | optional | Milliseconds the confirm button must be held in `hold` mode. |
| `countdown` | `number` | optional | Seconds counted down before the action runs in `countdown` mode. |
| `countdownLabel` | `string` | optional | Text before the seconds in `countdown` mode, such as "Deleting in". Defaults to the pending label followed by "in". |
| `onConfirm` | `() => void \| Promise<unknown>` | optional | Runs on confirm. Return a promise to show the pending face; a rejection shows the error face with Retry. |
| `onUndo` | `() => void \| Promise<unknown>` | optional | Offering it adds Undo to the result. Return a promise to show a pending face while it runs. |
| `onCancel` | `() => void` | optional | Optional configuration value. |
| `state` | `ConfirmMorphState` | optional | Controlled state. Pair it with `onStateChange`. |
| `defaultState` | `ConfirmMorphState` | optional | Starting state when uncontrolled. |
| `onStateChange` | `(state: ConfirmMorphState) => void` | optional | Optional configuration value. |
| `confirmTimeout` | `number` | optional | Milliseconds before an unanswered question returns to rest. Resting the pointer on the control pauses it. 0 turns it off. |
| `resultTimeout` | `number` | optional | Milliseconds a result stays before returning to rest. Resting the pointer on the control pauses it. 0 turns it off. |
| `cancelOnOutsidePress` | `boolean` | optional | A press outside the control cancels an open question. Defaults to true. |
| `disabled` | `boolean` | optional | Optional configuration value. |
| `className` | `string` | optional | Optional configuration value. |
| `ref` | `Ref<HTMLDivElement>` | optional | Receives the root element, which also takes focus while the action is pending. |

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

- Import ConfirmMorph from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
