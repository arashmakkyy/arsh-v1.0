# Inbox triage

A support inbox where a team assigns, snoozes, resolves and replies to customer conversations, with queues, labels and team load in the sidebar and the customer's billing, tags and linked issue beside the thread. Bulk select rows, triage from the keyboard with J, K, E and H, and undo any move.

## When to use

- A support desk or shared inbox where a team assigns, snoozes, resolves and replies to customer conversations.
- Product screens that need a list, the open conversation and customer context side by side, with keyboard triage.

## When not to use

- Use support-conversation for a single chat thread without a queue.
- Use notification-center for system notifications.
- Use swipe-actions for touch-first lists with gesture actions.

## Installation

```bash
npx shadcn@latest add @arsh/inbox-triage
```

## Usage

```tsx
import { InboxTriage } from "@/components/arsh/screens/inbox-triage";

export function SupportInbox() {
  return (
    <div style={{ height: "100dvh" }}>
      <InboxTriage workspace="Fieldnote" onConversationsChange={(list) => syncConversations(list)} />
    </div>
  );
}
```

## API reference

### InboxTriage

Queues (Inbox, Assigned to me, Unassigned, Snoozed, Resolved) lead the sidebar, followed by Labels and a Team section with each teammate's open load against capacity (click one to see their queue) and an availability switch at the foot; the page splits into a conversation list and the open conversation, and the customer panel shows the customer, Stripe billing with a refund action, priority, tags, a linked GitHub issue and past conversations. Assign, snooze, resolve, reopen, tag, set priority, reply or add internal notes, select rows for bulk actions, and undo any move from the toast. Every prop is optional; without props it runs on Fieldnote support sample data.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultConversations` | `TriageConversation[]` | – | Starting conversations, each with a customer id, subject, channel (email, chat, x, github), status (open, snoozed, resolved), priority, tags, assignee, reply target in minutes and messages. Defaults to the Fieldnote sample. |
| `customers` | `TriageCustomer[]` | – | Customers referenced by conversations: name, email, company, plan, local time, MRR, invoices and older conversations. An optional duplicateCharge shows a refund action in the panel. |
| `agents` | `TriageAgent[]` | – | Teammates in the assign menu and the sidebar team list. The first one is the current agent unless currentAgent is set. An optional away string, such as "Back at 2 PM", replaces their load bar. |
| `tags` | `TriageTag[]` | – | Tags with a tone, drawn as badges with a meaningful icon (bug, billing, feature, onboarding, account) in the panel and the conversation header. |
| `currentAgent` | `string` | – | Agent id of the person using the inbox, for Assigned to me, A and replies. |
| `workspace` | `string` | `"Fieldnote"` | Workspace name in the sidebar switcher. |
| `onConversationsChange` | `(conversations: TriageConversation[]) => void` | – | Called with the full list after every triage action, reply, note, read, or undo. |
| `className` | `string` | – | Class on the root, which fills its parent's height. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| J / K | Next or previous conversation. |
| E | Resolves the conversation, or reopens it in Snoozed and Resolved. Acts on the selection when rows are checked. |
| H | Snoozes until tomorrow at 9:00 AM. |
| A | Assigns to you. |
| X | Checks the open conversation for bulk actions. |
| R / N | Focuses the composer in reply or internal note mode. |
| Cmd/Ctrl + Enter | Sends the reply or adds the note. |
| / | Focuses the conversation search. |
| ? | Opens the keyboard shortcuts dialog. |
| Escape | Clears checked rows, or goes back to the list on phones. |

## Accessibility

- The list is a set of buttons; the open conversation has aria-current, and unread rows say so in their name.
- Row checkboxes support bulk actions; the bulk bar has a select all checkbox with a mixed state.
- Assign, snooze, sort, saved reply and tag menus are Radix dropdown menus with arrow keys, Home, End and Escape, and return focus to their trigger.
- Every move is announced in a polite role="status" toast that offers Undo. Filters, reply mode and priority are segmented controls; availability is a switch.
- The shortcuts dialog is modal, closes on Escape or the scrim, and returns focus.

## Motion

- The selected row fills in place instantly, never travelling between rows.
- Menus grow from their trigger, new messages appear in place, the toast slides up on the snappy spring, and team load bars ease to their new share when conversations move.
- Buttons press to 0.97 and hover fills are instant. Reduced motion removes travel and keeps every final state.

## Responsive & RTL

- From 1080px the customer panel docks beside the page; below that it opens as a sheet from the header, and below 900px the sidebar becomes a sheet.
- At 680px and below the list and the conversation become one pane at a time with a back button; at 440px and below rows drop the company.
- The list and the conversation scroll inside with hidden scrollbars; the page never scrolls.
- Fully logical layout: `dir="rtl"` mirrors the sidebar, list, thread and panel, with Latin names, emails and counts bidi-isolated.

## Notes for AI agents

- Use as a full support or email triage screen; give the parent a definite height.
- Replace the sample data with your helpdesk records and persist changes from onConversationsChange; refunds, replies and issue creation are local simulations.
- Channels X and GitHub use real brand marks and billing uses the Stripe mark; swap them for the channels you support.
