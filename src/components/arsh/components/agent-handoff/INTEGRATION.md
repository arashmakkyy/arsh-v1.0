# Agent Handoff

> A support conversation where an AI assistant hands off to a person. When it transfers, a card shows the summary it passes to the team and the typical wait. The person then joins and takes over, and a thin timeline on the left marks each step.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- A support widget where the AI answers first and escalates to a human agent.
- Showing customers what the assistant shared with the team, so they do not repeat themselves.
- Marketing or docs pages that explain an AI to human handoff flow.

## When not to use

- Use `chat-thread` for a general chat with one assistant and no handoff.
- Use `agent-timeline` or `tool-call` to show an agent's internal steps or tool calls.
- Build a full help desk inbox for agents from list and detail layouts instead.

## Installation

```bash
npx shadcn@latest add @arsh/agent-handoff
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout. This component is a client component and depends on `arsh-motion-tokens`.

## Usage

```tsx
import { AgentHandoff } from "@/components/arsh/components/agent-handoff";

// Demo: plays a simulated support chat
export function SupportWidget() {
  return <AgentHandoff />;
}

// Wired to your support backend
export function OrderSupport({ conversation }: { conversation: Conversation }) {
  return (
    <AgentHandoff
      stage={conversation.stage}
      title="Order NW-48213"
      subtitle="Northwind Home support"
      messages={conversation.aiMessages}
      agentMessages={conversation.agentMessages}
      typing={conversation.typing}
      summary={{
        issue: "Desk arrived with a cracked leg. Customer wants a full refund.",
        fields: [
          { label: "Order", value: "NW-48213" },
          { label: "Asks for", value: "Full refund" },
        ],
      }}
      agent={{
        name: "Jordan Reyes",
        role: "Support specialist",
        avatar: "/jordan.jpg",
        joinedAt: "14:05",
      }}
      provider="intercom"
      onSend={(text) => sendMessage(text)}
      onRequestHuman={() => escalate()}
      onCancelTransfer={() => cancelEscalation()}
      onRetry={() => escalate()}
    />
  );
}
```

### Driving the view with `useHandoffSimulation`

```tsx
import {
  AgentHandoff,
  useHandoffSimulation,
} from "@/components/arsh/components/agent-handoff";

export function HandoffPrototype() {
  const sim = useHandoffSimulation({ scenario: "handoff", reduced: false });
  return (
    <AgentHandoff
      stage={sim.stage}
      messages={sim.messages}
      agentMessages={sim.agentMessages}
      typing={sim.typing}
      summary={sim.summary}
      notice={sim.notice}
      onSend={sim.onSend}
      onRequestHuman={sim.onRequestHuman}
      onCancelTransfer={sim.onCancelTransfer}
      onRetry={sim.onRetry}
    />
  );
}
```

## API reference

### `AgentHandoff`

A support conversation where an AI assistant hands off to a person, with a summary card and a step timeline. Leave out `stage` to play the built-in simulated chat.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `stage` | `"assistant" \| "transferring" \| "connected" \| "resolved" \| "unavailable"` | – | Where the conversation is. Leave it out to play the simulated demo. |
| `messages` | `HandoffMessage[]` | `[]` | The conversation with the assistant, before the handoff. Each message is `{ id, from: "customer" \| "assistant" \| "agent", text, time?, streaming? }`. |
| `agentMessages` | `HandoffMessage[]` | `[]` | Everything after the handoff card: notes the customer adds while waiting and the conversation with the person. The join step sits before the person's first message. |
| `typing` | `"assistant" \| "agent" \| null` | `null` | Who is typing. The assistant shows a short shimmering Thinking line, a person shows typing dots. |
| `summary` | `{ issue: string; fields?: { label: string; value: string }[] }` | – | What the assistant passes to the person. Shown in the handoff card from transferring on, collapsible. |
| `assistant` | `{ name?: string; model?: string; mark?: ReactNode }` | `{ name: "Assistant", model: "Claude Sonnet 5.5" }` | The AI assistant on the first step. The mark defaults to the Claude mark; pass a 14px mark for another model. |
| `agent` | `{ name: string; role?: string; avatar?: string; joinedAt?: string }` | – | The person who takes over. Shown on the join step, in the card and in the header from connected on. |
| `provider` | `"intercom" \| "zendesk" \| { name: string; mark: ReactNode }` | `"intercom"` | The help desk the conversation moves to. Its mark sits on the timeline next to the handoff card. |
| `replyEstimate` | `string` | `"2 min"` | Typical wait shown while transferring. |
| `title` | `string` | `"Support chat"` | Header title, such as the order or ticket number. |
| `subtitle` | `string` | – | Muted line under the title. |
| `onSend` | `(text: string) => void` | – | Shows the composer. Called with the trimmed text; append the message to `messages` or `agentMessages` yourself. |
| `onRequestHuman` | `() => void` | – | Shows a Talk to a person reply under the assistant's last answer while the stage is `assistant`. |
| `onCancelTransfer` | `() => void` | – | Shows Cancel on the handoff card while transferring. |
| `onRetry` | `() => void` | – | Shows Try again on the handoff card when the stage is `unavailable`. |
| `placeholder` | `string` | – | Composer placeholder. Defaults to one that follows the stage, such as `Message Jordan`. |
| `height` | `number \| string` | `600` | Card height. The thread scrolls inside and stays pinned to the newest message. |
| `notice` | `string` | – | A one-off message for screen readers, such as `Refund issued`. Announced once each time it changes. |
| `scenario` | `"handoff" \| "unavailable"` | `"handoff"` | Simulation only: `unavailable` stops when nobody picks the transfer up, so Try again shows. |
| `className` | `string` | – | Class on the root card. |

### `useHandoffSimulation`

The hook behind the demo: returns `stage`, `messages`, `agentMessages`, `typing`, `summary`, `notice` and the handlers (`onSend`, `onRequestHuman`, `onCancelTransfer`, `onRetry`), so you can drive the view yourself or prototype a flow.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `scenario` (required) | `"handoff" \| "unavailable"` | – | Which story to play. |
| `reduced` (required) | `boolean` | – | Reduced motion: replies appear whole and the loop plays once. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the thread, Talk to a person, the card actions, the summary toggle and the composer. |
| Enter | Sends the composer message, or activates the focused button. |
| Shift + Enter | Inserts a new line in the composer without sending. |
| Space | Toggles the summary when the summary button has focus. |

## Accessibility

- The thread is a focusable `role="log"` region so keyboard users can scroll it; it uses `aria-live="off"` so streamed chunks are not announced one by one.
- Stage changes and action results are announced once through one polite status region, including that the demo is simulated. The `notice` prop announces a one-off message such as a refund confirmation.
- Every status pairs an icon with a label: Transferring, With Jordan, Resolved, No one available. Color is never the only signal.
- The summary toggle uses `aria-expanded` and `aria-controls`. Typing dots carry a label such as `Jordan is typing`.
- Marks and avatars on the timeline are decorative next to their visible labels. The composer textarea has an accessible label, a hidden keyboard hint and a named send button that disables when empty.

## Motion

- Assistant replies stream in chunks of 3 to 8 words every ~34ms; each chunk only fades in over 140ms.
- The thread animates to its measured height with a bounce-free spring (0.24s), so new rows and streamed lines push it up without a snap.
- While transferring, a small accent dot travels down the timeline beside the handoff card.
- Status labels crossfade (100ms out, 160ms in, 2px rise). Loops pause off screen through one `IntersectionObserver` per card.
- Reduced motion: replies appear whole, no travel dot, typing dots and spinner hold still, no height animation, the demo plays once.

## Responsive & RTL

- Fills its container up to 560px wide; holds up at 360px with tighter padding, a narrower timeline rail and wider bubbles through container queries.
- Fixed height with an internal scroll pinned to the newest message, so the page never shifts as the thread grows.
- Long names and meta lines truncate with an ellipsis; message text wraps.
- Every spacing, alignment, start/end radius and timeline position uses logical properties, so the thread, bubbles, timeline rail and travel dot flip cleanly under `dir="rtl"`.
- Supports light, dark (`.dark` and `[data-theme="dark"]`) and all eight `data-accent` presets through foundation tokens.

## Notes for AI agents

- Use it for support or sales chat where an AI assistant escalates to a person. Keep the assistant's messages in `messages` and everything after the handoff in `agentMessages`.
- Drive `stage` from your backend: `transferring` when you create the ticket, `connected` when a person accepts, `unavailable` when the queue times out, `resolved` when the conversation closes.
- Stream assistant text by updating the message's `text` with `streaming: true`; the component fades each appended chunk. Memoized message rows keep streaming updates local to the message being streamed.
- Pass `summary` with the same facts you send to the help desk so the customer sees what was shared.
- `agentMessages` before the first message with `from: "agent"` render as notes under the handoff card; the join step sits before the person's first message once the stage is `connected` or `resolved`.
- When `stage` is `connected` or `resolved` without an `agent` prop, the card and join step fall back to a generic support specialist while the header status reads Connected.
- Do not use `scenario` outside demos; it only affects the built-in simulation. For another help desk, pass `provider={{ name: "Help desk", mark: <YourMark /> }}` with a 16px mark.
