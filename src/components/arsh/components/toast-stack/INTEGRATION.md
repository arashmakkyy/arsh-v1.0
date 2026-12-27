# Toast Stack

> The viewport for a toast stack. Render it once inside a `ToastStackProvider` and call `useToastStack()` anywhere below.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Toast Stack when you need the viewport for a toast stack. Render it once inside a `ToastStackProvider` and call `useToastStack()` anywhere below.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Toast Stack when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/toast-stack
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { ToastStackProvider, ToastStack, useToastStack } from "@/components/arsh/components/toast-stack";

function ToastTriggers() {
  const { toast } = useToastStack();
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <button
        type="button"
        onClick={() => toast({ type: "success", title: "Changes saved", description: "Your workspace settings are up to date." })}
        className="rounded-control border border-border bg-surface-raised px-3 py-1.5 text-sm font-medium text-foreground shadow-resting"
      >
        Success toast
      </button>
      <button
        type="button"
        onClick={() => toast({ type: "info", title: "New comment", description: "Emma replied to your thread." })}
        className="rounded-control border border-border bg-surface-raised px-3 py-1.5 text-sm font-medium text-foreground shadow-resting"
      >
        Info toast
      </button>
      <button
        type="button"
        onClick={() => toast({ type: "error", title: "Upload failed", description: "The file exceeded the 10 MB limit." })}
        className="rounded-control border border-border bg-surface-raised px-3 py-1.5 text-sm font-medium text-foreground shadow-resting"
      >
        Error toast
      </button>
    </div>
  );
}

export function Example() {
  return (
    <>
      <ToastStackProvider>
        <div className="relative h-[360px] overflow-hidden rounded-surface border border-border bg-surface">
          <div className="grid h-full place-items-center p-6">
            <ToastTriggers />
          </div>
          <ToastStack contained />
        </div>
      </ToastStackProvider>
    </>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | required | Required value. |
| `duration` | `number` | optional | Base lifetime in milliseconds. Warnings and errors stay 1.6 times longer. |
| `limit` | `number` | optional | Oldest toasts beyond this count are dropped from the queue. |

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

- Import ToastStackProvider from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
