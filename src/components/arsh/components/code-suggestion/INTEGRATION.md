# Code Suggestion

An AI code edit suggestion where the model's proposed changes stream into a small editor panel as inline diff hunks, and you accept or reject each one, or all at once with Cmd+Enter. Accepted hunks fold into the file with a smooth height change.

## When to use

- Showing an AI's proposed edit to a file as an inline diff accepted or rejected hunk by hunk.
- Approving an agent's file change before it is written, with a record of what was kept.
- Landing pages and docs demonstrating an AI coding feature with a self-playing edit.

## When not to use

- Large multi-file diffs or side-by-side comparison; this card is one file, a handful of hunks.
- Animating code between versions without a review step, or showing code without changes.
- Approving general agent actions rather than code.

## Installation

```bash
npx shadcn@latest add @arsh/code-suggestion
```

Requires the Arsh foundation tokens, `arsh-motion-tokens`, and `arsh-brand-icons` (default model mark). npm dependencies: `motion`, `lucide-react`.

## Usage

```tsx
import { CodeSuggestion, type CodeSuggestionHunk } from "@/components/arsh/components/code-suggestion";

const hunks: CodeSuggestionHunk[] = [
  { id: "timeout", start: 2, remove: 1, summary: "Add a 10s timeout", insert: [
    "  const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });",
  ] },
];

<CodeSuggestion
  code={file.text}
  hunks={hunks}
  fileName={file.name}
  instruction="Time out slow requests"
  model={{ name: "Claude Sonnet 5.5" }}
  onResolve={({ code }) => save(code)}
/>
```

With no `hunks` it plays a simulated suggestion on a sample billing helper that reviews itself and replays until touched.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `code` | `string` | sample `fetch-invoice.ts` | Original file contents, lines split on `\n`. |
| `hunks` | `CodeSuggestionHunk[]` | simulated | `{ id, start, remove?, insert?, summary? }`; replaces `remove` lines at zero-based `start` with `insert`. Overlapping hunks after the first are ignored. |
| `status` | `"thinking" \| "streaming" \| "ready" \| "error"` | `"ready"` | Controlled status with hunks. Thinking shimmers over the plain file; streaming fades new lines in; ready shows Accept/Reject; error shows message + Retry. |
| `instruction` | `string` | `"Add retry with backoff"` | Header title. |
| `model` | `{ name: string; mark?: ReactNode } \| null` | Claude Sonnet 5.5 + mark | Model line; `null` hides it. |
| `fileName` / `filePath` | `string` | `"fetch-invoice.ts"` / sample folder | Tab name and folder (folder hides below a 520px card). |
| `fileMark` | `ReactNode \| null` | TypeScript mark | Language mark in the tab. |
| `error` | `string` | `"The model stopped responding. Nothing was changed."` | Error status message. |
| `labels` | `Partial<CodeSuggestionLabels>` | English | Override every UI string, including count formatters. |
| `autoPlay` | `boolean` | `true` | Simulated only: self-reviews and replays ~2.6s after finishing; any interaction hands over control. Off under reduced motion. |
| `shortcuts` | `boolean` | `true` | Cmd/Ctrl+Enter accepts all, Cmd/Ctrl+Backspace rejects all while focus is inside. |
| `maxCodeHeight` | `number` | `420` | Caps code area height; longer files scroll inside. |
| `onDecision` | `(hunk, decision, code) => void` | – | Per hunk decided, with the file as it now stands. |
| `onResolve` | `({ code, accepted, rejected }) => void` | – | Once every hunk is decided. Write the file here. |
| `onStop` / `onRegenerate` | `() => void` | – | Shows Stop while thinking/streaming; Regenerate when done, Retry on error. |
| `className` / `style` | `string` / `CSSProperties` | – | Root element. |

## Keyboard interactions

Tab moves to the code area, then each hunk's Reject and Accept, then footer actions. Enter/Space presses the focused button; after a decision focus moves to the next pending Accept or the code area. Cmd/Ctrl+Enter accepts all pending hunks; Cmd/Ctrl+Backspace rejects all. Arrow keys scroll long lines in the code area.

## Accessibility

The card is a labelled group and the code a focusable region named after the file. Pending added/removed lines carry visually hidden "Added:"/"Removed:" prefixes plus visible +/− signs, so the diff never relies on tint alone. Accept/Reject name their hunk; Accept all/Reject all expose `aria-keyshortcuts`. A polite status region announces state, each result, and (for the simulation) that nothing was written to disk. Status always pairs an icon with a label.

## Motion

Thinking shimmers ~0.8s, removed lines tint in 240ms, new lines stream one every 38ms opening to their 20px row in 120ms. Review bars spring open under every hunk; accepting folds removed lines and the bar to zero height while the green tint fades, rejecting mirrors it. Footer icon/label/actions crossfade in place. Reduced motion opens on the finished suggestion with instant folds and no autoplay.

## Responsive & RTL

The card fills its container up to 720px. Long lines scroll sideways with line numbers pinned at the inline start and review bars pinned to the visible width. Below a 520px card the folder hides; below 440px the gutter narrows, summaries hide (buttons keep accessible names), and the footer stacks status above full-width actions, holding to 320px without page scroll. All layout uses logical properties and mirrors under `dir="rtl"`; code text itself stays LTR-readable via bidi isolation of the diff signs.

## Notes for AI agents

Map a unified diff to hunks: `start` is the zero-based first removed line (or insert position), `remove` the removed count, `insert` the added lines; keep hunks sorted, non-overlapping, summaries two to six words. To stream, set `status="streaming"`, grow `hunks`/`insert` as tokens arrive, then `status="ready"`; wire `onStop` to an AbortController. The component never writes anything itself — persist in `onResolve` (or progressively in `onDecision`). The highlighter is a small TS/JS tokenizer; other languages render in plain text color. Brand marks are sample content, never an implied endorsement.
