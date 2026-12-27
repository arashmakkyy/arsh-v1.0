# Chat Thread

> A chat thread with grouped messages, avatars, read receipts, typing indicator, reactions, attachments, and a composer.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Chat Thread when you need a chat thread with grouped messages, avatars, read receipts, typing indicator, reactions, attachments, and a composer.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Chat Thread when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/chat-thread
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import {
  ChatThread,
  type ChatMessage,
  type ChatParticipant,
} from "@/components/arsh/components/chat-thread";

const participants: ChatParticipant[] = [
  { id: "me", name: "Marcus Johnson", avatar: "/avatars/marcus.jpg" },
  { id: "emma", name: "Emma Collins", avatar: "/avatars/emma.jpg" },
];

const messages: ChatMessage[] = [
  {
    id: "m1",
    authorId: "emma",
    text: "The new checkout flow is ready for review.",
    createdAt: new Date(),
    status: "read",
  },
  {
    id: "m2",
    authorId: "me",
    text: "Great — I will take a look this afternoon.",
    createdAt: new Date(),
    status: "read",
  },
];

export function Example() {
  return (
    <div className="h-[460px] overflow-hidden rounded-surface border border-border bg-surface">
      <ChatThread participants={participants} currentUserId="me" defaultMessages={messages} />
    </div>
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `participants` | `ChatParticipant[]` | required | Required value. |
| `currentUserId` | `string` | required | Required value. |
| `messages` | `ChatMessage[]` | optional | Controlled messages, oldest first. Leave it out to let the thread keep its own list. |
| `defaultMessages` | `ChatMessage[]` | optional | Optional configuration value. |
| `typing` | `string[]` | optional | Participant ids currently typing. |
| `readBy` | `Record<string, string>` | optional | The last message each participant has read, by participant id. Their avatar sits under that message and glides as it moves. |
| `onSend` | `(draft: ChatDraft) => void \| Promise<void>` | optional | Called with the composer's text and files. Uncontrolled threads also append the message themselves. |
| `onReact` | `(messageId: string, emoji: string) => void` | optional | Optional configuration value. |
| `onRetry` | `(messageId: string) => void` | optional | Optional configuration value. |
| `reactions` | `string[]` | optional | Emoji offered by the reaction picker. |
| `placeholder` | `string` | optional | Optional configuration value. |
| `composer` | `boolean` | optional | Show the composer. Defaults to true. |
| `allowAttachments` | `boolean` | optional | Optional configuration value. |
| `accept` | `string` | optional | File types the attach button offers, as for `<input accept>`. |
| `groupWindow` | `number` | optional | Messages from one person closer together than this, in ms, share a group. Defaults to five minutes. |
| `locale` | `string` | optional | Optional configuration value. |
| `label` | `string` | optional | Accessible name of the message log. |
| `labels` | `ChatThreadLabels` | optional | Words for localization. Leave out any key to keep its English default. |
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

- Import ChatThread from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
