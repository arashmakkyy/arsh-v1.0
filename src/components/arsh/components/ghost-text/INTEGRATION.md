# Ghost Text

An inline AI autocomplete where muted ghost text continues your sentence exactly at the caret and Tab turns it solid in place. Cmd+Right takes it one word at a time, Escape fades it away, and a calm chip shows the model behind it.

## When to use

- Long-form fields people write in product: pull request descriptions, emails, support replies, issue bodies, release notes, CRM notes.
- Short single-line fields where a likely completion saves typing, such as an email subject or a commit message.
- Anywhere you want AI help that stays out of the way until the person pauses, and never changes their text without an explicit key press.

## When not to use

- Use a chat-style prompt box that sends a message to an assistant instead for conversational input.
- Use code-suggestion for code diffs with accept and reject per hunk.
- Use a combobox or command menu when the person picks from a list of known options.
- Avoid it in fields with sensitive content (passwords, card numbers, health data) unless your model provider and data policy allow it.

## Installation

```bash
npx shadcn@latest add @arsh/ghost-text
```

Dependencies: `lucide-react`, `motion`, plus the `arsh-motion-tokens` and `arsh-brand-icons` registry items. The Arsh foundation tokens must be installed once in the host app.

## Usage

```tsx
import { GhostText } from "@/components/arsh/components/ghost-text";
import { ClaudeLogo } from "@/components/arsh/lib/brand-icons";

async function* suggest(text: string, signal: AbortSignal) {
  const response = await fetch("/api/autocomplete", {
    method: "POST",
    body: JSON.stringify({ text }),
    signal,
  });
  if (!response.ok || !response.body) throw new Error("Autocomplete is unavailable");
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    yield value;
  }
}

export function PullRequestDescription() {
  const [body, setBody] = useState("");
  return (
    <GhostText
      value={body}
      onValueChange={setBody}
      suggest={suggest}
      rows={6}
      placeholder="Describe what changed and why"
      label="Description"
      model={{ name: "Claude Haiku 5.5", mark: <ClaudeLogo size={12} /> }}
      onAccept={(text, mode) => track("autocomplete_accept", { mode, chars: text.length })}
    />
  );
}

// Single-line, uncontrolled, whole suggestions from a promise.
<GhostText multiline={false} aria-label="Subject" suggest={(text, signal) => api.complete(text, { signal })} />

// Flush inside your own card: the card owns the border and focus style.
<GhostText variant="plain" value={body} onValueChange={setBody} suggest={suggest} aria-label="Message" />

// With no props it plays the simulated pull request card.
<GhostText />
```

## API reference

### GhostText

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `suggest` | `(text: string, signal: AbortSignal) => string \| null \| Promise<string \| null> \| AsyncIterable<string>` | – | Continuation for the text before the caret. Return a string/promise for a whole suggestion, an async iterable to stream chunks, or `null` synchronously to skip without showing Thinking. A thrown error shows No suggestion with Retry. |
| `value` | `string` | – | Controlled text. Pair with `onValueChange`. |
| `defaultValue` | `string` | `""` | Starting text for an uncontrolled field. |
| `onValueChange` | `(value: string) => void` | – | Called on every edit and accepted suggestion or word. |
| `delay` | `number` | `450` | Milliseconds of pause before `suggest` is called. |
| `minLength` | `number` | `3` | Trimmed characters needed before suggestions start. |
| `multiline` | `boolean` | `true` | Growing textarea with footer row, or single-line input with inline chip. |
| `variant` | `"field" \| "plain"` | `"field"` | `field` draws its own border and focus ring; `plain` sits flush inside your card. |
| `rows` | `number` | `3` | Minimum visible lines (multi-line). |
| `maxRows` | `number` | `10` | Lines before the field stops growing and scrolls. |
| `placeholder` | `string` | – | Placeholder for the empty field. |
| `label` | `ReactNode` | – | Quiet row above the text; labels the field unless `aria-label` is set. Multi-line only. |
| `footer` | `ReactNode` | – | Start of the footer row (note, count, send button). Multi-line only. |
| `model` | `{ name: string; mark?: ReactNode }` | `{ name: "Autocomplete" }` | Model behind the suggestions; mark shows at 12px in every chip state. |
| `hint` | `boolean` | `true` | Shows the chip, key hints on wide fields, and the screen-reader key description. |
| `onAccept` | `(accepted: string, mode: "all" \| "word") => void` | – | Acceptance analytics hook. |
| `onDismiss` | `(suggestion: string) => void` | – | Called when Escape dismisses a suggestion. |
| `onStatusChange` | `(status: "idle" \| "loading" \| "ready" \| "error") => void` | – | Suggestion status changes. |
| `disabled` | `boolean` | `false` | Disables the field and stops suggestions. |
| `name, id, autoFocus, aria-label` | `string \| boolean` | – | Passed to the textarea or input. |
| `notice` | `string` | – | One-off screen-reader message joined to announcements. |
| `ref` | `Ref<GhostTextHandle>` | – | `focus()`, `acceptAll()`, `acceptWord()`, `dismiss()`, `request()`, `getState()`. |
| `className` | `string` | – | Class on the root element. |

### createDemoSuggest

Rule-based stand-in for a model, exported for prototypes and tests. Streams pull-request writing continuations in 3–6 word chunks after a short think, completes partial words from a small vocabulary, and fails with a timeout when the text contains the word `timeout`. `scriptedOnly` answers only the autoplay script's contexts.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Accepts the whole suggestion, caret stays at the end. With no suggestion, Tab moves focus as usual. |
| Cmd+Right / Ctrl+Right | Accepts the next word; Option/Alt+Right also work. |
| Escape | Dismisses the suggestion; otherwise left for a surrounding dialog. |
| Typing | Characters matching the ghost consume it in place; anything else clears it and re-asks after the next pause. |
| Arrows, click | Moving the caret away from the end clears the suggestion. |

## Accessibility

- Native textarea/input labelled by `aria-label` or the label row, described by a hidden sentence explaining Tab, Cmd/Ctrl+Right and Escape.
- Ghost text lives in an aria-hidden mirror, never read as content. A polite status region announces the finished suggestion, acceptance, dismissal, or failure.
- The chip is a button named per state (Accept suggestion, Retry suggestion), Tab-reachable only in the error state, and never steals focus.
- State is never color alone: Thinking, the Tab key cap with "to accept", Accepted with a check, No suggestion with an alert icon.
- On touch screens the chip reads Tap to accept.

## Motion

- Ghost text fades in chunk by chunk as it streams (opacity only); Escape and blur fade it out; typing a different character clears it at once.
- Accepting settles the text in place with no movement; the field height follows the text on a short tween and never bounces.
- Chip states crossfade in place; Thinking carries a calm pulse.
- Reduced motion removes fades, pulse and height tween, and the simulated preview plays once instead of looping.

## Responsive & RTL

- The field fills its container; text and ghost wrap identically at any width so the suggestion starts at the caret.
- Below 520px of field width the Cmd+Right and Escape hints step aside; the footer note truncates.
- Logical properties throughout: chip, hints and footer mirror in RTL, Latin text is bidi-isolated, and the dark accent is lightened for contrast.

## Notes for AI agents

- Use a fast, cheap model for `suggest`; people expect ghost text within about half a second of pausing. Cap output to a sentence or a short line.
- Prompt for a continuation only: no preamble, no repetition of the input, include a leading space when the text ends mid-sentence without one.
- Always pass `signal` to fetch; the component aborts on keystroke, caret move, blur and accept, and ignores late chunks.
- Return `null` synchronously for contexts you never want to complete, so no Thinking state flashes.
- Log `onAccept` and `onDismiss` to measure acceptance rate per model and prompt.
