# AI composer

The prompt box at the bottom of an AI app: files upload in place, / opens commands, @ inserts mentions, a model and effort menu sits in the toolbar, and the send button turns into a stop control ringed by the reply's progress.

## When to use

- The prompt box of an assistant, a coding agent or an in-product AI feature where people attach files, mention docs and pick a model.
- A new chat screen that should open on a greeting and suggestions, then show the first exchange.
- Any place that needs a streaming send and stop control with honest progress and keyboard first commands.

## When not to use

- A full conversation with history, message actions and a sidebar of chats — use an AI chat block.
- Rewriting a selection inside a document instead of chatting about it — use an inline edit block.
- Speech as the main input with a spoken reply — use a voice agent block.
- Comparing and choosing models rather than sending a prompt — use a model picker.

## Installation

```bash
npx shadcn@latest add @arsh/ai-composer
```

Installs the block source plus the `arsh-brand-icons` and `arsh-motion-tokens` registry dependencies (real model and app marks, shared motion presets). The shared Arsh foundation tokens must already be present in the host app. Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.

## Usage

```tsx
import { AiComposer, type ComposerMessage } from "@/components/arsh/blocks/ai-composer";

async function* streamReply(message: ComposerMessage, signal: AbortSignal) {
  const response = await fetch("/api/chat", {
    method: "POST",
    body: JSON.stringify({
      text: message.text,
      model: message.model,
      effort: message.effort,
      webSearch: message.webSearch,
      thinking: message.thinking,
    }),
    signal,
  });
  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    yield value;
  }
}

export function Assistant() {
  return (
    <AiComposer
      greeting="How can I help with checkout?"
      onSend={(message, { signal }) => streamReply(message, signal)}
    />
  );
}
```

Pass `onSend(message, { signal })` and return an async iterable of text deltas; the block handles the fast streamed reveal, Stop (it aborts the signal), Retry and the progress ring. The message carries the text, mention and command tokens, attachments with their File, model, effort, webSearch and thinking. Without `onSend` it plays simulated replies and says so in its status region.

## API reference

### AiComposer

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onSend` | `(message: ComposerMessage, options: { signal: AbortSignal }) => void \| Promise<void> \| AsyncIterable<string>` | – | Called with every sent message: { text, tokens, attachments, files, model, effort, webSearch, thinking }. Return an async iterable of text deltas to stream a real reply into the thread; Stop aborts `signal`. |
| `greeting` | `string` | `"What should we work on?"` | Display heading of the new chat state, set in Geist. |
| `suggestions` | `Suggestion[]` | `sampleSuggestions` | Up to three starters under the composer, each { id, label, prompt, icon? } with icon "summary", "draft" or "bug". Choosing one fills the composer; known commands and mentions in the prompt become tokens. |
| `models` | `ComposerModel[]` | `sampleModels` | Models in the model menu, each { id, name, short, note, mark, defaultEffort } with mark "claude", "openai" or "gemini". The chip shows `short`; the menu shows `name` and `note`. |
| `defaultModel` | `string` | – | Id of the model selected at first. Defaults to the first model, Claude Opus 5.5 in the sample. |
| `placeholder` | `string` | `"Ask anything, / for commands, @ to add context"` | Placeholder of the empty textarea. |
| `maxLength` | `number` | `4000` | Character limit. A ring counter appears at 80 percent, turns to the warning color at 95 percent, and sending stops above the limit. |
| `labels` | `Partial<AiComposerLabels>` | English defaults | Override any user-facing string, including status announcements. |
| `className` | `string` | – | Class on the root element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter | Sends the message. With the command or mention list open, inserts the highlighted option instead. |
| Shift + Enter | Adds a new line. The field grows to about eight lines, then scrolls. |
| / | At the start of a line, opens the command list: /summarize, /translate, /explain and /fix. |
| @ | After a space or at the start, opens the files and docs list. The choice is inserted as one atomic token. |
| Arrow up / Arrow down | Moves through the command or mention list while it is open; the textarea keeps focus. |
| Tab | Inserts the highlighted command or mention while the list is open; otherwise moves through the toolbar controls. |
| Escape | Closes the command or mention list, cancels dictation, or stops a running reply, in that order. |
| Backspace / Delete | Next to a token, removes the whole token at once. Arrow keys hop over a token instead of entering it. |
| Arrow left / Arrow right | In the model menu, moves along the effort row. Up and down move through the models. |

## Accessibility

- The textarea is labeled Message and described by a hidden hint for Enter, Shift Enter, / and @. While a list is open it points at it with aria-controls and aria-activedescendant, and the list is a listbox of options grouped into Files and Docs.
- Tokens are drawn by a mirror under a transparent textarea, so the field stays a real textarea for screen readers, spellcheck, undo and IME input.
- The send button changes its accessible name with its state: Send message, Send after uploads finish, Send with the message over the limit, and Stop generating. It stays focusable while it cannot send and reports aria-disabled.
- Web search, Extended thinking and the mic are toggle buttons with aria-pressed; on state also shows in the accent fill and a tooltip, never color alone.
- Attachment chips name their remove control after the file, and a running upload's control reads Cancel upload. A failed file shows an icon and a short reason.
- A polite status region reports what happened: uploads finished, a long paste added as an attachment, the model and effort chosen, sent with a simulated reply, reply finished or stopped, and that dictation and the Drive, GitHub and screenshot actions are simulated.
- Menus come from Radix with focus moved in and returned on close; after picking an attach action focus returns to the textarea.
- Pointer focus draws no ring; keyboard focus shows the shared focus ring.

## Motion

- The send arrow lifts out and a stop square scales in on the snappy spring; a thin accent arc around the button fills with the reply, then fades as the button turns back into an arrow the moment the stream ends.
- Replies stream in chunks of whole words every 34ms on an animation frame clock, about 80 words a second, with catch-up when a live stream runs ahead. Settled text is static.
- A short Thinking shimmer covers the moment before the first token; with Extended thinking or Web search on, those steps shimmer instead and settle into Thought for 1s or Searched 6 sites.
- The sent message lifts into its bubble on the snappy spring while the composer docks to the bottom.
- Attachment chips scale in, their ring fills with the upload, and a check pops in before handing over to the remove control.
- Reduced motion keeps every state and announcement but drops travel: chunks appear without a fade, the waveform holds still, and panels change at once.

## Responsive & RTL

- The block is a container: below 680px the tool chips fold into icon buttons with tooltips, below 560px the effort label leaves the model chip and suggestions stack full width, and below 400px the model chip keeps only its mark and the counter keeps only its ring.
- At 320px every control stays in one toolbar row and attachment chips scroll sideways in their own row.
- The command and mention list sits above the line being typed and stays inside the composer's width.
- Layout uses logical properties throughout; Latin model names, tokens and counts are bidi-isolated so RTL mirrors cleanly with correct Latin order.

## Notes for AI agents

- Wire `onSend` to your model endpoint and return an async iterable of text deltas; the block handles the reveal clock, Stop (through the AbortSignal), Retry and the progress ring. Throwing inside the iterable shows an error line under the reply.
- The message carries `tokens` (the commands and mentions in the text) and `attachments` (with the real File for picked, dropped or pasted files, and the pasted text for pasted chips), so the server can resolve context without parsing the text.
- Uploads, Google Drive, GitHub, screenshots and dictation are simulated in the preview. Replace the actions in use-attachments.ts with your own upload and picker calls; the chip model (status uploading, done, ready or error with progress) stays the same.
- Use only current models in `models`. The sample lists Claude Opus 5.5, Sonnet 5.5, Haiku 5.5, GPT-6.1 Sol and Gemini 4 Argon with their real marks.
- Keep the stage minimal. For a full thread with history, branching and message actions, use an AI chat block and reuse this composer inside it.
