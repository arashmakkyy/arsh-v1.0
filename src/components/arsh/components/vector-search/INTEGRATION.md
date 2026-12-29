# Vector Search

An animated vector search illustration. Documents drop onto a tilted embedding
plane as small pages and fold into points in their topic color, while a readout
beside the plane shows each one's title and vector. Similar documents land
close together, so dashed clusters fade up around each topic and the index
links every point to its nearest neighbours. Then the query is typed, embedded,
and lowered onto the plane on a thin stem. A search signal hops along the index
graph toward the query before a ring widens from it: each match it reaches gets
a halo, a line to the query, and a similarity score, and fills a ranked list
with the source of each document. Counters for embedded documents, links, and
hops update in sync, and a step bar with play and pause replays or jumps
between stages.

## When to use

- A feature section on semantic search, AI answers, or retrieval over a team's docs.
- Docs pages introducing embeddings, nearest neighbour search, or approximate indexes.

## When not to use

- Explaining keyword search with an inverted index.
- Showing an actual embedding projection — use a real scatter or cluster chart.

## Install

```bash
npx shadcn@latest add @arsh/vector-search
```

Installs the component source plus the `arsh-brand-icons` registry dependency
(real source marks for the ranked results) and the `lucide-react` npm package.

## Usage

```tsx
import { VectorSearch } from "@/components/arsh/vector-search";

export function RetrievalSection() {
  return (
    <VectorSearch
      topics={[{ name: "Billing" }, { name: "Access" }, { name: "Deploys" }]}
      documents={[
        { title: "Refund a charge", topic: 0 },
        { title: "Rotate an API key", topic: 1 },
        { title: "Roll back a deploy", topic: 2 },
      ]}
      query="How do I rotate a leaked API key?"
      k={3}
    />
  );
}
```

With no props it plays the built-in sample: 18 help articles across Billing,
Access, and Deploys.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `documents` | `VectorDocument[]` | 18 sample articles | Documents in the index (6–24). `topic` indexes into `topics`; `source.name` picks a real brand mark in the results; `x`/`y` place the point from -1 to 1. |
| `topics` | `VectorTopic[]` | Billing, Access, Deploys | Topics the documents cluster by (2–4), each with a dashed cluster and name chip. `color` overrides the series color. |
| `query` | `string` | `"How do I rotate a leaked API key?"` | Typed into the readout before it is embedded. |
| `queryAt` | `{ x: number; y: number }` | beside the second topic | Where the query lands on the plane, from -1 to 1. |
| `k` | `number` | `3` | Nearest documents returned (1–5). |
| `dimensions` | `number` | `1536` | Embedding size shown in the readout heading. |
| `labels` | `VectorSearchLabels` | English defaults | Stage names, counter names, readout/results headings, and the query chip. |
| `speed` | `number` | `1` | Pace multiplier; the story takes about 18 seconds at 1. `0` holds still. |
| `paused` | `boolean` | `false` | Holds the diagram still. |
| `controls` | `boolean` | `true` | Shows the step bar with play and pause. |
| `accent` | `string` | accent token | Color of the query, search path, ring, match lines, and score bars. |
| `label` | `string` | built from data | Accessible description of the diagram. |
| `caption` | `ReactNode` | – | Optional visible caption under the diagram. |
| `className` / `style` | `string` / `CSSProperties` | – | Applied to the root figure. |

## Notes for AI agents

- Rankings and scores are computed from the positions on the plane, so they
  always match the picture. To make a specific document the top match, list it
  first in its topic or pass `queryAt` near it.
- From 720px of container width the legend sits beside the plane; below it the
  legend drops under the plane. Logical properties throughout, so RTL mirrors
  cleanly with Latin titles kept in reading order.
- Reduced motion shows the answered still frame; the step bar still jumps
  between stages.
