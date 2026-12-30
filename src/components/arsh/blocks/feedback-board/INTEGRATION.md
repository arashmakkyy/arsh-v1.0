# Feedback Board

A feature request board: post an idea, upvote with a rolling count, sort by top or new, filter by status, and expand a request in place to read and add comments. While a title is typed, similar requests appear so people vote instead of posting duplicates.

## When to use

- A public or in-app board where customers suggest and vote on features.
- Beta programs that need a lightweight place for requests and team replies.

## When not to use

- One-to-one support conversations; use a support conversation or support widget instead.

## Installation

```bash
npx shadcn@latest add @arsh/feedback-board
```

Install the shared foundation once in the host app; this item never overwrites it.

## Usage

```tsx
import { FeedbackBoard } from "@/components/arsh/blocks/feedback-board";

export function FeedbackPage({ requests, user }) {
  return (
    <FeedbackBoard
      defaultRequests={requests}
      currentUser={{ name: user.name, avatar: user.avatar }}
      onSubmit={(draft) => createRequest(draft)}
      onVote={(id, voted) => vote(id, voted)}
      onComment={(id, text) => comment(id, text)}
    />
  );
}
```

## API reference

### FeedbackBoard

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `requests` | `FeedbackRequest[]` | – | Controlled requests. Pair with `onRequestsChange`. |
| `defaultRequests` | `FeedbackRequest[]` | sample requests | Initial requests when uncontrolled. |
| `onRequestsChange` | `(requests: FeedbackRequest[]) => void` | – | Called with the full list after a vote, a new request, or a comment. |
| `onVote` | `(id: string, voted: boolean) => void` | – | Called after a vote is added or removed. |
| `onSubmit` | `(draft: { title, details, category }) => void` | – | Called with a new request once the title passes validation. The author's vote is added automatically. |
| `onComment` | `(id: string, text: string) => void` | – | Called when a comment is posted. |
| `statuses` | `{ id: FeedbackStatus; name: string }[]` | Under review, Planned, In progress, Complete | Status names for filters and tags. |
| `categories` | `string[]` | `["Feature", "Integration", "Improvement"]` | Category choices in the form. |
| `currentUser` | `{ name: string; avatar?: string }` | `{ name: "You" }` | Author of new requests and comments. |
| `defaultSort` | `"top" \| "new"` | `"top"` | Initial sort. |
| `title` | `string` | `"Feedback"` | Page heading. |
| `className` | `string` | – | Extra class on the root. |

### FeedbackRequest

`id`, `title`, `details`, `category` (strings), `status` (`"review" | "planned" | "progress" | "done"`), `votes` (number), optional `voted`, `author` (`{ name, avatar? }`), `at` (display time), `created` (sort key for New; higher is newer), and `comments` (`{ id, author, text, at, team? }[]`; `team` marks replies from your team with a Team tag).

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Move through New request, status filters, sort, and each request's vote and title. |
| Enter / Space | Toggle a vote, expand a request, or pick a filter. |
| Arrow left / Arrow right | Switch between Top and New. |
| Escape | Close the new request form. |

## Accessibility

- The form validates on submit with an inline error tied to the title through `aria-describedby` and `aria-invalid`.
- Votes are toggle buttons with `aria-pressed` and a label that names the request and count; changes and posts are announced.
- Request titles are buttons with `aria-expanded` that reveal details and comments in place.
- Status always pairs an icon with its name; filters and sort are radiogroups.

## Motion

- Voting hops the arrow and rolls the count. Rows keep their place while you vote and only re-rank when you change sort or filter, so nothing moves under the pointer.
- Sort and filter changes glide rows to their new order. A posted request lands at the top with a brief tint.
- The form, similar requests, errors, and expanded details open on a height spring.
- Reduced motion removes travel and height springs and keeps short fades.

## Responsive & RTL

- Content sits in a centered column under a frosted sticky header.
- Below 640px the toolbar stacks: status filters wrap above the sort switch, and the form's category chips sit above a full-width Post button.
- The relative time hides on phones. Layout uses logical properties throughout, so the board mirrors cleanly in RTL while Latin names, titles, and counts keep their reading order.

## Notes for AI agents

- Use to collect and rank feature requests from customers. Keep the admin side (status changes, merging) in your own tools and pass the result in.
- The similar-requests check is a simple word match on the client. Swap it for server search when the board grows.
- Record votes per signed-in user; the board tracks only the current visitor's vote.
