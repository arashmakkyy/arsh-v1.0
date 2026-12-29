# Ticket Router

A support ticket router card. Messages from Gmail, Intercom, Slack and Zendesk arrive one at a time, an AI classifier labels intent, sentiment and confidence, and the ticket lands in a team lane with a round-robin assignee. Low-confidence tickets go to the review lane, where a click confirms the suggested lane. With no props it plays a simulated inbox.

## When to use

- Showing how an AI classifier triages inbound support messages into team queues.
- A live triage widget in a helpdesk or ops dashboard, with a human review lane for low confidence.
- Landing page or onboarding demos of AI routing for support products.

## When not to use

- A full ticket inbox with search and bulk actions; use a table or list layout.
- A single tool step in a chat transcript; use tool-call.
- Generic multi-step agent progress; use agent-status or agent-plan.

## Installation

```bash
npx shadcn@latest add @arsh-pro/ticket-router
```

Installs the component files plus its registry dependencies (`arsh-brand-icons`, `arsh-motion-tokens`). The shared Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { TicketRouter } from "@/components/arsh/ticket-router";

export function SupportInbox({ tickets }) {
  return (
    <TicketRouter
      tickets={tickets}
      reviewThreshold={0.75}
      classify={async (ticket, { signal }) => {
        const res = await fetch("/api/classify", { method: "POST", body: JSON.stringify(ticket), signal });
        return res.json(); // { intent, sentiment, confidence }
      }}
      onRoute={(ticket) => assignInHelpdesk(ticket.ticket.id, ticket.lane, ticket.assignee)}
    />
  );
}
```

## API reference

### TicketRouter

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tickets` | `TicketMessage[]` | `ticketRouterSamples` | Incoming messages, processed in order. Each has id, channel (email, intercom, slack, zendesk), customer, company, subject, preview and an optional receivedAt label. |
| `lanes` | `TicketLane[]` | `Billing, Engineering, Success, Needs review` | Team lanes in order: id, label, assignees for round robin, count for tickets routed earlier, and review: true on the lane that collects low-confidence tickets. |
| `initialRouted` | `RoutedTicket[]` | samples when tickets is unset | Tickets already in the lanes on first render, newest first. |
| `classify` | `(ticket, { signal }) => Promise<TicketClassification>` | – | Your classifier. Resolve { intent, sentiment, confidence }; throw to show the error state with Retry and Send to review. The signal aborts on pause, off screen and unmount. Without it a simulated classifier reads each ticket's sample. |
| `route` | `(ticket, classification) => string` | billing/refund to billing, bug to engineering, feature to success | Picks the lane id for a confident classification. |
| `reviewThreshold` | `number` | `0.7` | Confidence below this sends the ticket to the review lane with the picked lane as a suggestion. |
| `loop` | `boolean` | true for samples, false for your tickets | Starts over when the queue runs out. Without it the card shows All caught up, and resumes when you append tickets. |
| `paused` | `boolean` | – | Controls the flow. Pair with onPausedChange. |
| `defaultPaused` | `boolean` | `false` | Starts paused when uncontrolled. |
| `onPausedChange` | `(paused: boolean) => void` | – | Called by the Pause and Resume button. |
| `onRoute` | `(ticket: RoutedTicket) => void` | – | Called when a ticket lands in a lane, with its classification, lane, assignee and suggested lane. |
| `onReview` | `(ticket: RoutedTicket, lane: string) => void` | – | Called when someone confirms a review ticket's suggested lane. |
| `onError` | `(ticket: TicketMessage, error: unknown) => void` | – | Called when the classifier throws. |
| `maxVisible` | `number` | `3` | Rows shown per lane. Narrow containers show at most 2. |
| `speed` | `number` | `1` | Playback speed multiplier for the simulated flow. |
| `title` | `string` | `"Ticket routing"` | Card title. |
| `model` | `string` | `"Claude Haiku 5.5"` | Classifier model name in the header. |
| `modelMark` | `ReactNode` | Claude mark | Mark shown before the title. |
| `labels` | `Partial<TicketRouterLabels>` | – | Override any UI string or announcement template. |
| `className` | `string` | – | Extra class on the root section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves between Pause, the error actions and review tickets. |
| Enter / Space | Pauses or resumes, retries a failed classification, or confirms a review ticket's suggested lane. |

## Accessibility

- The card is a section labelled by its title. Each lane is a list labelled with its name and ticket count.
- A polite live region announces each routing ("routed to Billing, assigned to Andre Williams"), failures, pauses and review confirmations, and says when the run is simulated and nothing was sent.
- Intent, sentiment and review status always pair an icon with a text label; confidence reads as a percentage, never color alone.
- Review tickets are real buttons with a label naming the subject, confidence and target lane.

## Motion

- About two seconds per ticket: arrive, classify, labels fade in with a 50ms stagger, then a pulse draws along the connector to the target lane and the row lands.
- Rows enter and leave by animating their measured height with a bounce-free spring (visualDuration .24). Counters use reserved tabular width.
- Ticket swaps are a single crossfade with a small rise. No blur, no per-letter motion.
- Reduced motion keeps every end state and the landing highlight, and drops travel, rises and the connector draw. The flow pauses off screen.

## Responsive & RTL

- Fills its container up to 840px. Four lanes sit in a row with a connector above 600px of content width; below that they form a 2 by 2 grid with two rows each and the card frame drops away.
- Below 600px the classifier labels stack above the route target; below 400px the confidence meter and model name hide, keeping the percentage.
- Every text line truncates with an ellipsis, so long subjects and names never change the card height.
- Fully logical layout: lanes, connector and rows mirror under `dir="rtl"`, and Latin sample text is bidi-isolated so it keeps its reading order.

## Notes for AI agents

- Use for support triage, helpdesk automation and AI routing previews. Wire classify to your model call and onRoute to your helpdesk API.
- Lane ids returned by route must match lanes; an unknown id falls back to the first non-review lane.
- Pass loop={false} with your own tickets to get the empty and All caught up states. Append to tickets to keep the flow going.
- Keep it inside a content column (360 to 880px). Below 600px the lanes fold into a 2 by 2 grid and the connector hides.
- Channel marks come from the shared brand-icons library; never approximate a channel logo.
