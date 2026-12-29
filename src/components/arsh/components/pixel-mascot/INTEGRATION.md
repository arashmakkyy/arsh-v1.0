# Pixel Mascot

A pixel-art robot on a 24 by 24 grid that shows what an AI assistant is doing. It idles, thinks, types, celebrates and errors in frame-stepped sprite animations, and stays crisp at every integer size from 24px to 192px.

## When to use

- A friendly generating indicator next to an assistant reply or in a chat composer.
- An empty state or onboarding panel where a small character makes an AI feature feel approachable.
- Image or canvas generation, where a mascot in the corner shows thinking, drawing and done.
- Products with a playful or retro visual voice that still want precise, calm motion.

## When not to use

- Detailed agent progress with steps and timings; use agent-status or agent-timeline.
- Dense tables or toolbars where a 24px character is noise; use status-dot or a spinner.
- Serious or regulated contexts (finance, health, legal) where a character feels flippant; use text-shimmer.
- Showing model reasoning content; use reasoning-block.

## Installation

Install with the Arsh CLI registry:

```bash
npx shadcn@latest add @arsh/pixel-mascot
```

Requires the Arsh foundation tokens in the host app. The only npm dependency is `motion`.

## Usage

```tsx
import { PixelMascot } from "@/components/arsh/components/pixel-mascot";

// Inline next to a streaming reply
<PixelMascot status={isStreaming ? "writing" : "thinking"} size={2} name="Atlas" announce={false} />

// Empty state or composer, self playing
<PixelMascot size={6} />
```

## API reference

### PixelMascot

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `status` | `"idle" \| "thinking" \| "writing" \| "done" \| "error"` | – | What the assistant is doing. Leave it out to play the built-in loop through every state. |
| `size` | `number` | `4` | Integer pixel scale from 1 to 8. Each sprite pixel is this many CSS pixels: 1 renders 24px, 2 renders 48px, 4 renders 96px, 8 renders 192px. Other values round and clamp. |
| `name` | `string` | `"Assistant"` | Who the mascot stands for, used in the accessible label ("Atlas is thinking"). |
| `label` | `string` | – | Replaces the generated accessible label. |
| `announce` | `boolean` | – | Announces status changes in a polite live region. Defaults to true when status is controlled and false for the built-in loop. |
| `paused` | `boolean` | `false` | Freezes the animation on the current frame. The mascot also pauses by itself while off screen. |
| `labels` | `PixelMascotLabels` | English defaults | Per-status label phrases, for localization. |
| `className` | `string` | – | Class for the inline wrapper. |
| `style` | `CSSProperties` | – | Style for the inline wrapper, for example a custom `--accent`. |

### usePixelMascotLoop

Hook that returns the built-in status loop (idle, thinking, writing, done, idle, thinking, error). Use it to keep several mascots in step. Pass `false` to hold the current status.

## Keyboard interactions

The mascot is a non-interactive image (`role="img"`); it takes no keyboard focus and has no keyboard interactions. Pair it with real controls or text when users need to act.

## Accessibility

- The sprite is one SVG with `role="img"` and a label such as "Atlas is thinking" that follows the status.
- A visually hidden polite live region announces status changes when the status is controlled; set `announce={false}` when surrounding UI already reports progress.
- Status is never color alone: each state has its own shape (thought bubble, keyboard, happy eyes, crossed eyes) and the label carries the words.
- The error state uses a saturated danger-derived red for the crossed eyes on a tinted screen, so it reads in light and dark and with any accent.

## Motion

- Stepped on purpose: the sprite advances on a fixed 40ms clock and moves in whole pixels. The done jump rises fast, holds at the top and settles without a rebound.
- Status changes never cut: eyes slide one pixel per step, arms pass through neighbouring poses, the thought bubble and keyboard step in and out from wherever they are. A change mid-animation reverses from the current frame.
- Loops are seamless: idle bobs on a 2s cycle with blinks and a glance on an 8s cycle, thinking cycles three dots every 1.12s, writing types an eight-stroke bar every 1.6s while the eyes scan and return.
- Only SVG attributes change from a requestAnimationFrame loop outside React, so there is no layout work or re-render per frame.
- Pauses off screen and when `paused` is set. With reduced motion the mascot holds a clear resting pose for each status.

## Responsive & RTL

- The sprite is a fixed square of 24 times `size` CSS pixels and never reflows; pick a smaller size on narrow layouts.
- Inline-flex with vertical-align middle, so it sits on a text line at sizes 1 and 2.
- Crisp at every integer size thanks to `shape-rendering: crispEdges` and whole-pixel transforms.
- The sprite itself is direction-neutral and mirrors cleanly inside `dir="rtl"` layouts; the accessible label follows the host language via `labels`.

## Notes for AI agents

- Choose PixelMascot for a characterful "AI is working" indicator with retro charm: inline in a reply at size 2, in a composer at size 2 or 3, on an image canvas or empty state at size 4 to 8.
- Map your own lifecycle to the five statuses: request sent is thinking, first token is writing, finished is done, failures are error, and settle back to idle a couple of seconds after done.
- Keep `size` an integer; the art is drawn for whole-pixel multiples.
- The palette follows `--accent` and the theme neutrals. Set `--accent` on a parent to brand it; it also looks right with a near-neutral grey default.
- Pair it with text when users need to know exactly what is happening; the mascot carries the mood, the text carries the detail.
