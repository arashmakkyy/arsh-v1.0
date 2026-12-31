# Manifesto Scroll

A manifesto in large type whose words slide into place and light up as you scroll, lock sentence by sentence, and end with a signature that draws itself.

## When to use

- A mission or values section on a company page.
- An editorial moment in a long landing page that deserves slow reading.

## When not to use

- A single paragraph inside other content that only needs a scroll highlight.
- Long copy or anything people need to skim.

## Installation

```bash
npx shadcn@latest add @arsh/manifesto-scroll
```

Requires the Arsh foundation tokens (`foundation.css`) in the host app. The `motion` package is installed as a dependency.

## Usage

```tsx
import { ManifestoScroll } from "@/components/arsh/blocks/manifesto-scroll";

export function Manifesto() {
  return (
    <ManifestoScroll
      scroll="page"
      sentences={["We build for people who *ship.*", "Small teams, *sharp tools.*"]}
      signatory={{ name: "Ada Park", role: "Founder" }}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `sentences` | `string[]` | built-in manifesto | Sentences in reading order. Wrap a phrase in asterisks to keep it highlighted once its sentence locks. |
| `signatory` | `{ name: string; role?: string }` | `{ name: "Nora Lindqvist", role: "Cofounder, Fieldnote" }` | Who signs it, shown under the drawn signature. |
| `scroll` | `"container" \| "page"` | `"container"` | `container` scrolls inside its own frame; `page` pins to the viewport and reads the page scroll. |
| `length` | `number` | `3.6` | Scroll distance as a multiple of the frame height. |
| `onLockedChange` | `(count: number) => void` | – | Called with the number of locked sentences whenever it changes. |
| `labels` | `Partial<ManifestoScrollLabels>` | English defaults | Accessible names for the region, scroll frame, and signature. |
| `className` | `string` | – | Class on the root section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Focuses the scroll frame in container mode. |
| Arrow keys / Space / Page down | Scroll the manifesto. |

## Accessibility

- The text is real text in reading order; highlight and ink layers are aria-hidden duplicates.
- In container mode the frame is a focusable region named "Manifesto, scroll to read".
- The signature is an image named "Signed", followed by the signatory's name.

## Motion

- Scroll progress is smoothed by a spring so the type moves evenly on wheels and trackpads.
- Each word eases from a small offset and tilt into place as it lights; several words light at once, like a reading head.
- On lock, words press to 94% and spring back with a 20ms stagger while their color settles from highlight to ink; the marked phrase keeps the highlight.
- The signature path draws with scroll, then the name rises in.
- Reduced motion removes offsets, tilts, and the press; words still light up with scroll and the signature still draws.

## Responsive & RTL

- Type scales with the container from 20px to 32px.
- The frame is 86% of the viewport height, clamped between 540px and 860px, in container mode.
- The progress rail shortens on narrow containers.
- Layout uses logical properties throughout, so the signature, signatory, and rail mirror cleanly in RTL while Latin sentences keep their reading order.

## Notes for AI agents

- Keep it to three to five short sentences, about 40 words; everything must fit the pinned frame.
- Highlight one phrase per sentence at most.
- Use `scroll="page"` on a real landing page; container mode is for previews and embeds.
- The highlight derives from `--series-1`, which follows the accent and falls back to blue for a neutral accent.
