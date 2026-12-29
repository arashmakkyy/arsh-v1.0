# Prompt cache

An animated explainer for prompt caching: the shared prefix of each request is cached once, later requests read it back, and the cost and time saved add up.

## When to use

- A docs page or blog post that explains why a stable prefix makes repeat requests cheaper and faster.
- A pricing or usage page that shows how cache reads, writes and the time to live affect cost.
- Developer onboarding for an AI product where prompt order and cache breakpoints matter.

## When not to use

- Use context-window to show how much of a model's window a conversation fills and when it compacts.
- Use llm-cost-calculator to compare model prices across a workload.
- Use a real chart of cache hit rate over time for production analytics; this is a teaching illustration with a simulated clock.

## Installation

```bash
npx shadcn@latest add @arsh/prompt-cache
```

The item installs its source files plus the `arsh-brand-icons` and `arsh-motion-tokens` bootstrap items. The Arsh foundation tokens (`foundation.css`) must already be present in the host app.

## Usage

```tsx
import { PromptCache } from "@/components/arsh/prompt-cache";

export function CachingSection() {
  return (
    <PromptCache
      segments={[
        { id: "tools", label: "Tools", tokens: 3_800 },
        { id: "system", label: "System prompt", tokens: 2_400 },
        { id: "documents", label: "Documents", tokens: 36_200 },
        { id: "conversation", label: "Conversation", tokens: 6_000 },
      ]}
      requests={[
        { message: "Which refunds are still pending this week?", tokens: 180 },
        { message: "Draft a reply to Northwind about their late refund", tokens: 240, gap: 42 },
        { message: "Summarize ticket 48213 and the attached invoice", tokens: 410, gap: 35 },
        { message: "Which customers asked about SSO in October?", tokens: 150, gap: 51 },
      ]}
      onRequest={(result) => console.log(result.kind, result.cost)}
    />
  );
}
```

With no props it plays the sample round above against Claude Sonnet 5.5 sample prices.

## API reference

### PromptCache

Four requests stack over time, each a bar of the same prefix segments plus its own new message. The first request processes every segment in one steady sweep, then the prefix lifts out of the bar and travels into a cache panel where a time to live ring fills. Later requests light their matching prefix as a cache hit, only the new message is processed, and their processed tokens, input cost and first token roll down from the row above. The change toggle edits one segment: the next request matches the cache only up to it, shows a break marker there, and rewrites the rest. When no requests arrive, the ring drains on an accelerated clock and the cache expires. Totals roll into a summary of input cost saved and first token speedup.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `segments` | `{ id: string; label: string; tokens: number; color?: string }[]` | Tools 3.8K, System prompt 2.4K, Documents 36.2K, Conversation 6K | The stable prefix in prompt order; put what changes least first. Colors default to the chart series tokens. Bar widths use a square root scale; the legend shows real counts. |
| `requests` | `{ message?: string; tokens: number; gap?: number }[]` | Four support questions, 150–410 tokens, 35–51 seconds apart | One to four requests per round. `tokens` is the new message; `gap` is simulated seconds since the previous request. |
| `model` | `{ name: string; mark?: ReactNode; inputPrice: number; cacheWritePrice: number; cacheReadPrice: number }` | Claude Sonnet 5.5: $2.00 / $2.50 / $0.20 | Model line in the header and the prices behind every cost, in dollars per million input tokens. |
| `ttl` | `number` | `300` | Seconds the cache lives after its last use. Every hit refreshes it. |
| `changeSegment` | `string \| null` | `"system"` | Id of the segment the change toggle edits. Pass `null` to hide it. |
| `autoPlay` | `boolean` | `true` | Plays on its own while in view. With reduced motion it opens on a finished round. |
| `loop` | `boolean` | `true` | After a round the cache idles, expires and the story starts over. |
| `speed` | `number` | `1` | Multiplies the pace of the clock and every animation. `0` holds still. |
| `firstToken` | `(tokens: { processed: number; cached: number }) => number` | `0.42 + processed / 40000 + cached / 500000` | Seconds to the first output token for a prompt. |
| `onRequest` | `(result: PromptCacheResult) => void` | – | Called when a request finishes, with kind, breakAt, token counts, costs and first-token times. |
| `onExpire` | `() => void` | – | Called when the cache expires. |
| `messageLabel` | `string` | `"New message"` | Legend label for the suffix at the end of each prompt. |
| `title` | `string` | `"Prompt cache"` | Heading of the card, also used in its accessible name. |
| `labels` | `Partial<PromptCacheLabels>` | English | Overrides for the chrome strings (statuses, headings, controls). |
| `className` | `string` | – | Extra class on the root section. |
| `style` | `CSSProperties` | – | Inline styles on the root section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through play or pause, send the next request, reset, and the change toggle. |
| Enter, Space | Plays or pauses, sends the next request, resets, or arms and disarms the edit. |

## Accessibility

- The card is a section named for the title and marked as a simulation with sample prices.
- Each request is a list item with a sentence giving its time, message, outcome, tokens read from the cache, tokens processed, input cost and time to first token; bars and rolling numbers are hidden from assistive technology.
- Requests sent with the step button, the edit toggle, pausing and reset are announced in a polite live region. Autoplay stays silent.
- Outcomes are never color alone: every status pairs an icon with a label (Cache write, Cache hit, Partial hit), cached and processed fills differ in fill and outline, and the cache status is written out (Empty, Writing, Reading, Expires in 4:52, Expired).
- The change toggle is a button with `aria-pressed`. Icon buttons have names and tooltips.

## Motion

- One requestAnimationFrame clock drives the story and runs only while playing or stepping, in a visible tab. The ring and countdown are written straight to the DOM.
- Processing is one linear sweep across the segments that need it. A cache hit fades the prefix to its cached fill while a band of each segment's color passes once across it.
- A write carries the new part of the prompt from the row into the cache on a 460ms ease out; the ring refills and drains as simulated time passes.
- A changed segment raises a warning line where matching stops; the cache drops everything after it before the rewrite lands.
- Numbers roll from the row above. Pausing freezes the clock. Reduced motion opens on a finished round and changes values at once; play and step still work.

## Responsive & RTL

- From 660px of container width the cache panel sits beside the requests; below it the panel moves above them as a strip, so the flight still travels from the row into the cache.
- Below 480px each request takes three lines (label and status, the bar, then its three numbers under shared column headings), the stats stack, and the card goes borderless.
- Layout uses logical properties throughout: in `dir="rtl"` the bars, panel, controls and flight mirror, and Latin figures stay bidi-isolated.

## Notes for AI agents

- Use it to explain prompt caching on a pricing page, in API docs, or inside a usage dashboard next to real cache hit numbers.
- Keep segment order realistic: content that rarely changes first (tools, system prompt), then documents, then the conversation. Prefix matching stops at the first difference, which the toggle demonstrates.
- Pass the real prices of the model you show; the defaults are sample prices with reads at 0.1x and five-minute writes at 1.25x the input price.
- Costs, savings and speedups are computed from the props, never typed in. The first request costs more than an uncached one because of the write, and the summary says so until the hits pay it back.
- Latency numbers are illustrative unless you pass `firstToken` with your own measurements.
