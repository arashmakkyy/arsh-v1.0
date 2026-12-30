# Code Review

A pull request review in one card. File tabs show which files are viewed and
which have open conversations, with a progress bar beside them; the selected
file shows its path, diffstat and a Viewed checkbox above a syntax tinted
unified diff. Hover a line, or focus its line number, and an add comment mark
appears in the gutter; press it to open a comment box under the line,
optionally with a suggested change. Threads carry comments, an optional
suggestion with Apply, Reply and Resolve. Applying a suggestion rewrites the
diff in place and folds the thread to one line; Approve submits the review
with your pending comments and morphs into an Approved state.

## When to use

- Reviewing a pull request with line comments and suggestions.
- An internal tool that approves generated code changes file by file.
- A review queue where viewed state and pending comments matter.

## When not to use

- Showing one read-only snippet; use the code block component.
- Watching an agent write code live; use agent-run.
- Comparing two text documents without review actions.

## Usage

```tsx
import { CodeReview } from "@/components/arsh/blocks/code-review";

export function PullRequestReview({ pr, files, threads }) {
  return (
    <CodeReview
      pull={pr}
      files={files}
      threads={threads}
      onApplySuggestion={(thread, lines) => api.commitSuggestion(pr.number, thread.id)}
      onSubmitReview={({ event, body, comments }) => api.submitReview(pr.number, { event, body, comments })}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `pull` | `PullRequest` | sample pull request | Title, number, head/base branches, commit count, author. Shown in the header. |
| `files` | `ReviewFile[]` | 5 sample files | Changed files as tabs. Lines are hunk headers with `oldStart`/`newStart`, then `ctx`/`add`/`del` lines; numbers are derived. |
| `threads` | `ReviewThread[]` | 2 sample threads | Conversations anchored under a line id, with comments, resolved state and an optional suggestion. Resolved threads start folded. |
| `viewer` | `Person` | Olivia Bennett | The reviewer; new comments and replies are written as them. |
| `defaultFileId` | `string` | first file with an open conversation | File shown first. |
| `labels` | `CodeReviewLabels` | English defaults | Override button/band wording. |
| `onComment` | `(thread) => void` | – | A line comment was added; it stays pending until approval. |
| `onReply` | `(threadId, comment) => void` | – | A reply was posted. |
| `onResolve` | `(threadId, resolved) => void` | – | A conversation was resolved or reopened. Applying a suggestion resolves its thread. |
| `onApplySuggestion` | `(thread, lines) => void` | – | After a suggestion is applied, with the file's new diff lines. Commit on your server here. |
| `onViewedChange` | `(fileId, viewed) => void` | – | A file was marked viewed or not. |
| `onSubmitReview` | `(review) => void \| Promise<void>` | simulated submit | Sends the approval with pending comments. A pending promise shows progress; a rejection shows Try again. |
| `className` | `string` | – | Class on the root element. |

## Notes for AI agents

- Anchor threads by line id, not line number, so they stay attached after
  suggestions rewrite the file.
- Suggestions only replace new-side lines: added lines are swapped, unchanged
  lines become deletions followed by the new lines. The block updates the
  diff optimistically; keep the commit on your server.
- Keyboard: arrows/Home/End in the file tabs and on line numbers, Enter/Space
  opens the comment box, Cmd/Ctrl+Enter posts, Escape closes and refocuses.
- Below 560px card width the header stacks, progress moves above the tabs,
  tabs scroll sideways and one line-number column remains.
- Fully logical RTL: the diff itself stays LTR (code), chrome and threads
  mirror. Reduced motion applies changes at once.
