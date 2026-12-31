# Model Arena

A blind side by side model comparison in one card: send one prompt to two models, watch both answers stream at the same pace, vote for the better one, then reveal which model wrote each.

## When to use

- Blind human preference tests between two models on the same prompt, such as an internal bake-off before switching providers.
- Prompt or model evaluation tools where people should judge answers without knowing which model wrote them.
- Showing latency, speed and cost differences between two models live, side by side, on a real prompt.

## When not to use

- Use model-picker to let someone choose one model for their own chat; this block compares answers, it does not set a default.
- Use eval-suite to score many prompts automatically against expected outputs rather than collecting one human vote at a time.
- Use model-router to explain or configure automatic routing between models.
- Use ai-chat for a single ongoing conversation with one model.

## Installation

```bash
npx shadcn@latest add @arsh/model-arena
```

Installs the block plus the `arsh-brand-icons` and `arsh-motion-tokens` registry dependencies. Requires the Arsh foundation tokens (`foundation.css`) in the host app.

## Usage

```tsx
import { ModelArena, ArenaRunError } from "@/components/arsh/blocks/model-arena";

// Stream each model through your own endpoint. Yield text as it arrives.
async function* run(model, prompt, signal) {
  const response = await fetch("/api/arena", { method: "POST", body: JSON.stringify({ model: model.id, prompt }), signal });
  if (!response.ok) throw new ArenaRunError(response.status === 429 ? "Rate limited. Try again in a moment." : "The model did not respond.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    yield decoder.decode(value, { stream: true });
  }
}

export function Arena() {
  return <ModelArena run={run} onVote={vote => saveVote(vote)} />;
}
```

With no props it plays scripted sample answers and says so in its live region.

## API reference

### ModelArena

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `contestants` | `ArenaModel[]` | `arenaModels` | The pool each round draws its blind pair from. An ArenaModel has id, name, optional shortName for tabs, provider, an optional mark component, price { input, output } in US dollars per million tokens, and an optional color for its leaderboard bar (a series token such as var(--series-2)). |
| `prompts` | `ArenaPrompt[]` | `arenaPrompts` | Sample prompts shown as chips under the field, each { id, label, text }. The first one prefills the field, a chip fills and runs its prompt, and Next round moves to the next one. |
| `run` | `(model, prompt, signal) => AsyncIterable<ArenaStreamEvent>` | – | Streams one model's answer. Yield text deltas as strings, or objects { text?, inputTokens?, outputTokens? } to report usage; without usage, output tokens are estimated at four characters per token. Throw to fail the pane; throw an ArenaRunError with { retryable: false } to hide the retry. |
| `onVote` | `(vote: ArenaVote) => void` | – | Called once per vote with { round, prompt, models, choice, winner, metrics }. Each metrics entry carries ttftMs, tokensPerSecond, totalMs, outputTokens and costUsd. |
| `defaultBlind` | `boolean` | `true` | Hides model names and marks until a vote. The Blind switch flips it at any time. |
| `autoStart` | `boolean` | `true without run, false with run` | Runs the first round once the card scrolls into view. |
| `initialStandings` | `Record<string, { wins, ties, losses }>` | – | Starting records per model id. Without it the leaderboard counts this session's votes from zero. |
| `className` | `string` | – | Class on the root element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through Leaderboard, the Blind switch, the prompt field, Run, the sample chips, each answer, Retry where shown, and the vote buttons or Next round. |
| Enter | In the prompt field, runs the prompt. While answering, Run becomes Stop. |
| Command Enter / Ctrl Enter | Runs the prompt from the field. |
| Escape | Stops a run in progress from the prompt row, and closes the leaderboard popover. |
| Arrow left / Arrow right, Home, End | On the narrow layout's answer tabs, moves between model A and model B. |

## Accessibility

- Each pane is a labelled region; its answer is a focusable scroll region marked aria-busy while it streams.
- In blind mode no model name or mark reaches the page or the accessibility tree until the vote.
- Every status pairs an icon with a word: Thinking, Writing, Done, Finished first, Stopped, Failed.
- A polite status region narrates the round, the first finisher, voting, the result, and leaderboard resets.
- On narrow containers the panes use tab semantics with aria-selected tabs.
- Leaderboard rows read their rank and win rate as text; the bars are hidden from assistive technology.

## Motion

- Answers stream in word chunks at the same pace in both panes; each answer follows its stream until the reader scrolls up.
- The reveal crossfades the brand mark and name in where the letter stood; status words swap the same way.
- Working statuses pulse; speed and cost update live on tabular digits.
- Opening the leaderboard after a vote replays the reorder on a critically damped spring while bars scale in each model's series color.
- Reduced motion keeps every state and announcement but shows answers without streaming animation.

## Responsive & RTL

- The card is up to 800px wide. From 560px container width the panes sit side by side; below that they become two tabs showing both statuses.
- Each answer scrolls inside a fixed height, so the card never grows while text streams. Code blocks scroll sideways inside the pane.
- Below 480px the Leaderboard button collapses to its icon, the shortcut hint hides, and the vote buttons form a two by two grid.
- Logical properties throughout; model names and metrics are bidi-isolated so Latin text keeps its order in RTL.

## Notes for AI agents

- Pass `run` to stream real models; yield as soon as text arrives rather than buffering, since timing is measured from your stream.
- Report provider usage by yielding { inputTokens, outputTokens } for exact cost.
- Persist votes in `onVote`; pass `initialStandings` to show records from earlier sessions. A tie counts as half a win and Both bad counts as a loss for each model.
- Give each model a color from --series-1 to --series-4 so providers read as families on the leaderboard.
- Model names and prices in the default pool are sample content, not endorsements or published benchmarks.
