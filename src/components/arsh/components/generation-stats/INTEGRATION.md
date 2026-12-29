# Generation Stats

A live stats strip for a streaming LLM response where time to first token, speed with a sparkline, output tokens and cost count up in tabular numerals beside the model's real mark, then settle and open into a latency and token cost breakdown.

## When to use

- Under assistant messages in a chat product that shows people what a response cost or how fast it was.
- Playgrounds, eval runners and internal dev panels comparing models on latency, throughput and cost.
- Admin or debugging views that inspect a single request's token usage and cache hit rate.

## When not to use

- Use context-window to show how much of a model's context a conversation has used.
- Use a chart or table for spend across many requests or days; this strip describes one response.
- Use agent-status for a long running agent with steps; this measures one model call.

## Installation

```bash
npx shadcn@latest add @arsh/generation-stats
```

Installs the component plus the shared brand-icons and motion-tokens bootstrap items. Requires the Arsh foundation tokens in the host app.

## Usage

```tsx
import { GenerationStats } from "@/components/arsh/components/generation-stats";

export function MessageStats({ run }) {
  return (
    <GenerationStats
      variant="inline"
      model={{ name: "Claude Sonnet 5.5", provider: "anthropic", id: "claude-sonnet-5-5" }}
      status={run.status}
      startedAt={run.startedAt}
      usage={{
        inputTokens: run.usage.input_tokens + run.usage.cache_read_input_tokens,
        cachedTokens: run.usage.cache_read_input_tokens,
        outputTokens: run.outputTokens,
        ttftMs: run.ttftMs,
        durationMs: run.durationMs,
      }}
      pricing={{ input: 3, cachedInput: 0.3, output: 15 }}
      error={run.error}
      onRetry={() => run.retry()}
    />
  );
}

// A dev panel card with the breakdown open.
<GenerationStats model={model} status="done" usage={usage} pricing={pricing} defaultExpanded />

// With no props it plays the sample runs.
<GenerationStats />
```

## API reference

### GenerationStats

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `status` | `"idle" \| "waiting" \| "streaming" \| "done" \| "stopped" \| "error"` | – | Where the response is. Leave it out to play the built-in sample runs. |
| `model` | `{ name: string; provider: GenerationProvider; id?: string }` | – | The model that answered. `provider` picks the real mark: `"anthropic"`, `"openai"`, `"google"`, `"xai"`, `"mistral"`, `"deepseek"`, `"meta"` or `"qwen"`. `id` goes into the copied JSON. |
| `startedAt` | `number` | – | Epoch ms when the request was sent; live counters run from here. |
| `usage` | `GenerationUsage` | `{}` | `inputTokens` (cached included), `cachedTokens`, `outputTokens`, `reasoningTokens`, `ttftMs`, `durationMs`, `tokensPerSecond`, `costUsd`. Speed and cost are derived unless passed. |
| `pricing` | `{ input: number; cachedInput?: number; output: number }` | – | USD per million tokens. Reasoning bills at the output rate; `cachedInput` defaults to the input rate. |
| `speedSamples` | `number[]` | – | Tok/s readings, oldest first, for the sparkline. Sampled internally every 160ms while streaming when omitted. |
| `error` | `string` | – | Reason shown in the error row when `status` is `"error"`. |
| `onRetry` | `() => void` | – | Shows Retry in the error row. |
| `variant` | `"card" \| "inline"` | `"card"` | Bordered strip, or one quiet wrapping line for under a chat message. |
| `expanded` / `defaultExpanded` / `onExpandedChange` | `boolean` | `false` | Controls the breakdown. |
| `note` | `ReactNode` | – | Footnote under the breakdown. |
| `className` | `string` | – | Class on the root element. |

### useGenerationSimulation

The simulated stream behind the preview, exported for prototypes and tests. Returns `{ frame, cueOpen, retry, next }`. Options: `runs` (default `generationSampleRuns`), `active`, `hold`, `loop`. A run with `failAtTokens` fails there once and succeeds when retried. Nothing is sent anywhere.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves to Details, then Retry when a response failed, then the copy button inside an open breakdown. |
| Enter, Space | Opens or closes the breakdown, retries, or copies the stats as JSON. |

## Accessibility

- The strip is a group named after the model ("Claude Sonnet 5.5 stats"); the four stats are a description list.
- Details is a button with `aria-expanded` and `aria-controls`; at narrow widths it becomes an icon button keeping the name Show/Hide details.
- A polite status region announces settled outcomes, failures and stops, never the live counts.
- Status never relies on color: a spinner, drawn check, alert or square sits next to a word. The latency bar is decorative; its values are listed in text.
- The breakdown is a real table with column and row headers and a caption.

## Motion

- Numbers glide toward each new value in about 100ms with tabular numerals; a drop cuts straight to the new value.
- The sparkline adds a smoothed reading every 160ms and compresses to keep the whole run's shape.
- The breakdown and error row open on a 260ms critically damped height transition with a fade. Nothing bounces.
- The preview loop pauses off screen and holds on a settled run while the breakdown is open.
- Reduced motion shows final values at once and drops the spinner, check drawing and height springs.

## Responsive & RTL

- The card's four cells sit in one row above 600px of container width and in a two-by-two grid below it.
- Below 440px Details becomes an icon button, the Rate column hides, the card chrome drops away, and the model name truncates rather than wrapping.
- The inline variant wraps onto a second line on phones; the breakdown spans the full width under it.
- Layout uses logical properties throughout; Latin model names and numbers are bidi-isolated so punctuation trails correctly in RTL.

## Notes for AI agents

- Wire it to the stream you already have: `startedAt` when the request leaves, `"waiting"` until the first chunk, `"streaming"` while adding to `outputTokens`, then `"done"` with `durationMs`.
- Map provider usage fields: Anthropic `input_tokens` plus `cache_read_input_tokens` is `inputTokens`; OpenAI `prompt_tokens` and `prompt_tokens_details.cached_tokens` map the same way, and `completion_tokens_details.reasoning_tokens` is `reasoningTokens`.
- Pass pricing from your own config, or pass `usage.costUsd` and leave pricing out; the Rate column then hides.
- Keep the model name as people know it and put the API id in `model.id`.
- Provider marks are the real logos from the shared `arsh-brand-icons` library (Claude, OpenAI, Gemini, Grok, Mistral, DeepSeek, Meta, Qwen).
