# Ink fluid

A real-time fluid simulation behind your hero: the cursor stirs soft ink
that swirls, settles and fades; calm when left alone.

## When to use

- A landing hero or sign-in screen that should feel alive without a video.
- Empty states and waiting screens where a gentle, interactive background
  rewards curiosity.

## When not to use

- Dense product surfaces such as tables and forms. Movement behind data
  distracts.
- More than one per page; each instance runs its own simulation.

## Installation

```bash
npx shadcn@latest add @arsh/ink-fluid
```

The item is source-owned: `ink-fluid.tsx`, `fluid.ts` and `shaders.ts`
land in your components folder. Colours come from the Arsh foundation
tokens (`--foreground` for ink, `--accent` for the tint), so no extra CSS
is required.

## Usage

```tsx
import { InkFluid } from "@/components/arsh/ink-fluid";

export function Hero() {
  return (
    <InkFluid className="min-h-[480px] rounded-3xl bg-surface">
      <h1>Ship interfaces that feel alive</h1>
      <p>Components with motion that explains every change.</p>
    </InkFluid>
  );
}
```

## API reference

### InkFluid

A real-time stable-fluids simulation behind your content. The pointer
stirs soft ink tinted with the accent colour, which settles to neutral as
it spreads; left alone a slow, calm stir keeps it alive.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | – | Content drawn above the ink, such as a hero heading and actions. |
| `intensity` | `number` | `0.5` | How dark the ink gets, from 0 to 1. |
| `tint` | `number` | `0.8` | How much fresh ink takes the accent colour, from 0 to 1. The tinted share hands itself to the neutral share as it spreads. |
| `force` | `number` | `0.5` | How hard the pointer stirs, from 0 to 1. |
| `ambient` | `boolean` | `true` | A slow stir while nobody interacts, starting 1.2s after the last pointer move. |
| `interactive` | `boolean` | `true` | Lets the pointer stir the ink. |
| `quality` | `"low" \| "medium" \| "high"` | `"medium"` | Simulation grid (96, 128 or 192 cells on the short side) and ink texture resolution. |
| `className` | `string` | – | Extra class on the root. Give it a size, a background and a radius. |
| `style` | `CSSProperties` | – | Inline styles on the root. |

Override `--ink-color` or `--ink-accent` on the root to change the ink and
tint colours; both follow the theme and accent preset by default.

## Keyboard interactions

None. The canvas is decorative; content inside keeps its own keyboard
behaviour.

## Accessibility

- The canvas is `aria-hidden` and ignores pointer hits; content inside
  stays fully interactive and readable.
- Ink opacity is capped so text over it keeps its contrast in both themes.
- With reduced motion it renders one composed still frame and stops.

## Motion

- Semi-Lagrangian advection, vorticity confinement and a 20-step pressure
  solve on a small grid, drawn with linear upscaling and a soft-light term
  from the ink gradient so wisps read silky.
- Pointer velocity drives the force; the amount of ink scales with speed
  so slow moves leave faint trails and quick flicks bloom.
- Ink fades over a couple of seconds; accent-tinted ink turns neutral as
  it spreads, so fresh strokes carry colour and old ones go grey.
- It pauses when scrolled out of view or when the tab is hidden, and
  resumes where it left off.

## Responsive & RTL

- Resizes its simulation with the element, debounced by 120ms.
- Touch devices stir while a finger is down; `touch-action: pan-y` keeps
  vertical scrolling working.
- The simulation is direction-agnostic; content inside follows the
  document direction with logical layout as usual.

## Notes for AI agents

- Use as a hero or empty-state background. Give the root a min height, a
  background colour and a border radius; the ink draws on transparent
  pixels over it.
- Colours come from `--foreground` (ink) and `--accent` (tint) on the
  root, so it follows the theme and accent switcher automatically.
  Override `--ink-color` or `--ink-accent` on the root to change them.
- Put buttons inside with `pointer-events: auto`; the root listens to
  pointer moves so stirring works over text too.
- Falls back to a plain background when WebGL2 or float render targets
  are unavailable.
- Device pixel ratio is capped at 1.5 for the output canvas; the ink
  texture is 512 cells on the short side at medium quality.
