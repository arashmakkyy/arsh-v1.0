# Feature Voting

A public feature request board in one card. Vote counts roll digit by digit and the vote button fills with the accent when you vote. Top, New and Trending reorder the rows with one smooth move. A built-in composer suggests similar requests as you type, so people vote instead of posting duplicates.

## When to use

- A public feature request page where customers vote and suggest ideas.
- An in-app Give feedback panel that shows what is planned and shipped.
- A customer portal that needs to deflect duplicate requests before they are posted.

## When not to use

- A full roadmap with columns per stage: use a kanban style board.
- One-off feedback on a single page or screen: use a short feedback form.
- Release notes of what already shipped: use a changelog feed.

## Installation

```bash
npx shadcn@latest add @arsh/feature-voting
```

Requires the Arsh foundation tokens in the host app. Brand marks for Linear, Okta, Slack, Notion, GitHub and Figma come from the shared `arsh-brand-icons` registry item.

## Usage

```tsx
import { FeatureVoting } from "@/components/arsh/blocks/feature-voting";

export function RoadmapBoard({ requests, user }) {
  return (
    <FeatureVoting
      requests={requests}
      currentUser={{ name: user.name, src: user.avatarUrl }}
      onVote={async (id, voted, signal) => {
        const response = await fetch(`/api/requests/${id}/vote`, {
          method: voted ? "POST" : "DELETE",
          signal,
        });
        if (!response.ok) throw new Error("Vote not saved");
      }}
      onSubmit={async (draft, signal) => {
        const response = await fetch("/api/requests", {
          method: "POST",
          body: JSON.stringify(draft),
          signal,
        });
        if (!response.ok) throw new Error("Request not posted");
        return response.json();
      }}
      onOpenRequest={(id) => router.push(`/roadmap/${id}`)}
    />
  );
}
```

With no props it renders a sample board with simulated live votes.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `requests` | `FeatureRequest[]` | sample board | `{ id, title, status?, votes, comments, createdAt, trend?, tag?: { label, mark? }, voters?, voted? }`. A new array replaces the board and re-applies the current sort. |
| `title` | `string` | `"Feature requests"` | Heading of the card. |
| `description` | `string` | `"Vote on what we build next. We read every request."` | One muted line under the heading. |
| `defaultSort` | `"top" \| "new" \| "trending"` | `"top"` | Sort applied on mount. |
| `onSortChange` | `(sort: FeatureSort) => void` | – | Called when someone picks Top, New or Trending. |
| `onVote` | `(id, voted, signal) => void \| Promise<void>` | – | Called after the optimistic vote. Reject to roll back. The signal aborts when the same request is toggled again. Without it, votes are simulated. |
| `onSubmit` | `(draft, signal) => Promise<FeatureRequest \| void>` | – | Posts a new request. Resolve with the saved request, or nothing to add the draft as Under review with your vote. Reject to keep the composer open with an error. |
| `findSimilar` | `(query, requests) => FeatureRequest[]` | `findSimilarRequests` | Duplicate finder used while typing; the first three results show. |
| `onOpenRequest` | `(id: string) => void` | – | Turns each title into a button. |
| `currentUser` | `{ name: string; src?: string }` | `Nathan Cole` | Shown first, as You, in the voters card after they vote. |
| `live` | `boolean` | `true` for the sample board | Drops in a vote from another customer every few seconds while visible. |
| `loading` | `boolean` | `false` | Four placeholder rows at the same row height. |
| `disabled` | `boolean` | `false` | Turns voting and suggesting off, for signed-out visitors. |
| `className` | `string` | – | Class on the root element. |

Also exported: `findSimilarRequests(query, requests, limit = 3)` and `sortRequests(requests, sort)`.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through Suggest a feature, the sort control, then each vote button (and title, when `onOpenRequest` is set). |
| Enter / Space | Votes or removes your vote. Focusing a vote button shows its voters. |
| Arrow keys | Move between Top, New and Trending inside the sort control. |
| Enter | In the title field, posts the request. Cmd or Ctrl + Enter posts from the details field. |
| Escape | Closes the composer and returns focus to Suggest a feature. |

## Accessibility

- Vote buttons are toggle buttons (`aria-pressed`) labelled with the request and its count.
- Statuses are always an icon plus a word, never color alone.
- Every vote, duplicate vote and new post is announced through a polite status region; simulated actions say so.
- The similar requests list is linked to the title field with `aria-describedby`.
- The voters card is decorative (`aria-hidden`); the count is in the vote button's label.

## Motion

- Counts roll only the digits that change, up for a vote and down for an unvote, in tabular numerals.
- Sorting moves rows with one 240ms bounce-free move. Rows never reorder on a live vote.
- The composer, similar list and a newly posted row open by animating their measured height.
- The vote chevron nudges up once when you vote; a new or chosen row gets a brief accent wash.
- With reduced motion, rolls, moves and folds cut to their end state and live votes stop.

## Responsive & RTL

- One column card from 320px up. Below 440px the button reads Suggest, padding tightens and the card goes borderless; below 360px the integration tag hides.
- Titles and the footer truncate with an ellipsis; row height never changes.
- Logical properties throughout, so the board mirrors cleanly in RTL with Latin titles and counts bidi-isolated.
- The voters card appears on hover with a mouse and on keyboard focus; touch skips it.

## Notes for AI agents

- Wire `onVote` and `onSubmit` to your API; both are optimistic and roll back on rejection.
- Pass `findSimilar` backed by your search index or embeddings for large boards.
- Keep the card between 360 and 760px wide; it caps itself at 640px.
- Set `disabled` for signed-out visitors and render your own sign-in prompt next to the card.
- Paginate or virtualize past about 50 rows.
