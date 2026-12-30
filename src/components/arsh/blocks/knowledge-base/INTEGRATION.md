# Knowledge Base

A retrieval knowledge base in one card: sources parse, chunk, embed and index through a visible pipeline, then a test question shows which chunks come back, their similarity and reranker scores, and how reranking reorders them.

## When to use

- AI settings surfaces where users connect documents to an assistant.
- RAG admin tools that need ingestion status plus a retrieval test bench.
- Support/chatbot configuration pages with chunking and embedding controls.

## When not to use

- Plain file managers without indexing state (use a file list block).
- End-user chat answers (use ai-answer); this block inspects retrieval, it does not generate.

## Installation

```bash
npx shadcn@latest add @arsh/knowledge-base
```

Requires the Arsh foundation tokens (`foundation.css`) installed once in the host app, plus the `arsh-brand-icons` and `arsh-motion-tokens` registry dependencies.

## Usage

```tsx
import { KnowledgeBase } from "@/components/arsh/blocks/knowledge-base";

export default function KnowledgeSettings() {
  return (
    <main className="mx-auto max-w-[650px]">
      <KnowledgeBase />
    </main>
  );
}
```

With no props the block runs a local simulation: the help-center source finishes indexing live, the failed Drive doc can be retried, new sources can be added from the menu or dropped in, and test queries retrieve from a sample corpus. Demo files stay in the browser.

## API reference

### KnowledgeBase

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `"Support knowledge base"` | Card heading and accessible section name. |
| `sources` | `KnowledgeSource[]` | sample data, simulated | Controlled pipeline rows; passing this stops the simulation. |
| `chunks` | `KnowledgeChunk[]` | sample corpus | Corpus for the built-in retriever. |
| `settings` / `defaultSettings` | `RetrievalSettings` | 512 / 64 / top-k 4, hybrid on | Controlled or initial retrieval settings. |
| `onSettingsChange` | `(settings) => void` | — | Every settings change, including the Rerank switch. |
| `embeddingModels` | `{ value, label }[]` | four sample models | Options for the embedding-model select. |
| `suggestions` | `string[]` | sample questions | Suggested test questions. |
| `onQuery` | `(query, settings) => Promise<RetrievedChunk[]>` | built-in retriever | Return candidates ordered by similarity, each with `similarity` and optional reranker `relevance`; the block slices to top k. Throwing shows the error state. |
| `onAddSource` | `({ kind, file? }) => void` | — | Add-source menu choice or dropped/picked file. |
| `onRetrySource` / `onRemoveSource` | `(id) => void` | — | Failed-source actions. |
| `onReindex` | `(settings) => void` | — | Re-index after chunking or model changes. |
| `defaultView` | `"sources" \| "retrieval"` | `"sources"` | Initially open view. |
| `className` | `string` | — | Extra classes on the card root. |

`KnowledgeSource` fields: `id`, `name`, `kind` (`pdf` | `notion` | `drive` | `web` | `file`), `pages`, `chunks`, `tokens`, `status` (`parse` | `chunk` | `embed` | `index` | `indexed` | `failed`), optional `progress` (0–1 within the current step), `failedStep`, `error`, `retryable`, `note`.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| ArrowLeft / ArrowRight | Switch Sources / Test retrieval. |
| Arrow keys on sliders | Adjust; Shift for a larger step. |
| Enter in the query field | Run the test query. |
| Escape in the query field | Clear back to suggestions. |

## Accessibility

- The card is a labelled section; each pipeline is a progressbar whose value text names the current step and counts.
- Status is never color-only: checks, percents, Retry and failure reasons are text.
- One polite live region announces indexing milestones, failures, retrieval counts and rerank changes.
- Result rows are buttons with `aria-expanded`; score and rank change are in the accessible name.

## Motion

- Reranking reorders results with a critically damped layout animation; score bars roll to the new values and rank deltas fade in.
- Expanding a result springs its height open with neighbour chunks sliding in.
- New sources open at the top; views crossfade without moving.
- Reduced motion places everything immediately.

## Responsive & RTL

- Container-driven: below ~560px the pipeline moves under the source name and step labels drop; below ~440px header actions wrap under the title, gutters tighten and the indexing summary hides.
- Logical properties throughout, so RTL mirrors cleanly; Latin names, counts and locations are bidi-isolated.

## Notes for AI agents

- Overlap is clamped to half the chunk size; changing chunk size, overlap or the embedding model surfaces a re-index prompt — wire `onReindex` to your ingestion job.
- `onQuery` candidates should include more than top k (e.g. 20) so reranking can promote lower-similarity chunks.
- Sample data (`SAMPLE_SOURCES`, `SAMPLE_CHUNKS`, `SAMPLE_SUGGESTIONS`) is exported for fixtures.
