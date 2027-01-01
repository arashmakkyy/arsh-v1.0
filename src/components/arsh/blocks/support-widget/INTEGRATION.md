# Support Widget

An in-app help launcher that grows into live article search, reading, and a chat with your team.

## When to use

- An in-app help launcher with article search, an article reader, and chat.
- SaaS products that want one help entry point mounted near the app root.

## When not to use

- Use a full-page support conversation for a dedicated support inbox.
- Use an AI composer for an AI prompt input without help articles.
- Use a popover for a small anchored tip.

## Installation

```bash
npx shadcn@latest add @arsh/support-widget
```

Installs the item files plus the `arsh-motion-tokens` registry dependency. The shared Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { SupportWidget } from "@/components/arsh/blocks/support-widget";

export function AppShell() {
  return (
    <SupportWidget
      onSend={(message) => sendToInbox(message)}
      onOpenChange={(open) => track(open ? "help_opened" : "help_closed")}
    />
  );
}
```

## API reference

### SupportWidget

A help launcher that grows into article search, an article reader and a chat thread. Articles, team and suggested replies are sample data in `data.ts`; agent replies are simulated.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onSend` | `(message: string) => void` | – | Called with each message the person sends, so you can forward it to your inbox or chat provider. |
| `onOpenChange` | `(open: boolean) => void` | – | Called when the launcher opens or closes the panel. |
| `labels` | `Partial<SupportWidgetLabels>` | English defaults | Override any UI string for localization. |
| `className` | `string` | – | Extra classes on the root section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Escape | Closes the panel and returns focus to the launcher. |
| Arrow down | From the search field, moves focus into the article list. |
| Arrow up / Arrow down | Moves between articles; up from the first article returns to search. |
| Enter | In search, opens the top result. |

## Accessibility

- The open panel is a `role="dialog"` whose label switches between Help and the conversation.
- The chat thread is a `role="log"` with a screen-reader-only typing indicator, and a polite live region announces view changes and unread replies.
- The launcher uses `aria-haspopup="dialog"` and includes the unread reply count in its label.

## Motion

- The launcher springs open into the panel, and views slide in the direction of travel.
- Unread badges and suggestion chips pop in on a snappy spring; the chat sheet grows from the dock row.
- Reduced motion replaces scale and slide with plain fades.

## Responsive & RTL

- The dock is positioned absolute inside the block's 680px demo stage; move it to `position: fixed` when you mount it in a real app.
- Below a 519px container the stage is 640px tall, the dock sits closer to the corner, article summaries hide, and the sample app nav hides.
- On coarse pointers opening chat focuses the panel instead of the text field, so the keyboard does not pop up on its own.
- All layout uses logical properties; the dock anchors to the inline-end corner and mirrors in RTL, with Latin sample text bidi-isolated.

## Notes for AI agents

- Use as the in-app help entry point of a SaaS product, mounted once near the app root.
- Replace `ARTICLES`, `TEAM`, `SUGGESTIONS` and `replyTo` in `data.ts` with your help center and real replies.
- Wire `onSend` to your inbox or chat provider; the sample app page behind the launcher is decoration to remove.
- Keep keyboard access, reduced-motion support, and both light and dark themes intact when adapting it.
