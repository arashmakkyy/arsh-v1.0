# Agent Cursor

> A live document where an AI agent edits like a collaborator. Its labeled cursor comes out of its avatar, selects a paragraph and streams in a rewrite, adds a heading and fixes a typo, while a teammate's cursor reads along. Changes stay tinted until someone accepts or undoes them from a floating review bar.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`, `button`

## When to use

- Showing an AI writing assistant that edits a document alongside people, with a human review step and accept or undo.
- Landing or onboarding sections that demonstrate a collaborative AI editor in motion.
- Product surfaces where an agent streams structured edits and a person approves the result before it is saved.

## When not to use

- Free-form chat or Q&A: use `chat-thread` instead.
- A real rich text editor: wire your editor's own collaboration cursors; this card renders read-only blocks.
- Long documents with many sections: the card is designed for a short excerpt of five to ten blocks.
- A single text diff: use a diff or code suggestion component instead.

## Installation

```bash
npx shadcn@latest add @arsh/agent-cursor
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout. This is a client component and depends on `arsh-motion-tokens` and `button`.

## Usage

```tsx
import { useState } from "react";
import {
  AgentCursor,
  type AgentEdit,
  type DocBlock,
} from "@/components/arsh/components/agent-cursor";

const initialDoc: DocBlock[] = [
  { id: "title", type: "title", text: "Spring launch brief" },
  { id: "overview-heading", type: "heading", text: "Overview" },
  { id: "overview", type: "paragraph", text: "We launch on March 14." },
];

export function LiveBrief() {
  const [doc, setDoc] = useState<DocBlock[]>(initialDoc);

  return (
    <AgentCursor
      blocks={doc}
      meta="Owner: Emma Collins · Target: March 14"
      run={async (signal) => {
        const res = await fetch("/api/agent/edits", {
          method: "POST",
          body: JSON.stringify(doc),
          signal,
        });
        return (await res.json()) as AgentEdit[];
      }}
      collaborator={{ name: "Emma Collins", avatar: "/media/people/emma-collins.svg" }}
      onAccept={setDoc}
      onUndo={setDoc}
    />
  );
}
```

### Static edits and custom agents

```tsx
<AgentCursor
  blocks={doc}
  edits={[
    { type: "rewrite", blockId: "overview", text: "A tighter opening paragraph." },
    { type: "insert", afterId: "overview", block: { id: "next", type: "heading", text: "Next steps" } },
    { type: "fix", blockId: "goals", find: "recieve", replace: "receive" },
  ]}
  agent={{
    name: "Atlas",
    color: "var(--tone-violet)",
    mark: <AtlasMark />,
  }}
  collaborator={null}
  autoPlay={false}
  loop={false}
  speed={1.25}
  onPhaseChange={(phase) => console.log(phase)}
/>
```

### Data shapes

```ts
interface DocBlock {
  id: string;
  type: "title" | "heading" | "paragraph";
  text: string;
}

type AgentEdit =
  | { type: "rewrite"; blockId: string; text: string }
  | { type: "insert"; afterId: string; block: DocBlock }
  | { type: "fix"; blockId: string; find: string; replace: string };
```

## API reference

### `AgentCursor`

A document card where an AI agent edits live with a labeled cursor beside a human collaborator, then hands the changes over for review. With no props it plays a simulated run on a sample launch brief.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `blocks` | `DocBlock[]` | sample launch brief | The document as title, heading and paragraph blocks with stable ids. Compared by content, so an inline array is fine. |
| `meta` | `string` | – | A muted line under the header title, such as the owner and a target date. |
| `edits` | `AgentEdit[]` | sample edits | Edits to play in order: `rewrite` selects a block and streams new text, `insert` adds a block after another, `fix` replaces a word after flagging it with a wavy underline. Ignored when `run` is set. |
| `run` | `(signal: AbortSignal) => Promise<AgentEdit[]>` | – | Fetches edits from your agent. The signal aborts when someone presses Stop. A rejected promise shows the error with a Retry button. |
| `agent` | `{ name: string; mark?: ReactNode; color?: string }` | `{ name: "Claude", color: "#D97757" }` | The agent's name, 24 × 24 currentColor mark, and the color used for its cursor, selection and change tint. |
| `collaborator` | `{ name: string; avatar?: string; color?: string } \| null` | `{ name: "Emma Collins", color: "var(--tone-sky)" }` | A human in the document, drawn as a second cursor with their portrait and first name. Pass `null` to hide it. |
| `autoPlay` | `boolean` | `true` | Starts a run as soon as the card is on screen. Off, the header shows an Ask button instead. |
| `loop` | `boolean` | `true` for the built-in sample | Replays the run: the collaborator accepts after a short pause (never while the card is hovered, focused or off screen), then the document resets. |
| `speed` | `number` | `1` | Playback speed multiplier for cursor travel, streaming and pauses. |
| `onAccept` | `(blocks: DocBlock[]) => void` | – | Called with the edited document when someone accepts. Store it and pass it back as `blocks`. |
| `onUndo` | `(blocks: DocBlock[]) => void` | – | Called with the restored document when someone undoes the edits. |
| `onPhaseChange` | `(phase: AgentCursorPhase) => void` | – | Fires on `idle`, `thinking`, `editing`, `review`, `accepted`, `reverted`, `stopped`, `empty` and `error`. |
| `simulated` | `boolean` | `true` for the built-in sample | Adds "Simulated, nothing was saved" to the screen reader status. |
| `className` | `string` | – | Extra class on the card. |

`AgentCursorPhase` is `"idle" | "thinking" | "editing" | "review" | "accepted" | "reverted" | "stopped" | "empty" | "error"`.

### Exports

`AgentCursor` (named and default), plus the types `AgentCursorProps`, `DocBlock`, `AgentEdit`, `AgentIdentity`, `CollaboratorIdentity` and `AgentCursorPhase`.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves between Stop, Run again, Ask or Retry in the header, then Undo and Accept changes in the review bar. |
| Enter / Space | Activates the focused button. |

## Accessibility

- A polite live region announces each step: reading, the current edit, edits ready, accepted, undone, stopped, empty and errors. Simulated runs append "Simulated, nothing was saved".
- Cursors, selections, the visual status line and the review bar's decorative details are hidden from assistive tech. The document stays real headings and paragraphs, marked `aria-busy` while the agent is reading or editing.
- Status never relies on color: every terminal state pairs an icon with a label, and pending changes are both tinted and counted in the review bar.
- Hovering or focusing inside the card holds the looping demo in review so nobody loses the bar mid reach.
- Buttons use visible focus outlines and native button semantics.

## Motion

- Cursors glide on a gentle quadratic arc with an ease-in-out curve, 280 to 600ms by distance, driven by motion values so nothing re-renders per frame.
- Selections fill line by line: a 420ms lead plus 140ms per line. Rewrites fade the old text out in 110ms, then stream 3 to 6 words every 34ms, each chunk fading in over 140ms with no blur or slide.
- Block positions follow content with a bounce-free spring (0.24s visual duration); inserted blocks grow from zero height, then their text fades in.
- Status labels crossfade (100ms out, 160ms in, 2px rise). The review bar rises 8px and fades in over 200ms.
- Reduced motion: cursors jump to each target, text appears whole, the loop and idle drift stop, and every end state stays.
- Playback, idle drift and the spinner pause while the card is off screen through one `IntersectionObserver`.

## Responsive & RTL

- Fluid up to 680px wide. Under 480px container width the document padding tightens, the header wraps its status and action onto a second row, and the review bar drops "by {agent}". Under 380px the primary button shows "Accept" to stay on one line; its accessible name stays "Accept changes".
- Works at 360px with no horizontal scroll; text wraps and selection and cursor targets are measured from live line boxes.
- Cursor tags flip away from the inline-end edge near the end of the card, and near the bottom they sit above the arrow. Resting cursors re-anchor when the card resizes.
- All spacing, offsets, alignment and tag placement use logical properties, so cursors, selections, the review bar and the layout flip cleanly under `dir="rtl"`.
- Supports light, dark (`.dark` and `[data-theme="dark"]`) and all eight `data-accent` presets through foundation tokens.

## Notes for AI agents

- Pick this to show an AI agent editing a shared document in place with a human review step. For a chat transcript use `chat-thread`; for a single text diff use a diff or code suggestion component.
- Feed real edits through `run` (async, abortable) or `edits` (static). Edits address blocks by `id`; `fix` edits need the exact substring to replace inside the block text.
- Persist accepted text from `onAccept` and pass it back as `blocks`. An accepted document echoed back is a no-op; a different `blocks` value resets the card to `idle` and re-enables autoplay once the run settles.
- `autoPlay`, `loop`, `simulated` and `edits` only default to the sample behavior when `blocks`, `edits` and `run` are all omitted. Passing any of them opts out of the sample defaults.
- Set `agent` to another provider with its own mark and brand color; the avatar, cursor, selection, tint and typo flag all follow `agent.color`.
- `speed` is a positive multiplier; zero, negative or non-finite values fall back to 1, and values under 0.1 are raised to 0.1.
- Do not invent extra props. Compose around the card for framing, page chrome or additional controls.
