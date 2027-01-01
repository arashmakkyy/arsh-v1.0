# Spoiler Dust

Hidden text and photos in chat and reviews sit under shimmering particle
dust that drifts and twinkles in place and parts around the pointer like
sand. A tap blows the dust away from the touch point to reveal the
content, and tapping again settles it back. Without children,
`SpoilerDust` renders a sample conversation with a hidden photo, door
code, gift, and time, a revealed count, and a Hide all button.

## When to use

- Plot points, results, or endings in chat, reviews, and comments that
  readers should choose to see.
- Sensitive values shared in a conversation, such as a door code or a
  surprise, and photos that should not show at a glance.

## When not to use

- Use a scratch-card for a reward reveal that should feel like a game,
  with progress and a single payoff.
- Use a password field or a masked value with a show button for
  credentials in forms.
- Avoid long passages; a spoiler is for a phrase or a single image, not
  whole paragraphs.

## Install

```bash
npx shadcn@latest add @arsh/spoiler-dust
```

Dependencies: `lucide-react`, `motion`. No registry dependencies; the
dust engine ships inside the item folder.

## Usage

```tsx
import { Spoiler, SpoilerDust } from "@/components/arsh/spoiler-dust";

export function Review() {
  return (
    <SpoilerDust>
      <p>
        Slow first act, then it never lets go. The twist that{" "}
        <Spoiler label="twist">
          the narrator was the lighthouse keeper all along
        </Spoiler>{" "}
        reframes every chapter.
      </p>
    </SpoilerDust>
  );
}
```

For a photo, pass `media` and size the spoiler with an aspect ratio and
radius; the frosted veil and dust follow its rounded corners:

```tsx
<Spoiler media label="venue photo" className="aspect-[4/3] w-72 rounded-[14px]">
  <img src={venue} alt="The venue bar" className="h-full w-full object-cover" />
</Spoiler>
```

## API reference

### SpoilerDust

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | – | Your own content with Spoiler elements anywhere inside it. Leave it out to render the sample conversation. |
| `density` | `number` | `1` | Multiplies how many dust grains cover each spoiler, from about 0.4 to 1.6. |
| `speed` | `number` | `1` | Multiplies how fast the dust drifts and twinkles. |
| `paused` | `boolean` | `false` | Freezes the drift and twinkle. Reveals, hides, and the pointer still move the dust. |
| `accent` | `string` | – | Color of your own messages in the sample conversation. Defaults to the accent. |
| `className` | `string` | – | Extra class on the root element. |
| `style` | `CSSProperties` | – | Inline styles on the root element. |

### Spoiler

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | – | The hidden content: a few words inline, or a block such as an image when media is set. |
| `revealed` | `boolean` | – | Controlled revealed state. Changing it from outside plays the reveal or hide from the center of the spoiler. |
| `defaultRevealed` | `boolean` | `false` | Initial state when uncontrolled. |
| `onRevealedChange` | `(revealed: boolean) => void` | – | Called with the new state when someone taps, clicks, or presses Enter or Space on the spoiler. |
| `media` | `boolean` | `false` | Covers a block, such as an image, with a frosted veil under the dust instead of hiding words. Give it a size or aspect ratio and a border radius with className. |
| `label` | `string` | `"spoiler"` | What is hidden, used as "Reveal <label>" for the accessible name and in announcements, for example "door code" or "ending". |
| `className` | `string` | – | Extra class on the spoiler element. |
| `style` | `CSSProperties` | – | Inline styles on the spoiler element. |

## Notes for AI agents

- Wrap the whole thread, review list, or comment section in one
  `SpoilerDust`, not each message; a single scope shares one canvas and
  one animation loop.
- Give every `Spoiler` a short `label` that says what is hidden without
  spoiling it, such as "ending", "price", or "venue photo".
- For photos, pass `media` and size the Spoiler with an aspect ratio and
  radius; the veil and dust follow its rounded corners.
- Control `revealed` from state to build Hide all or Reveal all actions,
  as the sample conversation does.
- Do not invent props; the tables above are the full API.

## Accessibility

- Each spoiler is a toggle button (`role="button"` with `aria-pressed`)
  reached with Tab. Enter or Space reveals it from its center, and
  pressing again hides it.
- While hidden, the content is hidden from assistive tech and the button
  is named "Reveal <label>", so a screen reader never reads the spoiler
  by accident. Once revealed, the name comes from the content itself,
  including an image's alt text.
- A polite live region announces each change, such as "Door code
  revealed", and changes made together, such as Hide all, as one
  sentence.
- Hidden text cannot be selected or copied. The revealed count in the
  sample is written out, so state never depends on the dust alone.
- Pointer focus draws no ring; keyboard focus shows the shared focus
  ring. Keyboard focus tints the spoiler's background, and a focused
  photo darkens its veil slightly.

## Motion & responsive

- One canvas over the scope and one rAF loop draw every grain of dust
  from typed arrays, in eight alpha batches per spoiler. React only
  renders when a spoiler is toggled.
- Hidden dust drifts inside each line box and bounces off its edges, and
  every grain twinkles at its own rate. Grains near the pointer are
  pushed away and dragged along by its velocity, then spring back with a
  soft wobble.
- A reveal travels as a wave from the touch point: grains fly outward
  and fade, words fade and unblur on the same timing, and a photo's
  frosted veil opens as a soft-edged circle. Hiding runs the wave the
  other way.
- The loop sleeps when nothing is hidden or moving, when the component
  is off screen, and when the tab is hidden. Reduced motion shows still
  dust and reveals or hides instantly.
- Text spoilers wrap with the line and the dust follows every line box,
  so they work at any width. The sample conversation uses container
  queries: bubbles take up to 86 percent of a narrow container and 74
  percent of a wide one, and the chat card goes borderless when narrow.
- Pointer stirring is for mouse and pen; on touch a tap reveals, and
  vertical swipes still scroll the page. Logical properties throughout,
  so RTL mirrors cleanly.
