# Search Results

A faceted workspace search page with suggestions, facet counts that follow the query, filter chips, mixed doc, person and file results with highlighted matches, a gliding keyboard cursor and a preview pane.

## When to use

- A full search page for a workspace or knowledge base that returns several kinds of things at once.
- Search where people narrow by type, team, and date, and want to read a match before opening it.

## When not to use

- Use command-palette for quick jump to navigation from any screen.
- Use product-listing for a storefront grid filtered by price, color, and size.
- Use customers-table or sortable-data-table when results are records to compare in columns.

## Installation

```bash
npx shadcn@latest add @arsh/search-results
```

Installs the block plus its `arsh-brand-icons` and `arsh-motion-tokens` registry dependencies. The Arsh foundation tokens (`foundation.css`) must already be present in the host app; the block never overwrites them.

## Usage

```tsx
import { SearchResults } from "@/components/arsh/blocks/search-results";

export function WorkspaceSearch({ items }) {
  return (
    <SearchResults
      results={items}
      workspace="Acme"
      defaultQuery=""
      latency={0}
      onSearch={(query) => track("search", { query })}
      onOpen={(result) => router.push(`/${result.kind}/${result.id}`)}
    />
  );
}
```

The root fills its parent (`h-full w-full`), so give it a sized container. Render `<SearchResults />` with no props for the bundled sample workspace.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `results` | `SearchResult[]` | sample workspace | Everything that can be found: docs (`title, path, snippet, body, author, updated, readMinutes`), people (`person, title, role, snippet, email, location, owns`), and files (`title, ext, size, snippet, owner, updated, pages?`), each with an `id` and a `team`. |
| `teams` | `SearchTeam[]` | six sample teams | Team facet options (`{ id, label }`) in display order. |
| `recentSearches` | `string[]` | sample recents | Recent queries shown first in the suggestions. Runs are added to the front, up to five. |
| `suggestedSearches` | `string[]` | sample suggestions | Suggested queries shown under recent ones and offered again when nothing matches. |
| `defaultQuery` | `string` | `"onboarding"` | Query shown and run on first render. |
| `defaultSort` | `"relevance" \| "newest" \| "title"` | `"relevance"` | Initial sort: best match, newest first, or A to Z. |
| `today` | `string` | `"2026-09-24"` | ISO day that relative dates and the edited range are measured from, so server and client render the same labels. |
| `workspace` | `string` | `"Northwind"` | Workspace name used in the placeholder and the region label. |
| `latency` | `number` | `650` | Simulated query time in milliseconds while skeletons show. `0` shows results at once. |
| `onSearch` | `(query: string) => void` | – | Called each time a query runs, from Enter, a suggestion, a spelling fix, or an empty-state suggestion. |
| `onOpen` | `(result: SearchResult) => void` | – | Called when the preview's primary action (Open doc, View profile, Download) completes. |
| `className` | `string` | – | Class on the root section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| `/` | Focuses the query from anywhere on the page, unless another field has focus. |
| Arrow down / Arrow up in the query | Moves through recent and suggested searches; with the list closed, Arrow down moves into the results. |
| Enter in the query | Runs the highlighted suggestion or the typed query. |
| Escape in the query | Closes the suggestions, then clears the text. |
| Arrow down / Arrow up, J / K | Moves the result cursor; Arrow up on the first result returns to the query. |
| Home / End | Jumps to the first or last result. |
| Enter / Space on a result | Opens it: the preview pane follows on wide layouts, and a sheet opens on narrow ones. |
| Escape in the results | Returns focus to the query. |

## Accessibility

- The query is a combobox with `aria-activedescendant` into a grouped listbox of recent and suggested searches.
- Results are one listbox with `aria-activedescendant`, so a screen reader hears each result's title, meta, and snippet as the cursor moves.
- Result counts and loading are announced in a polite status region; the results region sets `aria-busy` while skeletons show.
- Facets are fieldsets with legends; each option is a labeled checkbox, and options with no matches are disabled rather than hidden.
- The last-edited range is a two-thumb slider with named thumbs and month value text.
- Keyboard position shows through the gliding fill, never a focus ring. Highlights use `mark` elements, and matches are never shown by color alone.

## Motion

- One neutral fill glides between results on a no-overshoot spring as the cursor moves, by keyboard or pointer.
- The result count rolls when results grow or a filter narrows them, in tabular numerals.
- New result sets crossfade with a short rise; the preview pane crossfades per result. Skeletons share the result grid, so nothing shifts when results land.
- The suggestions menu scales in from the query bar; the chip row opens and closes on a smooth spring.
- Reduced motion removes travel and the skeleton pulse and keeps plain fades.

## Responsive & RTL

- From 1120px wide the layout is facets, results, and a preview pane; below that the preview opens in a bottom sheet.
- Below 680px the facets move into a filters sheet with a sticky Clear all and Show results footer, and the query bar gains a Filters button with a count.
- Rows and sheet controls keep 44px touch targets; titles truncate to one line and snippets clamp to two.
- Layout decisions use a container query, so the block adapts to its column, not the window.
- Fully logical RTL: the facet rail, preview pane, chips, and slider mirror with `dir="rtl"`, while Latin titles, emails, and dates stay bidi-isolated.

## Notes for AI agents

- Map your index to the three result shapes; keep snippets to the sentence that contains the match, since highlighting reads the query terms.
- Facet counts are disjunctive within a group: each option counts what you would see if you added it. Keep that behavior when counts come from a server.
- Relevance ranks title matches above meta and snippet matches and keeps your index order within a tier, so pre-sort `results` by your own relevance if you have one.
- Pass `latency={0}` and drive loading from your own fetch by swapping `results` when a query resolves.
- Person and author avatars are gradient orbs keyed by a `hue` number; swap in real photos by replacing the `Orb` in `parts.tsx` if your index has them.
- File rows for Figma files use the real Figma mark from `arsh-brand-icons`; other extensions use Lucide file glyphs.
