# AI Search Bar

A search card for an app or docs: typing lists grouped results right away (Docs, Customers, Issues) and pressing Tab streams a short AI answer on top. The answer's numbered citations point to the results below it.

## When to use

- A product or docs search where people mix finding a page or record with asking a question.
- Support and success tools that search docs, customers and tickets in one place.
- A command bar or search dialog that should offer an AI answer without leaving the results.

## When not to use

- Use a full answer page for long formatted answers, follow-ups and feedback.
- Use a chat block for a back-and-forth conversation.
- Use an action palette when the job is running commands rather than searching content.

## Installation

```bash
npx shadcn@latest add @arsh/ai-search-bar
```

The item installs its source files plus the `arsh-brand-icons` and `arsh-motion-tokens` registry dependencies. It expects the Arsh foundation tokens (`foundation.css`) to already be present in the host app.

## Usage

```tsx
import { AiSearchBar, type AiSearchAnswerEvent } from "@/components/arsh/blocks/ai-search-bar";

async function search(query: string, signal: AbortSignal) {
  const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal });
  return response.json(); // [{ id, group: "docs", title, description, meta }]
}

async function* answer({ query, results, signal }) {
  const response = await fetch("/api/ask", {
    method: "POST",
    body: JSON.stringify({ query, ids: results.map((r) => r.id) }),
    signal,
  });
  if (!response.ok) throw new Error("The assistant is busy. Try again in a moment.");
  for await (const event of readNdjson<AiSearchAnswerEvent>(response.body!)) yield event;
}

export function AppSearch() {
  return (
    <AiSearchBar
      search={search}
      answer={answer}
      recent={recentSearches}
      suggestions={["How do I set up SAML SSO?", "How do I rotate an API key safely?"]}
      onSelect={(result) => router.push(result.href!)}
      onAsk={(query) => track("search_ask_ai", { query })}
    />
  );
}
```

With no props it plays a scripted demo search and answer until someone touches it.

## API reference

### AiSearchBar

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `search` | `(query: string, signal: AbortSignal) => AiSearchResult[] \| Promise<AiSearchResult[]>` | sample data | Returns results for a query. Sync results show in the same frame; a promise keeps the previous list and swaps the search icon for a spinner until it resolves. Stop when `signal` aborts. Each result is `{ id, group, title, description?, meta?, icon?, status?, href? }`. |
| `answer` | `(request: AiSearchAnswerRequest) => AsyncIterable<AiSearchAnswerEvent>` | scripted demo | Streams the AI answer. The request has `{ query, results, signal }`. Yield `{ type: "sources", ids }` first, then `{ type: "text", text }` pieces; `[n]` in the text cites `ids[n - 1]` and backtick spans render as inline code. Throw to show the error state with Try again. |
| `groups` | `AiSearchGroup[]` | Docs, Customers, Issues | Sections in order: `{ id, label, icon?, source? }`. `icon` is the default 16px icon for results without one; `source` (`{ name, mark? }`) shows where a group comes from on the right of its heading. Results with an unknown group go under Other. |
| `recent` | `string[]` | `["webhook retries", "Figma", "AUTH-912"]` | Recent searches shown when the field is empty. Picking one fills the field. New searches and opened results are added for the session, three at most. |
| `suggestions` | `string[]` | three demo questions | Suggested questions shown when the field is empty. Picking one asks AI right away. |
| `model` | `{ name: string; mark?: ReactNode }` | `Claude Sonnet 5.5` | The model named in the footer and on the answer, with its mark. |
| `placeholder` | `string` | `"Search docs, customers and issues"` | Placeholder in the empty field. |
| `autoPlay` | `boolean` | `true` without `search` or `answer` | Plays a scripted search, Tab and answer, then a suggested question, while on screen. Any pointer, key or focus inside the card stops it for good. Plays once with reduced motion. |
| `labels` | `Partial<AiSearchLabels>` | English defaults | Overrides for every UI string (headings, hints, status announcements). |
| `onSelect` | `(result: AiSearchResult) => void` | – | Called when a result is opened with Enter or a click. Without it the footer confirms the open and the status says it was simulated. |
| `onAsk` | `(query: string) => void` | – | Called when AI is asked, just before the answer streams. |
| `className` | `string` | – | Class on the card wrapper. It is 100% wide up to 640px. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow down / Arrow up | Moves through Ask AI and the results, or through recent searches and suggestions when the field is empty. Wraps at both ends and keeps the active row in view. |
| Enter | Opens the active result, fills the field with a recent search, asks a suggested question, or asks AI from the Ask AI row. |
| Tab | With text in the field and no answer yet, asks AI about it. Otherwise moves focus as usual: clear, copy and close on the answer, then each citation. |
| Escape | Closes the answer first, then clears the field. |
| Enter, Space | On a citation, jumps to its result and makes it active. |

## Accessibility

- The field is a combobox with `aria-activedescendant`, so focus stays in the field while the arrow keys move the active option. Results sit in a listbox with one labelled group per section; the Ask AI row is its own small listbox, and `aria-controls` names both.
- Each option has a full label: title, description, meta or issue status, and "cited as source n" once the answer cites it. The number badges are aria-hidden because the label carries them.
- The answer is a labelled region with `aria-busy` while it streams. A polite status region announces Asking AI, Answer ready with the source count, Answer closed, results opened and errors, and says Simulated when the demo stands in for a real model or link.
- Citations are buttons named "Source n: title"; focus lights the matching result just like hover.
- Issue status is an icon plus a text label, never color alone. The error state shows an icon, the message and a Try again button.
- Pointer focus draws no ring; keyboard focus shows the shared focus ring.

## Motion

- Results update in the same frame as each keystroke with no animation, like a native search; the active row's background changes in 80ms.
- Switching between the empty view and results crossfades. The body has a fixed height, so the card never resizes.
- Asking AI crossfades the Ask AI row into the answer panel.
- The status shimmers "Thinking", then "Writing", then settles to the source count. Answer text arrives in small word chunks that fade in, with no blur, travel or stagger.
- Number badges appear on results as their citations arrive. Copy swaps its icon for a check in place.
- Reduced motion keeps the chunked arrival and every state but drops the fades, shimmer, pulse and the auto-play loop.

## Responsive & RTL

- The card is 100% wide up to 640px. Below about 520px it drops its border and surface, the footer keeps only the Ask AI hint and the model, and below about 400px result descriptions hide so titles keep their room.
- Titles truncate after descriptions, which truncate first; meta stays end-aligned in tabular numerals.
- The field uses 16px text on small screens so phones do not zoom on focus.
- All layout uses logical properties, so `dir="rtl"` mirrors the card, rows, footer and directional icons.

## Notes for AI agents

- Choose it for in-app or docs search that should answer questions as well as find things: a support console, an admin app, a docs site, an internal knowledge base.
- Send `sources` before the text so badges can appear as citations stream. Cite only results the request carried; a cited id that is not on screen still shows its number but has nothing to jump to.
- Keep answers to two to four sentences; this is a search, not a chat.
- Results are grouped by `group` in the order of `groups`; return at most three to five per group so the answer and every section fit in the body.
- Brand marks and ARR figures in the sample data are sample content. Pass your own `icon` per result; keep color brands in their colors and mono marks on currentColor.
