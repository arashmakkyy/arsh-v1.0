# Notification Center

> A notification bell and popover center with unread state, mark-as-read, dismiss, and cascading bulk actions.

- Type: Block
- Access: Pro
- Dependencies: `@radix-ui/react-popover`, `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `avatar`, `arsh-motion-tokens`

## When to use

- Use Notification Center when you need a notification bell and popover center with unread state, mark-as-read, dismiss, and cascading bulk actions.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Notification Center when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/notification-center
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { NotificationCenter, type NotificationItem } from "@/components/arsh/blocks/notification-center";

const notifications: NotificationItem[] = [
  { id: "n1", title: "Maya shared a workspace", description: "Northwind launch is ready for review.", time: "2m", tone: "info" },
  { id: "n2", title: "Deployment succeeded", description: "v2.4.0 is live in production.", time: "18m", tone: "success", read: true },
  { id: "n3", title: "Usage reached 80%", description: "Your team is close to the monthly request limit.", time: "1h", tone: "warning" },
  { id: "n4", title: "Weekly digest is ready", description: "Three projects changed while you were away.", time: "Yesterday", read: true },
];

export function Example() {
  return (
    <div className="flex h-full w-full items-start justify-center bg-background p-8">
      <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-panel border border-border bg-surface p-4">
        <div>
          <p className="text-sm font-medium text-foreground">Workspace activity</p>
          <p className="text-xs text-muted-foreground">Open the bell to review and dismiss notifications.</p>
        </div>
        <NotificationCenter notifications={notifications} />
      </div>
    </div>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `notifications` | `NotificationItem[]` | required | Required value. |
| `label` | `string` | optional | Optional configuration value. |
| `onReadChange` | `(notification: NotificationItem, read: boolean) => void` | optional | Optional configuration value. |
| `onDismiss` | `(notification: NotificationItem) => void` | optional | Optional configuration value. |
| `open` | `boolean` | optional | Optional configuration value. |
| `onOpenChange` | `(open: boolean) => void` | optional | Optional configuration value. |
| `avoidCollisions` | `boolean` | optional | Optional configuration value. |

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

- Import NotificationCenter from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
