# Comment Thread

> A comment thread with replies, reactions, mentions, editing, deletion, and a resolved state.

- Type: Component
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Comment Thread when you need a comment thread with replies, reactions, mentions, editing, deletion, and a resolved state.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Comment Thread when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/comment-thread
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import {
  CommentThread,
  type CommentAuthor,
  type ThreadComment,
} from "@/components/arsh/components/comment-thread";

const currentUser: CommentAuthor = {
  id: "me",
  name: "Marcus Johnson",
  avatar: "/avatars/marcus.jpg",
};

const comments: ThreadComment[] = [
  {
    id: "c1",
    author: { id: "emma", name: "Emma Collins", avatar: "/avatars/emma.jpg" },
    body: "Love the new spacing scale. Can we tighten the hero padding on mobile?",
    createdAt: "2h",
  },
  {
    id: "c2",
    author: currentUser,
    body: "Done — updated the hero and the feature grid.",
    createdAt: "1h",
    reactions: [{ emoji: "👍", users: ["emma"] }],
  },
];

export function Example() {
  return (
    <CommentThread
      currentUser={currentUser}
      defaultComments={comments}
      title="Hero section"
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `comments` | `ThreadComment[]` | optional | Optional configuration value. |
| `defaultComments` | `ThreadComment[]` | optional | Optional configuration value. |
| `onCommentsChange` | `(comments: ThreadComment[], event: CommentThreadEvent) => void` | optional | Optional configuration value. |
| `currentUser` | `CommentAuthor` | required | The person writing. Their comments can be edited and deleted. |
| `people` | `CommentAuthor[]` | optional | People who can be mentioned. Defaults to everyone in the thread. |
| `resolved` | `boolean` | optional | Optional configuration value. |
| `defaultResolved` | `boolean` | optional | Optional configuration value. |
| `onResolvedChange` | `(resolved: boolean) => void` | optional | Optional configuration value. |
| `title` | `ReactNode` | optional | What the thread is about, shown in its header, such as "Hero headline". |
| `reactions` | `string[]` | optional | Emoji offered by the reaction picker. |
| `placeholder` | `string` | optional | Optional configuration value. |
| `maxDepth` | `number` | optional | Replies deeper than this attach to the deepest allowed parent. Defaults to 2. |
| `nowLabel` | `string` | optional | Label for comments written now. |
| `labels` | `CommentThreadLabels` | optional | Words for localization. Leave out any key to keep its English default. |
| `className` | `string` | optional | Optional configuration value. |

## Keyboard interactions

- Follows native HTML and ARIA keyboard behavior for its interactive elements; focus states use the shared focus token.
- Tab moves focus through interactive controls in document order and Enter or Space activates the focused control where applicable.

## Accessibility

- Uses semantic HTML and ARIA attributes where the interaction requires them.
- Respects the shared focus ring tokens and remains legible across light, dark, and all eight accent presets.

## Motion

- Uses Motion with shared `motionTokens` presets and honors `useReducedMotion()` so spatial movement is replaced with instant or faded state changes.

## Responsive & RTL

- Built with logical utilities and logical CSS properties, so spacing, alignment, and directional motion mirror automatically under `dir="rtl"`.
- Uses fluid widths and container-aware layout so the item composes cleanly inside desktop, tablet, and mobile containers.

## Notes for AI agents

- Import CommentThread from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
