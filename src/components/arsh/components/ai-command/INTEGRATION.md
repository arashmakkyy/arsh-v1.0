# AI Command

> A Cmd+K command palette with an AI mode. Search pages and actions, or press Tab to ask a question: the answer streams inside the palette with numbered sources, and suggested next steps run in place from the list.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`, `kbd`, `text-shimmer`

## When to use

- A product-wide Cmd+K palette where people both jump to pages and ask questions about their workspace.
- Search that falls back to an AI answer: every non-empty search ends with an `Ask AI` row for the typed query.
- Answers with sources that lead straight to an action in another tool, such as filing an issue or posting a summary, run in place from the next-steps list.
- A demo or onboarding surface: with no props it plays a looping walkthrough of searching, asking and running an action until someone interacts.

## When not to use

- A long, multi-turn conversation: use a chat or thread component.
- Plain navigation with no AI mode: use a simpler command menu.
- Inline field suggestions while typing in a form: use an autocomplete or combobox primitive.

## Installation

```bash
npx shadcn@latest add @arsh/ai-command
```

Import `foundation.css` once in the host application's root layout. This is a client component and depends on `arsh-motion-tokens`, `kbd` and `text-shimmer`. It ships no CSS file; all styling uses Tailwind CSS v4 utilities and foundation tokens.

## Usage

```tsx
import { AiCommand } from "@/components/arsh/components/ai-command";

// With no props it plays the looping sample walkthrough.
export function CommandPreview() {
  return <AiCommand />;
}
```

```tsx
import {
  AiCommand,
  LinearMark,
  SlackMark,
  type AiCommandItem,
} from "@/components/arsh/components/ai-command";

const commands: AiCommandItem[] = [
  { id: "/invoices", label: "Invoices", group: "Pages", meta: "Billing", keywords: ["payments", "receipts"] },
  { id: "/invite", label: "Invite teammate", group: "Actions", shortcut: "ctrl+i", keywords: ["member", "team"] },
];

export function AppCommand({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  if (!open) return null;
  return (
    <AiCommand
      items={commands}
      elevated
      hotkey
      onClose={() => onOpenChange(false)}
      onSelect={(item) => {
        navigate(item.id);
        onOpenChange(false);
      }}
      onAsk={async (question, { signal, append, setSources }) => {
        const answer = await fetchAnswer(question, signal); // { text, sources, actions }
        setSources(answer.sources);
        append(answer.text);
        return {
          actions: [
            {
              id: "create-issue",
              label: "Create issue in Linear",
              meta: "Engineering",
              mark: <LinearMark className="size-4" />,
              runningLabel: "Creating issue",
              doneLabel: "Created ENG-2481",
              run: async (actionSignal) => createIssue(question, actionSignal),
            },
            {
              id: "post-summary",
              label: "Post summary to #billing-launch",
              meta: "Slack",
              mark: <SlackMark className="size-4" />,
              run: async (actionSignal) => postSummary(question, actionSignal),
            },
          ],
        };
      }}
    />
  );
}
```

## API reference

### `AiCommand`

A fixed-height command palette with an AI mode. Search pages and actions, or press Tab to ask: the answer streams in place with numbered sources and runnable next steps. With no props it plays a sample walkthrough until someone interacts. The header and footer stay fixed while the results area scrolls.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `AiCommandItem[]` | Built-in sample workspace | Pages and actions to search: `{ id, label, group?, icon?, meta?, shortcut?, keywords?, suggested?, searchOnly?, onSelect? }`. |
| `onSelect` | `(item: AiCommandItem) => void` | – | Runs when a page or action is chosen with Enter or a click. Close your dialog or navigate here; the palette clears the query and keeps focus. |
| `onAsk` | `(question, context) => Promise<AiCommandAnswer \| void>` | Built-in simulated engine | Answers a question. `context` is `{ signal, append, setSources }`: stream text with `append(delta)`, show sources early with `setSources(sources)`, and resolve with `{ text?, sources?, actions? }`. A non-empty returned `text` replaces streamed text. Throw to show the error state with Retry. `signal` aborts when the person asks again, goes back, or unmounts. |
| `onAction` | `(action: AiCommandAction, result: string) => void` | – | Runs after a suggested action finishes, with its final label (for example `"Created ENG-2481"`). |
| `onSourceSelect` | `(source: AiCommandSource) => void` | – | Runs when a source chip or citation is chosen and the source has no `href`. Sources with an `href` open in a new tab instead. |
| `suggestedQuestions` | `string[]` | 3 built-in questions | Questions offered while Ask AI is open and empty. |
| `model` | `{ name: string; mark?: ReactNode }` | `{ name: "Claude Sonnet 5.5" }` | The model shown in the footer and beside the answer. Its mark is optional. |
| `defaultMode` | `"search" \| "ask"` | `"search"` | Mode on first render. |
| `defaultQuery` | `string` | `""` | Query on first render. |
| `onModeChange` | `(mode: "search" \| "ask") => void` | – | Runs when the palette changes between Search and Ask AI. |
| `onClose` | `() => void` | – | Runs when Escape is pressed in Search with an empty query. Use it to close the surrounding dialog. No close button is rendered. |
| `placeholder` | `{ search?: string; ask?: string }` | – | Input placeholders per mode. Each falls back to the matching label. |
| `thinkingLabel` | `string` | `labels.thinking` (`"Searching your workspace"`) | Status while the model thinks, before the first text chunk arrives. |
| `autoPlay` | `boolean` | `true` only when both `items` and `onAsk` are omitted | Plays a looping walkthrough while on screen. Pauses and resets off screen, stops permanently on the first real pointer or key press inside, and never runs under reduced motion. |
| `hotkey` | `boolean` | `false` | Listens for Cmd+K or Ctrl+K on the page, stops the walkthrough and focuses the input. It does not open or close a surrounding dialog. |
| `height` | `number` | `392` | Height of the results viewport in px. The whole palette is `height + 98` px tall at the default tokens (56px header, 40px footer, 2px border), i.e. 490px at the default. |
| `elevated` | `boolean` | `false` | Adds the floating shadow, for use inside a dialog or popover. There is no resting shadow. |
| `className` | `string` | – | Class on the root. |
| `style` | `CSSProperties` | – | Inline styles on the root. `height` still controls the results viewport variable. |
| `aria-label` | `string` | `"Command palette"` | Accessible name of the root `role="search"` landmark. The input uses `labels.searchInput` or `labels.ask`. |
| `labels` | `Partial<AiCommandLabels>` | `DEFAULT_LABELS` | Overrides for every visible and announced chrome string (see below). |

### `AiCommandItem`

| Field | Type | Description |
| --- | --- | --- |
| `id` (required) | `string` | Stable id, also used for the option's DOM id. |
| `label` (required) | `string` | Row label. |
| `group` | `string` | Section heading. Defaults to `labels.actions`. Group order follows first appearance. |
| `icon` | `ReactNode` | 16px leading icon. |
| `meta` | `string` | Quiet trailing detail; truncates before the label. |
| `shortcut` | `string` | Key hint rendered by `Kbd`, using its key syntax such as `"g+d"`, `"ctrl+i"`, `"I"` or `"tab"`. |
| `keywords` | `string[]` | Extra words matched by search. |
| `suggested` | `boolean` | Accepted for API compatibility. The idle list shows every item unless `searchOnly` is true, regardless of this flag. |
| `searchOnly` | `boolean` | Omits the row from the empty-query list while keeping it searchable. |
| `onSelect` | `() => void` | Per-item handler, called before the top-level `onSelect`. |

### `AiCommandAction`

A suggested next step returned with an answer and run in place.

| Field | Type | Description |
| --- | --- | --- |
| `id` (required) | `string` | Stable id. |
| `label` (required) | `string` | Row label, such as `"Create issue in Linear"`. |
| `meta` | `string` | Quiet detail after the label; replaced by `doneMeta` when done. |
| `mark` | `ReactNode` | 16px mark or icon. |
| `run` | `(signal: AbortSignal) => Promise<string \| void>` | Does the work. Resolve with a done label or nothing; throw to show the error state, where Enter retries. If omitted, the action completes immediately with `doneLabel ?? label`. |
| `runningLabel` | `string` | Label while running; defaults to `label`. |
| `doneLabel` | `string` | Label on completion; defaults to `label`. A returned string takes precedence. |
| `errorLabel` | `string` | Label on failure; defaults to `labels.actionFailed`. |
| `doneMeta` | `string` | Quiet detail shown after completion, for example a note that nothing was sent. |

### `AiCommandSource`

A document the answer cites as `[1]`, `[2]` in its text.

| Field | Type | Description |
| --- | --- | --- |
| `id` (required) | `string` | Stable id. |
| `title` (required) | `string` | Short chip title, such as `"billing-api #1893"`. |
| `description` | `string` | Longer text used for the chip's native `title` tooltip and the accessible label; falls back to `title`. |
| `mark` | `ReactNode` | 14px mark or icon. |
| `href` | `string` | Opens in a new tab when the chip or citation is chosen. |

### `AiCommandAnswer` and `AiCommandAskContext`

- `AiCommandAnswer`: `{ text?: string; sources?: AiCommandSource[]; actions?: AiCommandAction[] }`.
- `AiCommandAsk`: `(question: string, context: AiCommandAskContext) => Promise<AiCommandAnswer | void>`.
- `AiCommandAskContext`: `{ signal: AbortSignal; append: (delta: string) => void; setSources: (sources: AiCommandSource[]) => void }`.
- The first `append` flips the status from thinking to writing. Citations are rendered only when `[n]` matches the n-th source in `sources`; other brackets remain plain text.

### `AiCommandLabels`

Every field is a plain `string` or a function returning a plain `string`. Pass a partial object to `labels`; defaults live in `DEFAULT_LABELS`, and `mergeLabels(overrides)` returns the merged full set. Overrides also flow into the default items' group headings and the built-in simulator's metadata.

**Modes, input and landmarks**

- `search`, `ask`: mode toggle button text. `ask` is also the footer Tab hint label.
- `searchInput`: accessible name of the input in Search mode.
- `searchPlaceholder`, `askPlaceholder`: placeholders, and centered empty-state text when a view has no rows.
- `modeGroup`: accessible name of the mode toggle group.
- `resultsLabel`, `questionsLabel`, `askAi`: labels for the search listbox, the questions listbox and the fallback Ask AI group.

**Lists, sources and default groups**

- `pages`, `actions`, `connectedApps`: group headings for the built-in sample items, and `actions` is the fallback group for custom items without one.
- `suggestedQuestions`, `nextSteps`: headings for the question list and the answer's action list.
- `sourcesLabel`: accessible name of the source chip list.
- `askAbout(query)`: fallback row label such as `Ask “inv”`.
- `citationLabel(index, title)`: accessible name for both source chips and inline citations.

**Answer and copy**

- `thinking`, `writing`: fallback/pre-stream status text.
- `reading(count)`: status while writing when sources are present.
- `answeredFrom(count)`, `answeredStatus`: status when done, with or without sources.
- `copyAnswer`: accessible name of the copy button.
- `copyAnnouncement`: live-region message after copying. The copy button's accessible name stays `copyAnswer` while the check is shown.

**Errors and actions**

- `errorTitle`, `errorBody`, `retry`: failed-answer status, alert paragraph and retry row label.
- `actionFailed`: fallback label when an action fails without its own `errorLabel`.

**Footer hints and live announcements**

- `navigateHint`, `openHint`, `askHint`, `backHint`, `runHint`: footer key-hint labels.
- `asked(question)`: announced when a question starts.
- `answerReady(actions, summary)`: announced when an answer completes.
- `actionRunning(label)`, `actionDone(label)`, `actionError(label)`: action announcements.

**Built-in simulator metadata**

- `simulated`, `simulatedOpen`: completion metadata shown by built-in actions that send nothing or open no page.

**Compatibility fields**

- `suggested`, `ready`, `close`, `clear`, `copied`, `resultsCount`, `answered` remain in the typed map for API compatibility; this version renders no corresponding string, so overriding them has no visible or announced effect.

### Exports

- `AiCommand` (named and default export).
- Marks: `ClaudeMark`, `GithubMark`, `LinearMark`, `NotionMark`, `SlackMark`, `StripeMark` — 16px SVG marks that accept standard SVG props and are hidden from assistive technology by default.
- Labels: `DEFAULT_LABELS`, `mergeLabels`.
- Types: `AiCommandProps`, `AiCommandItem`, `AiCommandAction`, `AiCommandSource`, `AiCommandAnswer`, `AiCommandAsk`, `AiCommandAskContext`, `AiCommandModel`, `AiCommandMode`, `AiCommandPlaceholder`, `AiCommandLabels`.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Up / Down | Move through results, suggested questions or suggested actions (wraps). |
| Home / End | Jump to the first or last row. |
| Enter | Open the page, run or retry the active action, ask the typed question, retry a failed answer, or choose the active suggested question. |
| Tab | Search to Ask AI, keeping the typed query; from Ask AI, return to Search and reset the answer. Shift+Tab is left to the browser. |
| Escape | In Ask AI, return to Search (cancels a streaming answer and resets actions). In Search, clear a non-empty query; with an empty query, call `onClose`. |
| Cmd / Ctrl + K | With `hotkey`, stop the walkthrough and focus the input. Alt+K is ignored. |

## Accessibility

- The root is a labelled `role="search"` landmark; the input is a combobox (`role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`) that owns one listbox of `role="option"` rows in labelled groups, so focus stays in the input.
- Option rows are `aria-selected` and not separately tabbable. The active row is scrolled into view when it changes.
- A polite, atomic live region announces the asked question, answer completion, action progress/results, failures and the copy acknowledgement.
- Status is never conveyed by colour alone: action states change both the icon and the label, errors use a `role="alert"` paragraph, and the answer status is a text label (shimmering only while busy and motion is allowed).
- Source chips and inline citations are real buttons named by number and source description. Hovering or focusing either one highlights its partner.
- The mode toggle uses `role="group"` with `aria-pressed` buttons and keeps focus in the input. Decorative marks and icons are hidden from assistive technology.
- Source chips use a native `title` attribute for their description; there is no portal tooltip dependency.

## Motion and timing

- The palette never changes size: the results viewport has a fixed height, and views overlap in that viewport with a 160ms enter (opacity plus a 2px rise) and a 100ms opacity exit.
- One highlight glides between rows in 150ms (height/transform) and 100ms (opacity/background), and jumps without travel when the list identity changes, so typing never animates.
- The mode pill slides in 200ms. Text swaps (footer hints, row labels/metas, status) crossfade in 160ms with a 4px rise, while status and mode icons swap in 150ms with a scale from 0.7.
- The copy glyph swaps with a 150ms scale/fade, the check path draws in 300ms, and the button reverts to the copy glyph after 1500ms.
- Each streamed chunk fades in over 150ms. The answer view follows new content to the bottom unless the person scrolls more than 24px away from the bottom; a new question re-pins it.
- The walkthrough types at 95ms per character, pauses between steps, and loops until a real interaction. It pauses and resets when less than 35% of the palette is visible through `IntersectionObserver`.
- Reduced motion: no walkthrough, no view travel, no chunk fades, instant highlight jumps, no mode-pill transition, and instant/opacity-only swaps. The simulated answer reveals in large 26-word steps.
- The default palette height is 392px for the results viewport (490px overall); the header and footer remain fixed while content scrolls.

## Built-in simulator

When `onAsk` is omitted, the palette answers locally with no network calls. Actions only simulate their work; nothing is sent or opened.

- **Invoice scenario** (selected when the question contains `invoice`, `invoices`, `eu`, `decline`, `renewal`, `stripe`, `billing`, `sca` or `3-d`): 4 sources (Stripe, GitHub, Slack, Notion) and 3 actions (create a Linear issue, open a Notion runbook, post a Slack summary). The 71-word answer uses the reference 14 chunk word counts `[4, 6, 3, 4, 7, 4, 5, 3, 5, 4, 6, 3, 5, 12]`. Timing is 500ms thinking, then sources, 300ms, 42ms per chunk and a 280ms settle, so the completed answer reads `1.7s` in the header.
- **Empty-answer scenario** (any other question): no sources and one Slack action ("Ask in #eng-billing"). Chunks contain 3–5 words with a 30ms delay after a 500ms thinking wait and a 250ms pause before text.
- In both scenarios the status stays on `thinkingLabel` / `labels.thinking` until the first chunk arrives; it then switches to `labels.reading(count)` when sources exist (otherwise `labels.writing`), and to `labels.answeredFrom(count)` or `labels.answeredStatus` when done.
- With reduced motion the simulator skips the long waits: 120ms thinking, a short pause, then 26-word reveals at 20ms and a short settle.

## Copy and source behavior

- Copy writes the answer text to the clipboard. Even if clipboard permission is denied, the check acknowledgement and live-region message still confirm the intent.
- Choosing a source chip or inline citation opens `source.href` in a new tab with `noopener,noreferrer`; without an `href`, it calls `onSourceSelect(source)`.
- `onAction` runs only after an action finishes successfully. A failed action stays in the error state and can be retried with Enter; starting a new question or returning to Search resets action states and aborts in-flight work.

## Responsive and RTL

- The palette fills its container up to 680px, with `min-width: 0` and a container query context.
- Container queries: at 540px and below the Up/Down navigate hint hides; at 400px and below the mode buttons tighten to 10px inline padding, the footer end padding becomes 12px and the model name is capped at 132px.
- Rows are 40px tall. Labels truncate, meta truncates first, source chips wrap and each chip is capped at 200px with a truncating title. Layouts were verified without overflow at 390px and 320px.
- Hover-driven active-row tracking runs only for mouse pointers that actually move; touch does not get sticky hover. All interactions remain available by tap/click.
- Layout is 100% logical (`ms-`/`me-`/`ps-`/`pe-`, `start`/`end`, `text-start`); the mode pill reverses its directional transform under RTL. Header, footer, rows, answer text, citations, source chips and scrollbars mirror under `dir="rtl"`.
- Supports light, dark (`.dark` and `[data-theme="dark"]`) and all eight `data-accent` presets through foundation tokens. Accent is used for the caret, focus rings and the active citation/source-chip emphasis.

## Notes for AI agents

- Use it for a product-wide palette that can also answer questions; put it inside a dialog with `elevated` and `onClose`, and enable `hotkey` only when you want a global Cmd/Ctrl+K focus shortcut. The component does not manage open state.
- `autoPlay` is on by default only when both `items` and `onAsk` are omitted. Pass `autoPlay={false}` or real data to disable the sample walkthrough.
- Return sources early with `setSources`, then cite them as `[1]`, `[2]` in the same order. `signal` must be forwarded to fetches so a new question or Back can abort the previous request.
- Give each action a `run` that accepts its `AbortSignal`, resolve with the done label (for example `"Created ENG-2481"`), and use `doneMeta` when the result is simulated. An action without `run` completes immediately.
- `labels` overrides chrome and accessible strings only. Built-in sample content (default items, default questions, simulated answers) is controlled by passing `items`, `suggestedQuestions` and `onAsk`; pass `model={{ name, mark }}` to change the model.
- Default items' group headings follow `labels.pages`, `labels.actions` and `labels.connectedApps`. Custom item group headings are whatever strings you put in `item.group`.
- Keep item labels short and put context in `meta`; use `group` to section results, `keywords` for synonyms, and `searchOnly` to keep extra rows searchable without crowding the idle list.
- Use the exported marks or any `ReactNode` with `aria-hidden`. Brand marks are sample content, never an implied endorsement. Do not add props beyond the declared API.
