# AI inline edit

A document you edit with AI in place: select text, open a compact prompt, watch the rewrite stream in as a word diff, accept each change, and Tab through ghost text.

## When to use

- Rewriting a selection: shorten, clarify, change tone or fix grammar in place.
- Inline autocomplete while writing documents or messages.
- Any AI suggestion that should be reviewed as a diff before it lands.

## When not to use

- Rich formatting such as headings, lists or links; the block edits plain paragraphs.
- Asking questions about a page; use an AI side panel block.
- A single prompt box without a document; use an AI composer block.

## Installation

```bash
npx shadcn@latest add @arsh/ai-inline-edit
```

Installs the block source plus the `arsh-motion-tokens` registry dependency (shared motion presets). The shared Arsh foundation tokens must already be present in the host app. Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.

## Usage

```tsx
import { AiInlineEdit } from "@/components/arsh/blocks/ai-inline-edit";

export function Notes() {
  return (
    <AiInlineEdit
      defaultDocument={{ title: "Launch plan", paragraphs: ["We ship in October."] }}
      onRequestEdit={async function* (request, signal) {
        const res = await fetch("/api/rewrite", {
          method: "POST",
          body: JSON.stringify(request),
          signal,
        });
        const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
        for (;;) {
          const { value, done } = await reader.read();
          if (done) return;
          yield value;
        }
      }}
      onSuggest={(request, signal) =>
        fetch("/api/complete", { method: "POST", body: JSON.stringify(request), signal }).then(
          (r) => r.json(),
        )
      }
      onChange={saveDocument}
    />
  );
}
```

Without callbacks the block runs scripted sample edits and completions, so the preview works with no backend.

## API reference

### AiInlineEdit

Select text and a small Edit bubble appears; Cmd or Ctrl + K opens a compact prompt anchored under the selection with quick actions and a free instruction. The rewrite streams in as an inline word diff: deletions strike through as the stream passes them, insertions develop in highlighted, and text the model has not reached yet waits dimmed. Review each change from its own mini toolbar or all at once, then undo. At the end of a paragraph, ghost text suggests how to continue and Tab accepts it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultDocument` | `EditorDocument` | sample launch plan | Title and plain text paragraphs to start from. |
| `onRequestEdit` | `(request: EditRequest, signal: AbortSignal) => AsyncIterable<string> \| Promise<string>` | scripted | Returns replacement text for the selection as streamed deltas or one string. The request carries the text, instruction, quick action id, surrounding text and paragraph index. Stop aborts signal. |
| `onSuggest` | `(request: CompletionRequest, signal: AbortSignal) => Promise<string \| null>` | scripted | Returns ghost text to continue a paragraph from the caret, or null. Called after a short pause with the caret at the end of a paragraph; typing or moving on aborts it. |
| `actions` | `QuickAction[]` | Shorten, Make clearer, Friendlier tone, More formal, Fix grammar | Quick actions in the prompt, each with an id, label and the instruction it sends. |
| `onChange` | `(document: EditorDocument) => void` | – | Called after typing settles, an edit is applied, a completion is accepted, or undo and redo move. |
| `author` | `{ name: string; photo?: string }` | Chloe Nguyen | The person shown in the header. Without a photo a glossy portrait orb is drawn. |
| `labels` | `Partial<AiInlineEditLabels>` | English | Override any UI string for localisation. |
| `className` | `string` | – | Class on the root element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Cmd/Ctrl + K | Opens the prompt on the selection, grown to whole words. With no selection it takes the sentence around the caret. Pressing it again closes the prompt. |
| Arrow Up / Arrow Down, Enter | In the prompt, move through the quick actions and run one. With text typed, the first option sends it as a free instruction. |
| Escape | Closes the prompt and restores the selection, stops a streaming edit, rejects all changes in review, or dismisses ghost text. |
| Tab | Accepts ghost text at the caret. In review, moves between changes. |
| Enter / Backspace | On a focused change, accepts or rejects it and moves to the next one. |
| Cmd/Ctrl + Enter | Accepts all remaining changes. |
| Cmd/Ctrl + Z, Shift + Cmd/Ctrl + Z | Undo and redo AI edits when focus is outside the text; while typing, the browser's own undo applies. |
| Enter, Backspace at a paragraph start | Split a paragraph at the caret, or join it with the one above. |

## Accessibility

- The editor is a labelled region; each paragraph is a native contenteditable, so caret movement, selection and screen reader editing work as usual.
- The prompt is a labelled dialog with a combobox input and a listbox of actions using aria-activedescendant.
- Each change in review is a focusable group named with what it does, such as Change "very careful" to "carefully", with Enter and Backspace to decide.
- Ghost text is aria-hidden and never part of the paragraph's text; the footer names the keys to accept or dismiss it.
- Streaming, review and applied states are announced with role status; failures use role alert with Try again. Deletions and insertions pair color with strike through and highlight.
- The block claims Cmd/Ctrl + K only while focus is inside it, so an app wide command menu still works elsewhere.

## Motion

- One floating layer carries the whole edit: it opens under the selection, morphs its position on the smooth spring from prompt to a Stop status bar to the review bar to an Applied receipt, and follows the diff as it grows.
- The rewrite is paced like any stream: buffered, drained on a frame loop that tracks the arrival rate, snapped to whole words. Inserted words develop in with opacity and a small blur that clears; deleted words have their strike drawn across as the stream passes them.
- The active quick action is marked by a highlight that slides between rows. Hunk toolbars fade up on hover or focus; a decided change settles with a brief tint.
- Reduced motion shows diffs, ghost text and the layer without fades, sweeps or morphs.

## Responsive & RTL

- The page column stays at a comfortable reading width and tightens its gutters below 620px container width.
- The prompt keeps to 322px or the page width, whichever is smaller, and is clamped inside the page; review bars wrap onto two lines when narrow.
- On touch, selecting text shows the Edit bubble, which opens the same prompt.
- Layout uses logical properties throughout, so `dir="rtl"` mirrors the header, footer and floating layer; Latin document text keeps its reading order.

## Notes for AI agents

- Choose this to add AI rewriting and autocomplete to a notes, docs or email editor where people must stay in control of every change.
- Return only the replacement for the selected text, not the whole paragraph; the block diffs it word by word against the selection.
- Stream deltas when you can; stopping keeps the words already shown as reviewable changes and leaves the rest of the original untouched.
- Keep completions short, one clause or sentence, and return null when unsure; they only appear with the caret at the end of a paragraph.
- An edit applies to one paragraph; a selection that spans paragraphs is clamped to the first one.
