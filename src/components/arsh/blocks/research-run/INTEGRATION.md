# Research Run

Deep research that plans searches, reads sources with their real marks, and streams a cited answer where every chip lights up the sentence it supports.

## When to use

- An answer engine or deep research feature that searches, reads and cites.
- Internal knowledge search where people must verify each claim.
- Any long streamed answer that benefits from visible sources and follow ups.

## When not to use

- Open ended conversation without sources; use ai-chat.
- An agent that edits files or runs tools; use agent-run.
- A single answer with sources inside another page; use ai-answer.

## Installation

```bash
npx shadcn@latest add @arsh/research-run
```

## Usage

```tsx
import { ResearchRun, type ResearchEvent } from "@/components/arsh/blocks/research-run/research-run";

export function Research() {
  return (
    <ResearchRun
      autoStart={false}
      onAsk={async function* (question, history, signal) {
        const res = await fetch("/api/research", { method: "POST", body: JSON.stringify({ question, history }), signal });
        for await (const event of readJsonLines<ResearchEvent>(res.body!)) yield event;
      }}
    />
  );
}
```

## API reference

### ResearchRun

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `question` | `string` | sample question | The first question. It runs on mount when autoStart is on. |
| `autoStart` | `boolean` | `true` | Starts the first question on mount. Off opens on an empty state with suggestions. |
| `onAsk` | `(question, history, signal) => AsyncIterable<ResearchEvent>` | scripted run | Yields plan, search, searched, source, read, text, followUps and done events. `[n]` in text cites the nth source. |
| `suggestions` | `string[]` | three questions | Questions offered in the empty state. |
| `pace` | `number` | `70` | Reveal pace in characters per second. |
| `onComplete` | `(turn: ResearchTurn) => void` | – | Called when a turn finishes, with its question and answer markdown. |
| `title` | `string` | – | Header title. Defaults to the first question once it scrolls under the header. |
| `className` | `string` | – | Class on the root element. |

`ResearchSource` is a source event's payload: id, title, domain, url, and optional logo, snippet and date. Known domains render their real mark from the shared brand-icons library; unknown domains fall back to the domain's first letter.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter | Sends the question in the composer; Shift + Enter adds a line. |
| Escape | Stops the running research from the composer. |
| Tab | Moves through the steps toggle, citation chips, actions, follow ups and source rows. A focused chip lights its sentence and source like hover. |
| Enter / Space | On a chip, brings its source into view; on a source row, opens its summary and link. |

## Accessibility

- The block is a labelled region; each turn is an article named by its question, and the sources rail is a labelled complementary region.
- A polite live region announces once when the answer is ready, with the source count, instead of every word.
- Citation chips are buttons named with the source number and title. Reading progress is exposed as text on each source number, such as Reading, 60 percent.
- The steps toggle and source rows report aria-expanded.

## Motion

- Sub-queries stagger in, their spinners turn into checks, and source marks pop into the strip while each source's ring fills as it is read.
- The answer streams in word by word at the configured pace; the steps fold into one line as writing starts.
- The action row cross fades from Stop and a live word count into Copy, Rerun and the time and token readout.
- Reduced motion stops spinners and shimmer and swaps movement for fades.

## Responsive & RTL

- From 880px container width the sources sit in their own scrolling rail beside the thread. Below that they fold into a strip of marks under the question that opens into the list.
- Below 520px the question steps down a size and gutters tighten. Layout follows the block's container, not the viewport.
- Logical properties throughout, so the whole surface mirrors cleanly in RTL while Latin answer text stays bidi-isolated.

## Notes for AI agents

- Emit sources before the text that cites them, numbered in arrival order, and send `[n]` right after the sentence it supports.
- Keep the answer to the supported markdown subset: paragraphs, headings, lists, bold and `[n]` citations.
- Stop keeps exactly the words already on screen; rerun replaces the last turn in place.
