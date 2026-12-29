# Context Window

An AI context window as a grid of 200 cells: the system prompt, tools, files, summary and messages fill it in order, a threshold row marks where compaction starts, and sending a message, attaching a file or compacting shows exactly how much still fits.

## When to use

- Showing developers or power users what fills a model's context and when it will compact.
- Agent and coding tools that compact long sessions and want the effect to be understandable.
- Docs and onboarding that explain context windows, compaction and output reserves.

## When not to use

- A simple quota or plan usage bar; use usage-meter.
- Choosing a model; use model-picker.
- Billing or spend over time; use usage-billing.

## Installation

```bash
npx shadcn@latest add @arsh/context-window
```

Installs the component files plus the `arsh-motion-tokens` and `arsh-brand-icons` registry dependencies (the default model marks). The Arsh foundation tokens (`foundation.css`) must already be present in the host app; they are never overwritten by this item. Runtime dependencies: `motion`, `lucide-react`, `@radix-ui/react-dropdown-menu`.

## Usage

```tsx
import { ContextWindow } from "@/components/arsh/components/context-window/context-window";

export function SessionContext({ items }) {
  return (
    <ContextWindow
      items={items}
      threshold={0.8}
      onCompact={({ folded, summary }) => console.log(`Folded ${folded} tokens into ${summary}`)}
    />
  );
}
```

With no props it renders the sample session: Claude Opus 5.5 with a 1M window, 427K used, and Send / Attach / Compact wired to sample turns and files.

## API reference

### ContextWindow

A model's context window shown as a fixed budget of 200 cells that fills in reading order: system prompt, tools, files and memory, a summary, then the conversation, followed by free space, with the output reserve held as outlined cells at the end. A dashed line marks the compaction threshold. Send and Attach add tokens; crossing the threshold, switching to a smaller model or pressing Compact folds the older messages into a short summary and the space comes back. A legend lists every part with tokens and percent, adding up to 100%.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `models` | `ContextModel[]` | `sampleModels` | Models to switch between, each `{ id, name, window, reserve, mark, color? }` with window and reserve in tokens. `mark` is any node, typically a real brand logo; `color` overrides the messages cell color. |
| `defaultModelId` | `string` | – | The model shown first. Defaults to the first model. |
| `onModelChange` | `(model: ContextModel) => void` | – | Called when someone switches models. |
| `items` | `ContextItem[]` | `sampleItems` | What is in the window: `{ id, category, label, tokens }` with category `"system"`, `"tools"`, `"files"`, `"summary"` or `"messages"`. Items are grouped by category for the grid, so their order only matters within a category. Compaction keeps the two newest message items and folds the rest. |
| `threshold` | `number` | `0.8` | Fraction of the window at which compaction runs on its own. |
| `turns` | `ContextTurn[]` | `sampleTurns` | Turns that Send adds, in order, each `{ label, tokens }`: a message plus the tool results and reply it produced. Cycles when exhausted. |
| `files` | `ContextTurn[]` | `sampleFiles` | Files that Attach adds, in order. Cycles when exhausted. |
| `summarize` | `(folded: ContextItem[]) => number` | – | Returns the summary size in tokens for the folded messages. Defaults to about 6% of them, between 4K and 24K. |
| `onCompact` | `(compaction: ContextCompaction) => void` | – | Called after each compaction with `{ folded, summary, before, after, automatic }`. |
| `onItemsChange` | `(items: ContextItem[]) => void` | – | Called with the new items after a send, an attachment or a compaction. |
| `labels` | `Partial<ContextWindowLabels>` | – | Overrides for every visible string, including status templates with `{label}` / `{tokens}` placeholders. |
| `className` | `string` | – | Class on the root section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the model menu, Send, Attach and Compact. |
| Enter, Space | Opens the model menu or runs an action. |
| Arrow up / Arrow down, Enter | In the model menu, moves between models and chooses one. |
| Escape | Closes the model menu and returns focus to its trigger. |

## Accessibility

- The grid is one image with a full text description: model, tokens used, every category with its tokens, and the threshold.
- The legend is a list with tokens and percent for each part, so nothing depends on color.
- Every send, attachment, model switch and compaction is announced through a polite status line with an icon and text.
- The model menu is a Radix dropdown with radio items; the trigger names the model and its window.
- Pointer focus draws no ring; keyboard focus shows the shared Arsh ring.
- Compact disables itself when two or fewer message items remain, since there is nothing older to fold.

## Motion

- New tokens fill cells in a short wave from where the change happened, about 5ms per cell and never more than 360ms in total.
- Compaction recolors the grid in the same wave from the first cell: the summary lands right after the files and the freed cells turn back to free space.
- Switching models re-scales every cell in one quick pass from the first cell.
- Token counts roll to their new values; status lines crossfade in place.
- Pointing at a legend row lights its cells and quiets the rest.
- Reduced motion changes cells and numbers at once and keeps every status line.

## Responsive & RTL

- On wide containers the legend sits beside the grid; below 640px it moves under the grid and the cells tighten.
- Below 420px the header wraps, with the model menu under the token readout.
- Cells are square and fluid, so the grid always fills its column without horizontal scroll.
- Layout uses logical properties throughout, so `dir="rtl"` mirrors the card, legend and actions; token figures stay tabular.

## Notes for AI agents

- Feed it the real token usage of a session: system prompt, tool definitions (for example MCP servers), attached files and memory, any summary and the messages.
- Keep reserve equal to the max output you request, so the grid shows the space the reply needs.
- Use `onCompact` to run your own summarization when the threshold is crossed; pass `summarize` to report the real summary size.
- The 200 cell grid is fixed, so each cell is window / 200 tokens; the note under the grid says how many.
- Split the conversation into several message items (one per turn or chunk) so compaction can keep the newest two and fold the older ones.
