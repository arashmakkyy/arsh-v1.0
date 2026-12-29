# AI side panel

An assistant docked beside a page that reads it and edits it: ask about the page or a selected passage, review each edit as a word diff, and apply it with a tint sweep on the page and one-click undo.

## When to use

- An assistant next to a document or record that can summarize it and propose edits.
- Copilot-style help where edits must be approved, applied visibly, and undone.
- Asking about a selected passage or table without leaving the page.

## When not to use

- A standalone conversation; use an AI chat block.
- Rewriting a passage in place with no side panel; use an AI inline edit block.
- A single prompt box; use an AI composer block.
- Showing an autonomous agent's steps; use an agent run block.

## Installation

```bash
npx shadcn@latest add @arsh/ai-side-panel
```

Installs the block source plus the `arsh-motion-tokens` and `arsh-brand-icons` registry dependencies (shared motion presets and the real model mark). The shared Arsh foundation tokens must already be present in the host app. Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.

## Usage

```tsx
import { AiSidePanel } from "@/components/arsh/blocks/ai-side-panel";

export function SpecPage({ spec }) {
  return (
    <AiSidePanel
      page={spec}
      respond={async ({ prompt, page, selection, signal }) => {
        const res = await fetch("/api/assistant", {
          method: "POST",
          body: JSON.stringify({ prompt, page, selection }),
          signal,
        });
        const { text, change } = await res.json(); // change: { blockId, after }
        return { text, change };
      }}
      onApply={(change, page) => saveSpec(page)}
      onUndo={(change, page) => saveSpec(page)}
    />
  );
}
```

Stream real tokens by returning `text` as an async iterable of string deltas; the panel paces the reveal and drains bursts quickly. Throw from `respond` to show the error state with Retry, and abort work when `signal` fires (Stop).

## API reference

### AiSidePanel

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `page` | `PanelPage` | sample spec | The page the assistant reads and edits: `{ title, meta?, blocks }`. Blocks are headings, paragraphs (with a label such as "Intro"), and tables (`label`, `columns`, `rows`). The panel keeps its own copy and reports edits through `onApply` and `onUndo`. |
| `respond` | `(request: PanelRequest) => PanelReply \| Promise<PanelReply>` | scripted demo | Answers a prompt. The request has `{ prompt, page, selection?, signal }`. Return `{ text, change? }`: `text` is a string (streamed at about 95 words a second) or an `AsyncIterable<string>` of deltas; `change` is `{ blockId, after }` and shows as a diff to approve. |
| `onApply` | `(change: AppliedChange, page: PanelPage) => void` | – | Called after Apply with the change (`blockId`, `after`, and the `before` block it replaced) and the page after it. Persist the page here. |
| `onUndo` | `(change: AppliedChange, page: PanelPage) => void` | – | Called after Undo with the reverted change and the restored page. |
| `defaultOpen` | `boolean` | `true` | Whether the panel starts open. |
| `suggestions` | `string[]` | `["Summarize this page", "Tighten the intro", "Add an annual price column"]` | Suggestion chips in the empty thread. Unused ones follow each finished answer. |
| `assistant` | `{ name?: string; model?: string; mark?: ReactNode }` | `{ name: "Assistant", model: "Claude Sonnet 5.5", mark: Claude mark }` | Identity shown in the panel header, the reopen button, and status messages. |
| `labels` | `Partial<SidePanelLabels>` | English defaults | Override any UI string for localization. |
| `className` / `style` | `string` / `CSSProperties` | – | Applied to the root, which fills its container. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the page's Ask about selection button, the reopen button, the panel header, suggestions, change actions, the Undo pill, and the composer. |
| Enter | Sends the message from the composer, or activates the focused chip or button. |
| Shift + Arrow keys | With caret browsing, extends a text selection in the page; releasing Shift shows Ask about selection. |
| Escape | Closes the panel from anywhere inside it and returns focus to the reopen button. |

## Accessibility

- The panel is a labelled complementary region; the close and reopen buttons report `aria-expanded` and `aria-controls`.
- A polite status region announces each step: reading the page, answer ready (and which part a change touches), applied with undo available, undone, discarded, stopped, and errors.
- After Apply focus moves to the Undo pill; after Undo it returns to the card's Apply button; after Discard it moves to the composer.
- Diffs use real `ins` and `del` elements, so removed and added words are distinguishable without color.
- Every status pairs an icon with a label (Applied to the page, Discarded, Undone, Stopped, did not respond).
- In sheet mode the page behind is inert while the sheet is open.

## Motion

- Closing the panel narrows the dock on a critically damped spring (no bounce) while the panel slides out; the page column widens and the document glides to center.
- Answers stream in chunks of 3 to 8 words every 34ms on a requestAnimationFrame clock; each chunk fades in over 150ms and settled text never re-renders.
- Apply sweeps an accent tint across the changed block once, while the new text crossfades in; the block height follows with no overshoot.
- Status swaps in the change card footer, chips, and the Undo pill are single opacity crossfades in a fixed-size slot, so nothing shifts.
- Reduced motion keeps every state, drops the chunk fade, the slide, and the sweep travel, and only fades the tint.

## Responsive & RTL

- From 640px of container width the panel docks at 360px wide beside the page; the page keeps a readable measure.
- Below 640px the panel becomes a bottom sheet over the page with a soft scrim and a close button.
- Chips truncate the selection label; the full selected text is in the chip's title.
- All layout uses logical properties, so `dir="rtl"` mirrors the dock, chips, diff card, and composer natively.

## Notes for AI agents

- Choose this to add an assistant to a document, spec, or record page where answers should become reviewable edits.
- Return edits as data (`{ blockId, after }`) rather than prose so people approve each change; every applied change can be undone.
- Pass the selection to your model; it carries the block id, its label, and the selected text.
- The preview's scripted responder fails the first free-form question it cannot answer once, to show the error state; real responders throw to show it.
