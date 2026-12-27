# AI spark

Animated spark mark showing an AI at work: four tapered primary rays and four
lighter diagonals around a soft core. Each status has its own motion and every
change blends from the current pose.

## When to use

- Showing that an assistant is thinking or writing, inline above a streaming reply.
- A send or generate button that becomes a working indicator inside a composer.
- Empty states and onboarding where a 64–96px hero mark gives the feature identity.

## When not to use

- Determinate progress with a known percentage; use a progress bar instead.
- Multi-step agent runs where each step needs its own state and detail.
- Plain text loading lines with no mark.

## Installation

```bash
npx shadcn@latest add @arsh-pro/ai-spark
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (installed as a
registry dependency) plus the `motion` package.

## Usage

```tsx
import { AiSpark } from "@/components/arsh/components/ai-spark";

<AiSpark variant="pill" status={phase} />
<AiSpark variant="avatar" size={32} status={phase} announce={false} />
<p><AiSpark size="1em" tone="inherit" status="generating" announce={false} /> Drafting a reply</p>
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `status` | `"idle" \| "thinking" \| "generating" \| "done" \| "error"` | – | Unset self-plays idle → thinking → generating → done (demos only). |
| `size` | `number \| string` | `24` (32 avatar, 16 pill) | Px or any CSS length such as `"1em"`. Small marks get heavier rays; under 18px diagonals become dots. |
| `tone` | `"accent" \| "foreground" \| "muted" \| "inherit"` | `"accent"` | Semantic color; diagonals/core use a lighter tone. Error eases to muted danger. |
| `color` | `string` | – | Any CSS color, overriding tone. |
| `variant` | `"mark" \| "pill" \| "avatar"` | `"mark"` | Pill adds a crossfading label capsule; avatar sets the mark in a round tinted tile (mark is 56% of tile). |
| `label` | `string` | – | Pill text override, e.g. `"Searching 4 sources"`. |
| `labels` | `Partial<AiSparkLabels>` | English defaults | Override pill and announcement strings. |
| `speed` | `number` | `1` | Multiplies loop and spin speeds. |
| `twinkle` | `boolean` | `true` | Slow breathing twinkle while idle. |
| `paused` | `boolean` | `false` | Freezes in place; resuming continues from the same phase. |
| `announce` | `boolean` | `true` | Polite live-region announcements; disable on decorative copies. |
| `aria-label` | `string` | status phrase | Accessible name. |
| `className` / `style` | `string` / `CSSProperties` | – | Root span styling. |

## Keyboard interactions

None. The spark is a status indicator and takes no focus; put controls such as
Stop next to it.

## Accessibility

- Root is a polite live region (`role="status"`); `aria-busy` while thinking/generating.
- Status is never color alone: each state has its own shape and motion, and the pill adds text.
- `announce={false}` renders `role="img"` with an accessible name for decorative copies.
- The SVG is `aria-hidden`; the name comes from the label or status phrase.

## Motion

One `requestAnimationFrame` loop writes eight ray paths, a core radius and group
transforms; React never re-renders per frame. Idle breathes over 6.4s with one
diagonal reaching out at a time. Thinking ripples one crest around the ring every
1.9s while turning 26°/s. Generating pulses a lub-dub heartbeat every 1.04s at
46°/s with two orbiting particles at 40px and up. Done gathers in 170ms and eases
back over 510ms; error shakes once over 460ms with shorter, dimmer rays. Status
changes blend over ~500ms from the current pose. The loop pauses off-screen or in
a hidden tab and stops once a resting state settles. Reduced motion shows still
poses with a 200ms blend and no spin, gather, shake or particles.

## Responsive & RTL

Fixed footprint at any status; crisp from 12px to 120px and beyond (100-unit
viewBox, optical ray hinting, measured CSS lengths). The pill keeps a 28px height
and animates only its label width. The mark is rotationally symmetric and uses
logical spacing, so it mirrors cleanly under `dir="rtl"` in pill and inline use.

## Notes for AI agents

- Map stream lifecycle to status: request sent/tool running → `thinking`, first
  token to last → `generating`, finished → `done`, failed/aborted → `error`, ready → `idle`.
- Use `variant="pill"` with a short `label` for specific progress.
- Use `size="1em"` and `tone="inherit"` inline in sentences or buttons.
- One spark per active generation; render static marks (`status="idle"`, `twinkle={false}`) for inactive rows.
- Leaving `status` unset self-plays; that is only for demos and marketing pages.
