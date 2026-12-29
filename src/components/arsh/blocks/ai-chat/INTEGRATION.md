# AI chat

A full-screen AI chat where answers stream in as markdown with folding reasoning, tool chips and cited sources. People can switch chats and models, edit or retry a message into versions, rate replies and stop a reply mid-stream.

## When to use

- A multi-turn assistant inside a product page, drawer or dashboard card, with streaming answers, reasoning, tools and citations.
- Any place users need to retry, edit, rate or copy answers and switch models mid conversation.
- Prototyping an LLM feature: with no props it plays a realistic scripted conversation and answers new messages with simulated replies.

## When not to use

- Use an AI composer block when you only need the prompt box with attachments, mentions and commands.
- Use an AI answer block for a single question and a long, article-like answer with sources.
- Use an agent-run or research-run block when the work is a multi-step agent run with a plan and progress rather than a conversation.
- Use a model-picker block for a standalone model selector with pricing and context details.

## Installation

```bash
npx shadcn@latest add @arsh/ai-chat
```

Dependencies: `@radix-ui/react-dropdown-menu`, `@radix-ui/react-popover`, `lucide-react`, `motion`, plus the `arsh-brand-icons` and `arsh-motion-tokens` registry items.

## Usage

```tsx
import { AiChat } from "@/components/arsh/blocks/ai-chat";
import type { ChatRespond } from "@/components/arsh/blocks/ai-chat";

// Map your API's stream onto chat events. Text can arrive in any chunk size; the chat paces it.
const respond: ChatRespond = async function* (messages, { signal, model }) {
  const response = await fetch("/api/chat", {
    method: "POST",
    body: JSON.stringify({ model: model.id, messages: messages.map(({ role, content }) => ({ role, content })) }),
    signal,
  });
  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    yield { type: "text", delta: value };
  }
};

export function SupportChat() {
  return <AiChat respond={respond} onFeedback={(message, value) => track("reply_feedback", { id: message.id, value })} />;
}
```

## API reference

### AiChat

A slim header holds the conversation title (a menu of recent chats), a model chip with a compact model menu and a New chat button. The thread scrolls inside the card and follows new text while it streams. User turns are quiet end-aligned bubbles that can be copied or edited; assistant turns are unboxed, with a small model mark, a "Thought for 4s" line that folds open, tool chips that open their searches, sources or query, and markdown answers with lists, inline code, code blocks with copy and numbered citations that preview their source on hover. Copy, retry and feedback appear on hover, and an edit or retry adds a version shown as a "2 / 2" switcher. The composer autosizes, takes attachments and turns its send button into Stop while a reply streams. Empty, thinking, streaming, stopped and error states are all built in.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `respond` | `(messages, { signal, model }) => AsyncIterable<ChatStreamEvent>` | – | Streams one reply. Yield reasoning, reasoning-end, tool (upserted by id), sources and text events; throw or yield an error event to fail with a Retry. Stop aborts the signal. Without it, replies are simulated. |
| `models` | `ChatModel[]` | sample models | Models in the header menu: `{ id, name, note?, mark, color? }`. |
| `defaultModel` | `string` | first model | Id of the model selected first. |
| `initialMessages` | `AiChatMessage[]` | – | The open conversation. A trailing user message is answered on mount. |
| `title` | `string` | from first message | Title of the open conversation. |
| `history` | `AiChatHistoryItem[]` | sample chats in preview | Earlier conversations in the title menu. |
| `suggestions` | `ChatSuggestion[]` | sample suggestions | Up to three prompts in the empty state. |
| `greeting` | `string` | `"What are we working on?"` | Heading of the empty state. |
| `placeholder` | `string` | `"Ask anything"` | Composer placeholder. |
| `autoPlay` | `boolean` | true without respond/initialMessages | Plays a two-turn scripted conversation once in view. |
| `onFeedback` | `(message, value) => void` | – | Called when a reply is rated or cleared. |
| `onModelChange` | `(model) => void` | – | Called when a model is picked. |
| `onNewChat` | `() => void` | – | Called by the New chat button and menu item. |
| `labels` | `Partial<AiChatLabels>` | English | Override any UI string for localization. |
| `className` | `string` | – | Class on the root. Set `--chat-height` to embed smaller and `--chat-column` (default 760px) for the conversation width. |

### ChatStreamEvent

`{ type: "reasoning", delta }`, `{ type: "reasoning-end", seconds? }`, `{ type: "tool", tool }`, `{ type: "sources", sources }`, `{ type: "text", delta }`, `{ type: "error", message }`.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter | Sends in the composer; sends the edited message as a new version in the edit field. |
| Shift + Enter | New line in the composer or edit field. |
| Escape | Stops a streaming reply in the composer; cancels an edit; closes a menu and returns focus to its chip. |
| Tab | Moves through the chat menu, model chip, New chat, message actions, reasoning and tool toggles, citations and composer controls. |
| Arrow up / Arrow down | Moves through the chat and model menus; Enter or Space picks. |

## Accessibility

- The card is a labelled section; each turn is an article and a thinking or streaming reply sets `aria-busy`.
- A polite status region announces reply start/finish/stop/failure, model and chat changes, copy results and feedback; simulated replies are announced as simulated.
- Reasoning and tool chips are buttons with `aria-expanded`/`aria-controls`. Citations are links named "Source 2: title, domain" with a read-only hover/focus preview.
- Icon buttons carry specific names and the thumbs expose `aria-pressed`. Errors pair an icon with "Reply failed"; a stopped reply says Stopped.
- The version switcher is a labelled group ("Version 2 of 2") with Previous and Next buttons.

## Motion

- Answers stream in chunks of whole words every 34ms; thinking and running tools use a calm text shimmer that stops when they finish.
- Reasoning, tool details and attachments fold open by height on a spring with no bounce.
- While stuck to the bottom the thread follows new lines; scrolling up releases it and shows a jump-to-latest button.
- Reduced motion drops travel and smooth scrolling and keeps every state, label and announcement.

## Responsive & RTL

- It fills its container: the header spans the full width while the conversation and composer stay in one centered column (760px by default). It works from 320px wide.
- Padding and bubble width adapt to the card's own width through container queries.
- Fully logical RTL: bubbles, menus, chips and the composer mirror; Latin text, code and counts are bidi-isolated. On touch screens message actions are always visible.

## Notes for AI agents

- Wire `respond` to your API and map its stream to events; yield text deltas in whatever size they arrive, because the reveal clock paces them.
- Markdown is deliberately small: paragraphs, ordered and bulleted lists, short headings, bold, inline code, fenced code blocks and `[n]` citations that index into the sources event (1-based). Send sources before the text that cites them.
- Tools are upserted by id: yield the same id with status running, then done or error, plus a short summary. Give a tool `sources` for a search or `input`/`output` for a query, and a `mark` component (for example a brand logo) to replace the generic tool icon.
- Messages passed to `respond` follow the visible branch only. An edit or retry adds a version.
- Real model names and marks are sample content. Use only models you actually offer.
