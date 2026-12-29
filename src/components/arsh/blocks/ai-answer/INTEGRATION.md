# AI Answer

One AI answer set like a clean article: it thinks, shows its sources as small cards with real site marks, and streams a formatted answer where every citation lights the sentence it supports. Copy, regenerate with options, rate, share, page through versions and ask a related question in place.

## When to use

- An answer page where one question gets one well formatted, cited answer that people read, copy and share.
- Docs and help center assistants that must show where each claim comes from.
- Internal knowledge search where the answer mixes prose, steps, a comparison table and code.

## When not to use

- A back and forth conversation with many turns kept on screen: use an AI chat block.
- Long multi step research that plans searches and reads many sources before writing: use a research run block.
- An assistant docked beside a document or app: use an AI side panel block.
- Rewriting a selection in place rather than answering a question: use an inline edit block.

## Installation

```bash
npx shadcn@latest add @arsh/ai-answer
```

Installs the item source plus its registry dependencies (`arsh-brand-icons`, `arsh-motion-tokens`). The shared foundation tokens are installed once per host app and are never overwritten by this item.

## Usage

```tsx
import { AiAnswer, type AnswerEvent } from "@/components/arsh/blocks/ai-answer";

// Wire a real model: forward your server's stream as AnswerEvents.
async function* respond({ question, mode, model, signal }) {
  const response = await fetch("/api/answer", {
    method: "POST",
    body: JSON.stringify({ question, mode, model: model.id }),
    signal,
  });
  if (!response.ok) throw new Error("The model is busy. Try again in a moment.");
  for await (const event of readNdjson<AnswerEvent>(response.body!)) yield event;
}

export function AnswerPage() {
  return (
    <AiAnswer
      question="How do we roll out passkeys without locking anyone out?"
      respond={respond}
      onFeedback={feedback => track("answer_feedback", feedback)}
      onFollowUp={question => router.push(`/ask?q=${encodeURIComponent(question)}`)}
      onShare={({ version }) => `https://acme.dev/answers/42${version ? `?v=${version + 1}` : ""}`}
    />
  );
}

// Or show a stored answer without streaming.
<AiAnswer
  question="What should we measure before each rollout stage?"
  answer={[
    { type: "paragraph", text: "Measure whether people get in, not just whether they enroll. [1]" },
    { type: "list", ordered: true, items: ["Enrollment", "Passkey success", "Fallbacks"] },
  ]}
  sources={[{ id: "webdev", title: "Passkey form autofill", site: "web.dev", domain: "web.dev", url: "https://web.dev/articles/passkey-form-autofill" }]}
  usage={{ tokens: 1240, thoughtSeconds: 7, seconds: 18.4 }}
/>
```

With no props it runs a scripted demo over four sample questions. An empty `question` with no `answer` shows the empty state with suggestions.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `question` | `string` | passkey rollout question | The question. Leave it out for the demo. |
| `answer` | `AnswerBlock[]` | – | A finished answer to show at once. Blocks: paragraph/heading, list, table, code. Inline **bold**, `code` and [n] citations. |
| `sources` | `AnswerSource[]` | – | Sources for a finished answer, numbered in order. `{ id, title, site, domain, url, date?, snippet?, icon? }`; the domain's first letter stands in without an icon. |
| `reasoning` | `string` | – | Reasoning summary under "Thought for". Paragraphs split on blank lines. |
| `usage` | `{ tokens?; thoughtSeconds?; seconds? }` | – | Shown on the model line and reasoning row. |
| `followUps` | `string[]` | demo script | Related questions under the answer. |
| `suggestions` | `string[]` | demo questions | Questions offered in the empty state. |
| `title` | `string` | question | Title in the top bar. |
| `model` | `AnswerModel` | Claude Opus 5.5 | `{ id, name, mark? }`; the mark shows at 14px on the model line. |
| `models` | `AnswerModel[]` | four Claude models | Offered under Regenerate, Switch model. |
| `respond` | `(request) => AsyncIterable<AnswerEvent>` | scripted demo | Request `{ question, mode, model, previous?, signal }`; mode is answer, retry, concise, detailed or model. Yield reasoning, sources, thought, text (markdown) and done events. Throw to show the error state; stop when `signal` aborts. |
| `onFeedback` | `(feedback) => void` | – | `{ value: "up" \| "down" \| null, reason?, question, answer, model, version }`. |
| `onFollowUp` | `(question: string) => void` | – | Called before a composer, related or suggestion question streams. |
| `onShare` | `(info) => string \| Promise<string>` | sample link | Returns the link Share copies. `version` is set for the action bar link, undefined for the thread link. |
| `labels` | `Partial<AiAnswerLabels>` | English | Every UI string, including feedback reasons. |
| `className` | `string` | – | Class on the root. The root fills its parent; set a height here to embed it. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through New thread, Share, the reasoning and sources rows, source cards, each citation, table and code regions, code Copy, the action bar, related questions and the composer. |
| Enter, Space | On the reasoning or sources row, opens or closes it. On a citation, opens the source in a new tab; focusing it shows the source card and lights its sentence and card. |
| Enter | In the composer, sends the question. Shift+Enter adds a line. |
| Arrow keys | In the Regenerate menu, moves between options; Arrow right opens Switch model, Arrow left closes it. |
| Escape | Closes the Regenerate menu, the reason picker or a citation card and returns focus to its trigger. |

## Accessibility

- The block is a labelled region named by the question, with `aria-busy` while an answer streams. A polite status region announces Thinking, Writing the answer, Answer ready, Answer stopped or the error.
- Action results (copied, link copied, feedback sent, version shown) go to a second polite live region.
- The reasoning and sources rows are buttons with `aria-expanded` and `aria-controls`.
- Citations are links named "Source n: title, site"; the source card opens on keyboard focus as well as hover, and a lit sentence is a visual aid only, never the only cue.
- The comparison table keeps header cells with scope; table and code scroll inside focusable, labelled regions on narrow screens.
- Status is never color alone: copied shows a check, errors an icon and text, feedback a filled glyph with `aria-pressed`, stopped or failed answers a note with Try again.
- New thread moves focus to the composer. Latin text is bidi-isolated so RTL mirroring keeps correct Latin order.

## Motion

- "Thinking" shimmers for about a second and settles to "Thought for 9s" when the first words arrive.
- The answer streams in chunks; headings, list items, table rows and code lines appear as their text arrives, and a line or row waits for its newline so containers never pop in half built.
- The reasoning and sources panels open on the smooth spring; source cards fade in 20ms apart, at most six steps.
- Copy and Share swap to a drawn check in place; Send turns into Stop in the same spot.
- Reduced motion drops fades and springs and keeps all states and announcements.

## Responsive & RTL

- The reading column caps at 704px with gutters that shrink to 16px on phones.
- Source cards form a two column grid in a wide column and a snap scrolling row on phones.
- The table and code scroll horizontally inside their frames; the action bar wraps its model line under the actions.
- The top bar truncates the title and keeps Share; the composer stays docked at the bottom and grows to six lines.
- 100% logical properties: the whole layout mirrors under `dir="rtl"` with Latin questions, domains and numbers bidi-isolated.

## Notes for AI agents

- Choose it for a single answer page with sources: help centers, internal search, docs assistants, answer engines. It shows one question at a time; asking another replaces it.
- Stream markdown in `text` events: paragraphs, ### headings, 1. and - lists, pipe tables and fenced code with an optional filename. Inline **bold**, `code` and [n] citations work everywhere; [n] points at `sources[n - 1]`.
- Send `sources` early, during reasoning, so the stack fills while the model thinks. Send `thought` with the thinking duration when the first text is ready.
- Brand marks are sample content. Pass your own `icon` per source; keep color brands in their colors and mono brands on currentColor.
- Regenerate keeps every version in memory for the session and calls `respond` with the mode and the previous answer as markdown, so your prompt can ask for a shorter, longer or different answer.
