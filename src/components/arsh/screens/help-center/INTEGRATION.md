# Help Center

A complete help center workspace screen: an article library grouped by collection with drag-to-reorder, a reader that edits and publishes in place, an insights panel with outline, views, votes and landing searches, a live preview of the public help site with instant search, search insights that turn missed searches into drafts, and a reader feedback inbox. The sidebar carries the workspace switcher, collections with counts, and a quarterly review meter that opens the review queue.

## When to use

- Managing a help center or knowledge base: writing, ordering and publishing articles.
- Seeing which articles readers find helpful and what they search for.
- Previewing the public help site next to its admin, with instant search and helpful votes.

## When not to use

- Developer API reference with a deep nav tree; use a docs sidebar instead.
- A short FAQ on a marketing page; use an FAQ section instead.
- Live chat with support; use a support conversation screen instead.

## Installation

```bash
npx shadcn@latest add @arsh-pro/help-center
```

Install the Arsh foundation tokens once in your host app and import `foundation.css` before this screen. The screen fills 100% of its parent, so give the parent a definite height.

## Usage

```tsx
import { HelpCenter } from "@/components/arsh/screens/help-center";

export function HelpAdmin({ articles, categories }) {
  return (
    <div style={{ height: "100dvh" }}>
      <HelpCenter
        brand="Acme"
        articles={articles}
        categories={categories}
        onArticleOpen={(article) => router.replace(`/admin/help/${article.id}`)}
        onArticleChange={(article) =>
          fetch(`/api/help/${article.id}`, { method: "PUT", body: JSON.stringify(article) })
        }
        onReorder={(collection, ids) =>
          fetch(`/api/help/collections/${collection}/order`, {
            method: "PUT",
            body: JSON.stringify(ids),
          })
        }
        onFeedback={(articleId, helpful, comment) =>
          fetch("/api/help/feedback", {
            method: "POST",
            body: JSON.stringify({ articleId, helpful, comment }),
          })
        }
      />
    </div>
  );
}
```

With no props it renders a complete sample workspace (21 articles in 6 collections) so you can evaluate every page before wiring your CMS.

## API reference

### HelpCenter props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `articles` | `HelpArticle[]` | sample articles | Articles with id, title, categoryId, summary, updated display string, reading minutes, sections of paragraphs and optional steps, plus optional status (`published`, `draft`, `review`), views, votes, helpfulVotes, author, reviewed, reviewedThisQuarter, reviewDue, curated `popular` position, `landingQuery`, generic brand `mark`/`logoUrl`, and visibility (`public` = Everyone, `internal` = Customers). Array order is the order readers see inside a collection. |
| `categories` | `HelpCategory[]` | sample categories | Collections with id, name, description, an icon key (`start`, `billing`, `team`, `integrations`, `security`, `troubleshooting`, or any string) and an optional tone. |
| `brand` | `string` | `"Fernway"` | Product name in the workspace switcher and on the help site. |
| `heading` | `string` | `"How can we help?"` | Heading above the big search on the help site. |
| `suggestions` | `string[]` | `["invoice", "single sign-on", "slack"]` | Quick searches under the help site search. |
| `defaultArticleId` | `string` | – | Selects and opens this article on mount, for deep links. |
| `defaultPage` | `"articles" \| "site" \| "insights" \| "feedback"` | `"articles"` | The page that opens first. |
| `search` | `(query, articles) => HelpArticle[]` | `searchArticles` | Ranks results for the article list and the help site. The default requires every word and ranks title matches above summary and body matches. |
| `searches` | `HelpSearchQuery[]` | sample queries | Top searches with count, click rate and the article they land on, for Search insights and the article panel. |
| `insights` | `{ searches, openedRate, noResultsRate, ticketsAvoided }` | sample totals | Headline Search insights totals for the 30-day range; other ranges scale the counts. |
| `missedSearches` | `HelpMissedSearch[]` | sample queries | Searches that found nothing. Draft article turns one into a new draft. |
| `feedback` | `HelpFeedbackItem[]` | sample comments | Reader comments with the article, vote, name, company, avatar, date and resolved flag. |
| `viewer` | `{ name, avatar?, email? }` | Jordan Reyes | The person signed in. New drafts are theirs and Only my articles filters by them. |
| `siteUrl` | `string` | `"https://help.fernway.app/articles"` | Base URL for copied article links. |
| `onArticleOpen` | `(article) => void` | – | Called when an article is selected or opened on the help site. |
| `onArticleChange` | `(article) => void` | – | Called with the whole article after an edit, a collection move, publishing or unpublishing. |
| `onReorder` | `(categoryId, articleIds) => void` | – | Called when the order inside a collection changes. |
| `onFeedback` | `(articleId, helpful, comment?) => void \| Promise<void>` | – | Records a vote and optional comment from the help site. |
| `onContact` | `() => void \| Promise<void>` | – | Opens your support channel from the help site. Without it the preview simulates a sent request. |
| `labels` | `Partial<HelpCenterLabels>` | English defaults | Override any UI string; templates use `{count}`-style placeholders. |
| `hideHeader` / `headerSlot` | `boolean` / `ReactNode` | – | Hide the breadcrumb header or add host chrome to its end. |
| `logo` / `logoUrl` | `ReactNode` / `string` | geometric initial | Workspace mark in the sidebar switcher. |
| `className` | `string` | – | Extra class on the root. |

Exported types: `HelpArticle`, `HelpArticleSection`, `HelpArticleStatus`, `HelpCategory`, `HelpSearchQuery`, `HelpMissedSearch`, `HelpFeedbackItem`, `HelpViewer`, `HelpVisibility`, `HelpPage`, `HelpCenterLabels`, `HelpCenterProps`. The default ranker is exported as `searchArticles`.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| `/` | Focuses the article search. |
| Arrow down / Arrow up | Moves the selection through the article list; also moves through help site results. |
| Home / End | Selects the first or last article. |
| Enter or Arrow right (Arrow left in RTL) | Opens the selected article. On phones the reader slides over the list. |
| Alt + Arrow up / down | Moves the selected article up or down inside its collection, in site order. |
| Arrow left / right | Moves between status, range, visibility and feedback filters. |
| Escape | Clears a search, closes a picker or sheet, and leaves the title field. |
| Command K | Focuses the sidebar search, which filters the navigation. |

## Accessibility

- The article list is a listbox per collection with one tab stop that follows the selection; moves are announced politely through a live region.
- The drag handle is pointer only; Alt with the arrow keys performs the same reorder from the keyboard.
- The collection picker is a popover listbox with `aria-activedescendant`, returns focus on Escape and closes on Tab. Sort and menus use dropdown primitives; status, range, visibility and feedback filters are radio groups with a sliding highlight.
- Sidebar collection rows name their article count and unpublished count. Copy link keeps one accessible name and announces success or failure.
- Help site search is a combobox with a listbox of options and a polite result count. Articles use real headings, and outline links move focus to their heading with `aria-current`.
- Status is always an icon plus a word (globe for published, pencil for draft, clock for in review); votes and review state pair colour with a word.

## Motion

- Filters slide a white pill highlight on a responsive spring; sidebar collections, the outline and picker options fill in place.
- Selecting an article fills the row at once and the reader crossfades/slides once; the outline follows scrolling and fills the current heading in place.
- Dragging lifts the row with a floating shadow while siblings make room on the smooth spring. Figures count up; resolved comments and covered missed searches collapse their gap as they leave. Publish and Unpublish share one width so neighbours never shift.
- On phones the reader slides in over the list in about 200ms. `prefers-reduced-motion` removes travel, springs and counting while keeping every state change.

## Responsive & RTL

- The article panel starts closed. From 1080px it opens beside the page; below that it opens as a sheet from the end side. Below 900px the navigation is a sheet too, and the floating card goes full-bleed.
- Below 700px the article list fills the page and the reader slides over it with a back button. Below 600px the toolbar wraps and row meta collapses.
- Topic cards go three to two to one column; insight figures go four to two.
- All layout uses logical properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`), directional icons and sheet/reader slides mirror in `dir="rtl"`, and arrow-key logic is direction-aware. Both `.dark` and `[data-theme="dark"]` and all 8 `data-accent` presets are supported through foundation tokens.

## Notes for AI agents

- Give the parent a definite height; the screen fills 100% of it and every region scrolls internally.
- Persist edits through `onArticleChange` and order through `onReorder`. The screen keeps its own working copy of articles, feedback and missed searches, so pass new data with a React `key` to reset it.
- Article sections are plain paragraphs and steps. New drafts hold plain text until published, when blank lines become paragraphs.
- Brand marks are generic: pass `mark` text or `logoUrl` per article, or a `logo` node for the workspace; nothing is hardwired to a specific vendor.
- All UI strings come from `labels`; override them for localization instead of editing component files. Label fields are plain strings with `{placeholder}` templates.
- Filtering, ranking and grouping run in memory per keystroke; pass a server-backed `search` past a few thousand articles.
