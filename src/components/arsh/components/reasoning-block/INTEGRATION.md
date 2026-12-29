# Reasoning Block

The collapsible thinking block of an AI reply. While the model thinks, a
shimmering "Thinking" label counts the seconds and the latest reasoning
streams under it in muted text, two lines tall. When it finishes it collapses
to "Thought for 7s" with a chevron; opening it shows the full reasoning as
steps with headings on a quiet rail. With no props it plays a simulated
Claude session on a loop.

## When to use

- Showing a reasoning model's thinking above its answer in a chat or agent transcript.
- Letting people audit why an assistant reached a recommendation without crowding the reply.
- Restoring past messages where the reasoning should stay folded with its original thinking time.

## When not to use

- Tool or function calls with inputs and outputs: use a tool-call row.
- A multi-step agent plan with checkable tasks: use an agent plan.
- A one-line busy indicator with no reasoning to show: use a text shimmer on its own.

## Install

```bash
npx shadcn@latest add @arsh-pro/reasoning-block
```

Dependencies: `lucide-react`, `motion`, plus the `arsh-brand-icons` and
`arsh-motion-tokens` registry items. The host installs the Arsh foundation
tokens once.

## Usage

```tsx
import { ReasoningBlock } from "@/components/arsh/reasoning-block";

// While streaming: pass the growing text, then flip status when the answer starts.
<ReasoningBlock
  reasoning={thinkingText}
  status={done ? "done" : "thinking"}
  onStop={() => controller.abort()}
/>

// A finished message from history.
<ReasoningBlock reasoning={message.reasoning} status="done" seconds={message.thinkingSeconds} />
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `reasoning` | `string \| ReasoningStep[]` | – | The reasoning so far. Pass the growing string while the model streams: blank lines split paragraphs, and a line written as **Heading** or ## Heading starts a new step (a half-streamed heading never shows raw asterisks). Or pass `{ title?, text }[]` steps. |
| `status` | `"thinking" \| "done" \| "stopped" \| "error"` | `"done"` when reasoning is passed | thinking shimmers the label, counts seconds and streams the latest line; done collapses to "Thought for 7s"; stopped reads "Stopped after 4s"; error shows an alert icon with "Interrupted" and the reason inside. |
| `seconds` | `number` | – | Seconds spent thinking, shown as 7s or 1m 12s. Left out, the block measures from the moment status turns thinking. Done without a measurement reads "Thought process". |
| `model` | `{ name: string; mark?: ReactNode }` | `{ name: "Claude Opus 5.5" }` | Who is thinking. The name labels the block for assistive technology; the mark is an 18px glyph at the start and defaults to the Claude mark in its brand color. |
| `open` | `boolean` | – | Controls whether the full reasoning shows. Pair with `onOpenChange`. |
| `defaultOpen` | `boolean` | `false` | Opens the full reasoning on first render. |
| `onOpenChange` | `(open: boolean) => void` | – | Called when the header is pressed. |
| `onStop` | `() => void` | – | Shows a compact Stop action while thinking. Abort your request, then set status to stopped. |
| `onRetry` | `() => void` | – | Shows Retry in the header when status is error. |
| `error` | `string` | – | The reason shown at the end of the reasoning when status is error. |
| `variant` | `"card" \| "plain"` | `"card"` | card draws a quiet bordered surface; plain drops the border and padding so the block sits flush inside a message bubble. |
| `labels` | `ReasoningLabels` | English defaults | Overrides for the visible strings (thinking, interrupted, stop, retry, copy, …) for localization. |
| `className` | `string` | – | Class on the root. |

Also exported: `parseReasoning(reasoning)` (the parser the block uses, for
tests or a step count elsewhere) and `ClaudeMark` (`title`, `mono` props;
mono draws with currentColor instead of the brand color).

## Notes for AI agents

- Use it above the answer in an assistant message whenever the model streams
  reasoning. Feed it the raw thinking text and switch status to done as soon
  as answer tokens start.
- Do not pass `seconds` while streaming unless your server measures it; the
  block counts by itself and freezes the value when status leaves thinking.
  Store that number with the message so history shows the same "Thought for 7s".
- Keep reasoning out of the answer text. For tool calls made during
  reasoning, render tool-call rows after the block instead of inside it.
- Use `variant="plain"` inside a message bubble that already has its own
  surface, so you never nest cards.
- Swap the mark for another provider by passing `model={{ name, mark }}` with
  an 18px SVG (real brand marks live in `arsh-brand-icons`).

## Accessibility

- The header is a real button with `aria-expanded` and `aria-controls`; its
  name is the visible label, such as "Thought for 7s". Tab moves to the
  header, then to Stop or Retry when shown, then to Copy reasoning inside the
  open block. Enter / Space toggles.
- A polite live region announces status changes only (thinking, thought for
  7 seconds, stopped, interrupted), never each streamed chunk or second.
- The two-line live preview is `aria-hidden` because the same text is in the
  full reasoning region, which carries `aria-busy` while streaming.
- Status is never color alone: errors pair an alert icon with the label, and
  the footer pairs a check, square or alert with Done, Stopped or the reason.
- The no-props preview says "Simulated, nothing was sent to a model" to
  assistive technology.

## Motion & responsive

- Streamed chunks fade in once over 140ms; the live preview glides up with a
  bounce-free spring when a line wraps, staying two lines at every width.
- Label swaps crossfade (out 100ms, in 160ms with a 2px rise); the seconds
  counter rolls in tabular numerals inside a reserved width. Stop and Retry
  overflow the fixed header row, so the header never shifts.
- Opening, closing and the preview collapsing animate measured height with
  one critically damped spring (0.26s). The shimmer and the self-playing
  loop pause off screen and in background tabs. Reduced motion keeps every
  end state and drops the shimmer, glide and chunk fades.
- Fills its container from 320px up; the header never wraps and long labels
  truncate. Paragraphs wrap with `text-wrap: pretty` and break long
  identifiers. Fully logical RTL: the rail, chevron and actions mirror, and
  Latin reasoning text is bidi-isolated.
