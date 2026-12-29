# Source Cards

A row of cited sources under an AI answer where cards stream in with real site marks while the model searches, the overflow collapses into a stack of favicons, hovering lifts a preview with the passage, and an inline [n] citation highlights its card.

## When to use

- Citations under an AI search or docs assistant answer.
- Showing live search progress ("Searching 3 of 8") while an agent browses.
- Linking inline [n] references in generated text to the pages they came from.

## When not to use

- A full search results page with many results and filters; use a list layout instead.
- Tool calls with arguments and outputs; use tool-call.
- A single link preview inside prose; use a tooltip or hover card.

## Installation

```bash
npx shadcn@latest add @arsh/source-cards
```

Requires the Arsh foundation tokens, `arsh-motion-tokens` and `arsh-brand-icons` in the host app.

## Usage

```tsx
import { SourceCards, SourceCitation } from "@/components/arsh/source-cards";

<SourceCards
  sources={results}            // [{ title, url, snippet, published }]
  status={searching ? "searching" : "done"}
  total={8}
  query="stripe webhook signature verification"
  duration={2100}
  onSourceClick={(source) => openReader(source.url)}
>
  <p>
    Read the raw body with <code>await request.text()</code> before parsing it <SourceCitation n={1} />
    <SourceCitation n={2} />.
  </p>
</SourceCards>
```

With no `sources` it renders a self-playing demo (`SourceCardsSimulation`, also exported with `scenario: "live" | "error" | "empty"`).

## API reference

### SourceCards

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `sources` | `SourceCardsSource[]` | – | Sources in citation order: source 1 is cited as [1]. Append as results arrive. Leave out for the self-playing demo. |
| `status` | `"searching" \| "done" \| "error"` | `"done"` | Searching shows a spinner, shimmering "Searching", a rolling count and reserved slots. Done shows "7 sources" and the time. Error keeps what arrived and shows "Search failed" with Retry. Done with no sources shows "No sources found". |
| `total` | `number` | – | How many sources the search will return; drives "Searching 3 of 7" and reserves slots. |
| `query` | `string` | – | Shown muted after the status while searching or when nothing was found. |
| `duration` | `number` | – | Search time in ms, shown after the count when done ("7 sources · 2.1s"). |
| `max` | `number` | `3` | Cards shown before the rest collapse into the stack. Grid has max + 1 columns, two below 540px container width. |
| `expanded` / `defaultExpanded` / `onExpandedChange` | `boolean` | `false` | Controls whether the stack is open. |
| `highlighted` / `onHighlightChange` | `number \| null` | – | Controlled highlighted source (1-based). Uncontrolled, a citation click highlights for 2.6s. |
| `onSourceClick` | `(source, n) => void` | – | Makes cards buttons calling this instead of navigating. Without it cards are new-tab links. |
| `onRetry` | `() => void` | – | Shows Retry on error and Search again when nothing was found. |
| `error` | `string` | – | Detail after "Search failed". |
| `hideStatus` | `boolean` | `false` | Hides the status line. |
| `children` | `ReactNode` | – | The answer, between status line and cards; its height springs as it streams. SourceCitation inside it links to the cards. |
| `label` | `string` | `"Sources"` | Accessible name of the source list. |
| `labels` | `Partial<SourceCardsLabels>` | English | Localize UI strings. |
| `className` | `string` | – | Class on the root element. |

### SourceCitation

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `n` (required) | `number` | – | The 1-based source number. |
| `onClick` | `(event) => void` | – | Extra click handler. |
| `className` | `string` | – | Class on the chip. |

### SourceCardsSource

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` (required) | `string` | – | Page title, clamped to two lines on the card. |
| `url` (required) | `string` | – | Full URL. The host becomes the domain and picks the mark: github.com, developer.mozilla.org, stripe.com, vercel.com, wikipedia.org and stackoverflow.com draw their real marks; anything else gets a lettered disc. |
| `id` | `string` | URL | Stable key. |
| `site` | `string` | – | Readable site name for the preview and stack, such as "Stripe Docs". |
| `snippet` | `string` | – | The passage the answer relied on, shown in the hover preview (four lines). |
| `published` | `string` | – | Short date label, such as "Oct 9, 2026". |
| `mark` | `"github" \| "mdn" \| "stripe" \| "vercel" \| "wikipedia" \| "stackoverflow"` | – | Forces a built-in mark when the URL does not match. |
| `icon` | `ReactNode` | – | Custom favicon, drawn at 14px on the card and 16px in the preview. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through citations, the Show all toggle, each card and the stack. A focused card shows its preview. |
| Enter / Space | Opens a card (or calls onSourceClick), opens the stack, or highlights a citation's card. |
| Escape | Closes the open preview. |

## Accessibility

- The cards are a labelled list marked aria-busy while searching; skeleton slots are hidden from assistive technology.
- A polite live region announces status changes once; counts do not announce on every card.
- Each card's name reads number, title and domain, and says when it opens in a new tab. The preview is a tooltip linked with aria-describedby while open.
- SourceCitation is a real button named "Source 2: Request: text() method, developer.mozilla.org"; highlighted state is never color alone because the card also gains an outline.
- Status always pairs an icon with words.
- The demo says in a live region that the search is simulated and that card clicks open nothing.

## Motion

- Cards fade in with a 4px rise in 180ms as they arrive; skeletons crossfade out in 120ms. Nothing bounces.
- Counts roll 5px with tabular numerals in a reserved width.
- The answer's height springs (bounce 0) as it streams so the cards glide down.
- Previews open after a 320ms hover intent, then switch instantly between cards; they fade and rise 4px with a 0.98 scale in 160ms.
- Reduced motion keeps every end state and highlight but drops the rise, scale and skeleton pulse. The demo pauses off screen.

## Responsive behavior

- Wide containers show max + 1 equal columns; below 540px (container query) the grid becomes two columns, with the stack as the last tile.
- Previews align so they never leave the viewport, and drop below the card when there is no room above.
- Citation chips have an enlarged hit area.

## Notes for AI agents

- Use under an assistant message that cites web or docs sources. Keep sources in citation order so [n] maps to card n.
- Stream results by appending to `sources` with `status="searching"` and a `total`; switch to `"done"` when the model starts answering.
- Put the answer inside SourceCards as children when it contains SourceCitation chips; otherwise render SourceCards alone under your own answer and drive `highlighted` yourself.
- Pass `onSourceClick` for in-app reading; omit it for plain new-tab links. Do not wrap cards in your own links.
- Known hosts draw real marks automatically; pass `icon` for other favicons rather than inventing a logo.
