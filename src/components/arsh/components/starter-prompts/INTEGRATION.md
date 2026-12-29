# Starter Prompts

A greeting and a grid of starter cards for the empty state of an AI app. Cards are grouped into Write, Code, Analyze and Plan tabs, a shuffle swaps them with a short staggered crossfade, picking a card fills the composer, and cards that use a connected app show its real mark (Gmail, GitHub, Notion, Linear, Google Calendar).

## When to use

- The empty state of a chat, copilot or agent, before the first message.
- Teaching what an assistant can do with connected tools, such as Gmail, GitHub or Notion.
- Onboarding a new workspace with a few tailored, ready-to-send prompts.

## When not to use

- Inside a running conversation; use follow-up suggestion chips in the chat thread instead.
- A command launcher with search; use a command palette instead.
- A single inline suggestion in a text field; use ghost text instead.

## Installation

```bash
npx shadcn@latest add @arsh/starter-prompts
```

This installs the item plus its registry dependencies (`arsh-brand-icons`, `arsh-motion-tokens`) and npm dependencies (`lucide-react`, `motion`). The shared Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { StarterPrompts } from "@/components/arsh/components/starter-prompts";

export function NewChat() {
  return (
    <StarterPrompts
      greeting="Good morning, Maya"
      onSelect={prompt => track("starter_picked", { id: prompt.id })}
      onSubmit={async (message, { signal }) => {
        const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ message }), signal });
        if (!res.ok) throw new Error("Couldn't send. Try again.");
      }}
    />
  );
}
```

Your own starters and tabs:

```tsx
<StarterPrompts
  categories={[{ id: "support", label: "Support" }, { id: "sales", label: "Sales" }]}
  prompts={[
    { id: "refund", category: "support", app: "gmail", title: "Answer refund requests", description: "Draft replies for the 6 open threads", prompt: "Draft replies to the 6 open refund threads in Gmail..." },
    { id: "pipeline", category: "sales", title: "Review the pipeline", description: "Deals that slipped this month", prompt: "List the deals that slipped in October and why..." },
  ]}
/>
```

## API reference

### StarterPrompts

With no props it shows 24 sample starters (`starterPromptSamples`) and simulates the send.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `greeting` | `ReactNode` | `"What are we working on, Maya?"` | The heading. |
| `description` | `ReactNode` | sample line | One quiet line under the heading. Pass `null` to hide it. |
| `prompts` | `StarterPrompt[]` | `starterPromptSamples` | `{ id, category, title, description?, prompt, app? }`. `prompt` is the full text placed in the composer; `app` is `"gmail" \| "github" \| "notion" \| "linear" \| "calendar"` and shows that app's mark. |
| `categories` | `StarterPromptCategory[]` | Write, Code, Analyze, Plan | Filter tabs in order, each `{ id, label, icon? }`. All is added in front; tabs with no starters are hidden. |
| `defaultCategory` | `string` | `"all"` | The tab selected first. |
| `count` | `number` | `4` | Cards on screen at once; the grid reserves this many slots. |
| `loading` | `boolean` | `false` | Placeholder cards with the same size and rhythm. |
| `value` | `string` | – | Composer text, controlled. Pair with `onValueChange`. |
| `defaultValue` | `string` | `""` | Composer text on first render when uncontrolled. |
| `onValueChange` | `(value: string) => void` | – | Called when the composer text changes. |
| `onSelect` | `(prompt: StarterPrompt) => void` | – | Called when a card is picked, after its prompt fills the composer. |
| `onSubmit` | `(message, { prompt, signal }) => Promise<void> \| void` | – | Sends the message. Throw to show the error state with Retry. The signal aborts on Stop or unmount. Without it the send is simulated. |
| `model` | `{ name: string; mark?: ReactNode }` | `{ name: "Claude Sonnet 5.5" }` | Model named in the composer footer; the mark defaults to the Claude mark. |
| `placeholder` | `string` | `"Ask anything, or pick a starter above"` | Composer placeholder. |
| `labels` | `Partial<StarterPromptsLabels>` | English defaults | Override any UI string (tabs, shuffle, announcements, status). |
| `className` | `string` | – | Extra class on the root section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the tabs, Shuffle, each card and the composer. |
| Arrow keys | Move between category tabs (mirrored in RTL). |
| Enter or Space | On a card, fills the composer with its prompt and focuses it. |
| Enter | In the composer, sends the message. |
| Shift Enter | In the composer, adds a new line. |
| Escape | While sending, stops the send and keeps the text. |

## Accessibility

- The component is a labelled section; the greeting is its heading.
- Each card is a button whose name includes the title, the connected app and the category.
- A polite live region announces picks, shuffles, sending, done and errors, and says when a send is simulated.
- Status is never color alone: done shows a check and label, errors an alert icon and the message.
- The send button is labelled "Send message", and "Stop sending" while a message is in flight.

## Motion

- Shuffle and tab changes crossfade each card's content inside a fixed frame, staggered 35ms per card with a 2px rise.
- Picking a card focuses the composer; the footer status and send/stop icon crossfade in place.
- Reduced motion keeps every end state and cuts the fades and skeleton breathing.

## Responsive & RTL

- Two columns of cards above about 560px of container width, one column below (descriptions hide in one column).
- Tabs scroll inside themselves; Shuffle becomes an icon button in narrow containers.
- Padding and the outer frame step down in narrow containers; holds at 360px with no horizontal scroll.
- Fully logical layout: tabs, cards, composer and the send button mirror under `dir="rtl"`, and Latin sample text is bidi-isolated.

## Notes for AI agents

- Use it as the first screen of a new chat or agent thread, then swap it for the conversation once a message is sent.
- Keep titles short and verb-first, and put the full, specific instruction in `prompt`; the composer shows `prompt`, not the title.
- Set `app` only when the prompt really uses that integration, so the mark means something.
- Wire `onSubmit` to your chat endpoint and honor the `AbortSignal` for Stop.
- Real brand marks come from the shared `arsh-brand-icons` library; never substitute a geometric approximation.
