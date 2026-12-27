# Blog Grid

> A journal-style blog grid with category filters, pagination, an optional featured post, and an in-place article reader.

- Type: Block
- Access: Pro
- Dependencies: `lucide-react`, `motion`, `tailwind-merge`
- Registry dependencies: `arsh-motion-tokens`

## When to use

- Use Blog Grid when you need a journal-style blog grid with category filters, pagination, an optional featured post, and an in-place article reader.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Blog Grid when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/blog-grid
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import { BlogGrid, type BlogPost } from "@/components/arsh/blocks/blog-grid";

const posts: BlogPost[] = [
  {
    id: "quiet-software",
    title: "The case for quiet software",
    excerpt: "Why we removed half the colors and people started finishing work faster.",
    category: "Design",
    date: "2026-09-18",
    readTime: 7,
    author: { name: "Jasmine Brooks", role: "Design lead", avatar: "/avatars/jasmine.jpg" },
    image: { src: "/photos/living-room.jpg", alt: "A bright living room with timber beams" },
    body: ["Last spring we ran an experiment.", "Quiet does not mean empty."],
  },
];

export function Example() {
  return (
    <BlogGrid
      title="Journal"
      posts={posts}
      categories={["Product", "Design", "Engineering"]}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | optional | Optional configuration value. |
| `description` | `string` | optional | Optional configuration value. |
| `posts` | `BlogPost[]` | optional | Optional configuration value. |
| `categories` | `string[]` | optional | Category filter labels, in order. "All" is added in front. |
| `category` | `string` | optional | Active category, or "All" (controlled). |
| `defaultCategory` | `string` | optional | Optional configuration value. |
| `onCategoryChange` | `(category: string) => void` | optional | Optional configuration value. |
| `page` | `number` | optional | One based page (controlled). |
| `defaultPage` | `number` | optional | Optional configuration value. |
| `onPageChange` | `(page: number) => void` | optional | Optional configuration value. |
| `pageSize` | `number` | optional | Cards per page below the featured post. Defaults to 6. |
| `showFeatured` | `boolean` | optional | Shows the newest post of the current filter as a large card on page one. Defaults to true. |
| `getHref` | `(post: BlogPost) => string` | optional | Link for each post. When set, cards render as links and the in-place reader is off. |
| `onPostOpen` | `(post: BlogPost) => void` | optional | Called when a post opens, from a link or the in-place reader. |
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

- Import BlogGrid from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
