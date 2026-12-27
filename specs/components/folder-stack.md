# Folder stack

> A folder that falls open and fans its photos out like a hand of cards, with a fly-out preview.

- Type: Component (special)
- Access: Arc Pro
- Page: https://uiarc.dev/components/folder-stack
- Markdown: https://uiarc.dev/components/folder-stack/markdown
- Source file: `registry/components/folder-stack/folder-stack.tsx`
- Dependencies: motion, lucide-react
- Keywords: special, gallery, motion, new, folder animation, folder hover effect, fan out cards, hand of cards, photo folder, animated folder react, file preview, moodboard component

## When to use

- A hero or empty state that shows what a folder, album, or project contains at a glance.
- Attachment previews where opening the folder should feel tactile and fun.
- Portfolio or moodboard pages that want a playful, memorable reveal.

## When not to use

- File managers and dense lists where people scan many files; use a table or grid.
- More than about seven files; the hand gets crowded.
- Non-image files without thumbnails.

## Installation

Folder stack is part of Arc Pro. The live preview is public; the source and install command need Pro.

### CLI with a Pro token

1. Create a token in your account and set it in the environment (or `.env.local`). Never commit it.

```bash
export ARC_PRO_TOKEN=arc_pro_...
```

2. Add the Pro registry to `components.json`:

```json
{
  "registries": {
    "@uiarc": "https://uiarc.dev/r/{name}.json",
    "@uiarc-pro": {
      "url": "https://uiarc.dev/r/pro/{name}.json",
      "headers": {
        "Authorization": "Bearer ${ARC_PRO_TOKEN}"
      }
    }
  }
}
```

3. Install:

```bash
npx shadcn@latest add @uiarc-pro/folder-stack
```

### Manual

Signed-in Pro members can copy the source from the Manual tab on the docs page.

- Plans: https://uiarc.dev/pricing
- Create a Pro token: https://uiarc.dev/account#pro-access
- Setup guide: https://uiarc.dev/docs/ai#pro-access

## Usage

```tsx
import { FolderStack } from "@/components/arc/folder-stack/folder-stack";

const files = [
  { id: "chair", src: "/media/photos/lounge-chair.jpg", alt: "Oak lounge chair", title: "lounge-chair.jpg" },
  { id: "lamp", src: "/media/photos/ceramic-lamp.jpg", alt: "Ceramic lamp", title: "ceramic-lamp.jpg" },
  { id: "throw", src: "/media/photos/linen-throw.jpg", alt: "Linen throws", title: "linen-throw.jpg" },
];

export function Moodboard() {
  return <FolderStack items={files} label="Moodboard" />;
}
```

## API reference

### FolderStack

A folder with photos peeking over the rim. Hover or click and the front flap falls open while the files rise into a fanned hand of cards; click a file to fly it into a preview, and close the folder to tuck every file back in.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` (required) | `FolderStackItem[]` | – | Files in the folder: { id, src, alt, title? }. The first maxVisible are fanned; the label counts all of them. |
| `label` (required) | `string` | – | Folder name, shown under the folder and used for its accessible name. |
| `open` | `boolean` | – | Controlled open state. |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` | – | Called when hover, click, or Escape asks to open or close. |
| `openOnHover` | `boolean` | `true` | Opens while a mouse rests on the folder and closes when it leaves, unless the folder was clicked open. Touch and keyboard always use click. |
| `onPreview` | `(item: FolderStackItem \| null) => void` | – | Called with the file that opened as a preview, and with null when the preview closes. |
| `maxVisible` | `number` | `5` | Most files fanned at once. |
| `className` | `string` | – | Extra class on the stage. Set --folder-stack-height to change its height (default 400px). |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter / Space on the folder | Opens or closes the folder. |
| Tab | Moves through the fanned files once the folder is open. |
| ArrowLeft / ArrowRight | Moves between files in the hand; the focused file lifts. |
| Enter / Space on a file | Opens it as a preview and moves focus to the close button. |
| Escape | Closes the preview and returns focus to its file; pressed again, closes the folder. |

## Accessibility

- The folder is a button with aria-expanded and aria-controls pointing at the list of files, named with the folder name and file count.
- Files are buttons named "Preview" plus the file title. The list is inert while the folder is closed, so peeking files are not in the tab order.
- The preview is a dialog labelled by the file title, with a close button that receives focus.

## Motion

- The flap falls open on a slightly bouncy spring while files fan out from the middle outward with a 35ms stagger.
- Hovering or focusing a file lifts it and nudges its neighbours apart; closing tucks files back in on a critically damped spring.
- The preview flies the file from its place in the hand to the centre on the morph spring while the other files settle back into the folder behind a blurred scrim; closing reverses both in one motion.
- Every pose is a spring target, so hovering in and out mid-flight redirects from wherever the cards are.
- Reduced motion swaps poses instantly and keeps only the scrim fade.

## Responsive behavior

- The fan's radius and card scale follow the stage width, down to 55% on narrow phones, so the hand fits at 320px.
- Hover opening only applies to a mouse; touch taps the folder to open and tap a file to preview.
- The preview scales down to fit short or narrow stages.

## Performance

- Cards move with transform only, driven by Motion springs; nothing re-lays out while they fly.
- One ResizeObserver tracks the stage size. Images decode asynchronously.

## Notes for AI

- Use it for a small set of images that belong together: a moodboard, an album, attachments on a message, a project's assets.
- Give each item a short title; it names the file button and captions the preview.
- The component is a fixed height stage (400px) with the folder at the bottom. Leave it room; set --folder-stack-height to change it.
- For large galleries use lightbox-gallery or photo-grid; the fan is designed for three to seven files.

## Related

- [Lightbox gallery](https://uiarc.dev/components/lightbox-gallery/markdown): A masonry grid where photos zoom from their slot into a viewer you can swipe, pinch, and drag away.
- [Photo grid](https://uiarc.dev/components/photo-grid/markdown): Pinch through zoom levels and open any photo straight from its cell.
- [Card stack](https://uiarc.dev/components/card-stack/markdown): Review a deck one card at a time, with a throw and an undo.

## Also in galleries

- [Product gallery](https://uiarc.dev/components/product-gallery/markdown): A product gallery with a hover magnifier, gliding thumbnails, and color and size variants that crossfade photos.
- [Cover flow](https://uiarc.dev/components/cover-flow/markdown): A depth rail of images you can throw, with soft grounded shadows and a quiet reflection.
- [Infinite moodboard](https://uiarc.dev/components/infinite-moodboard/markdown): An endless board of photos you can throw around with momentum, where a click grows any photo to fill the frame.
- [Gradient mesh](https://uiarc.dev/components/gradient-mesh/markdown): A mesh gradient editor. You drag colour points around a live WebGL canvas and they blend smoothly. You can add points with a double click or remove them, recolour a point or the base from a floating glass inspector, add grain, and switch on a drift animation that loops without a seam. It exports as CSS that renders the same image, or as a 2400px PNG.

## Guidance for AI tools

Folder stack: A folder that falls open and fans its photos out like a hand of cards, with a fly-out preview. Follow the declared prop types and do not invent props. Keep keyboard access, reduced motion support, and both light and dark themes intact when adapting it.

Full library index: https://uiarc.dev/llms.txt
