# Card to article

Story cards that open into full articles with one seamless morph and shrink back into their exact slot when dragged down.

## When to use

- Blogs, journals, and changelogs where each entry has a strong image.
- Case study and portfolio grids.
- Editorial landing sections that preview stories without leaving the page.

## When not to use

- Use a normal link to a page when articles are long or need their own URL and SEO.
- Use expandable-card for small inline details.
- Text-only lists with no imagery.

## Installation

```bash
npx shadcn@latest add @arsh/card-to-article
```

## Usage

```tsx
import { CardToArticle } from "@/components/arsh/components/card-to-article";

const posts = [
  {
    id: "glass-house",
    tag: "Case study",
    title: "A house built for summer",
    meta: "5 min read",
    image: "/media/photos/pool-house.jpg",
    imageAlt: "A modern glass house beside a long pool",
    body: <p>The brief was simple and a little unreasonable...</p>,
  },
];

export function Journal() {
  return <CardToArticle items={posts} />;
}
```

## API reference

### CardToArticle

A grid of story cards; a card opens into a full scrolling article with a shared element morph and closes back into its slot.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` (required) | `ArticleItem[]` | – | Each item has id, title, image, imageAlt, body, and optional tag and meta. |
| `value` | `string \| null` | – | Id of the open article. Leave it out for uncontrolled use. |
| `defaultValue` | `string \| null` | `null` | Initially open article when uncontrolled. |
| `onValueChange` | `(id: string \| null) => void` | – | Called when an article opens or closes. |
| `aspectRatio` | `number` | `4 / 3` | Ratio of the card and the article hero. They match, so the morph is a pure scale with no distortion. Below 520px of container width the default flips to 3 / 4 portrait cards. |
| `closeLabel` | `string` | `"Close article"` | Accessible name of the close button. |
| `className` | `string` | – | Extra class on the root. |

Article body typography is styled for plain `p` and `blockquote` elements; a byline row can be composed inside `body` as regular markup.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter / Space | Opens the focused card. |
| Escape | Closes the article and returns focus to its card. |
| Tab | Stays inside the open article. |

## Accessibility

- Cards are buttons with aria-haspopup="dialog" and aria-expanded.
- The open article is a modal dialog labelled by its title, with focus moved to the close button and trapped inside.
- Closing returns focus to the card it came from.
- Page scroll is locked while the article is open, keeping the scrollbar's space so nothing shifts.

## Motion

- The card itself becomes the article: its box and corners spring to the sheet while the hero scales as one piece, so image and title never distort.
- The body rises in after the morph; the close button pops in last.
- Drag down on touch, drag the hero with a mouse, or pull past the top with a trackpad: the sheet shrinks and drops with the gesture and closes past a threshold or on a flick.
- Closing re-measures the card's slot and lands flush in it, no bounce. A reading progress bar tracks the scroll.
- Reduced motion opens and closes without travel.

## Responsive & RTL

- Two columns; below 520px of container width the cards turn portrait (3 / 4) so titles stay readable.
- The article fills the screen with a 12px margin on phones and caps at 680px wide on desktop.
- Title and tag sizes follow the hero's own width through container units.
- Logical properties throughout: tag, caption, close button, progress bar, and quote rule mirror under `dir="rtl"`.

## Notes for AI agents

- Keep every image the same ratio as aspectRatio so the hero scales cleanly.
- Titles are drawn on the photo in white over a legibility scrim; pick photos with calm lower areas.
- Use onValueChange to sync the open article with the URL for deep links.
