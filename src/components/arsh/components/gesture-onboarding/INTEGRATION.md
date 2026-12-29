# Gesture onboarding

An onboarding carousel where each slide teaches a gesture — swipe, press and
hold, double tap, pull to refresh. A glassy fingertip demonstrates each
gesture on a real piece of interface (an inbox, a photo album, a post, an
activity feed), and the slide completes when you do the gesture yourself:
the message flies off and the list closes its gap, the photo lifts into a
peek with a glass menu, a heart pops and the count ticks up, the spinner
spins and a new row slides in. A summary slide closes the tour.

## When to use

- Teaching hidden gestures on first run: swipe to archive, press and hold to
  peek, double tap to like, pull to refresh.
- Announcing a new gesture in a release, with a chance to try it safely
  before using it on real data.

## When not to use

- Use onboarding-tour to point at real controls in the live interface, or
  onboarding-checklist for setup tasks.
- Avoid it for mouse-first desktop apps where the same actions have visible
  buttons; teach the buttons instead.

## Installation

```bash
npx shadcn@latest add @arsh/gesture-onboarding
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` in the host app.

## Usage

```tsx
import {
  GestureOnboarding,
  defaultGestureSteps,
} from "@/components/arsh/components/gesture-onboarding";

export function FirstRun({ onDone }: { onDone: () => void }) {
  return (
    <GestureOnboarding
      steps={defaultGestureSteps.filter((step) => step.gesture !== "double-tap")}
      onStepComplete={(step) => track("gesture_learned", { id: step.id })}
      onComplete={onDone}
    />
  );
}
```

Store completion from `onStepComplete` and `onComplete` so the tour does not
show again, and offer a way to replay it from settings. Put it in a dialog, a
bottom sheet, or a full-screen first-run route. It fills its container and
switches to a side-by-side layout from 600px container width. Keep it to three
to five steps; each should unlock something the person will actually do next.
The practice scenes use sample content and never touch real data.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `GestureStep[]` | Swipe, press and hold, double tap, pull to refresh | Slides in order. Each step has `id`, `gesture` (`"swipe" \| "hold" \| "double-tap" \| "pull"`), `label` for the step list, `title`, optional `description`, `prompt` shown until it is done, and `success` shown after. |
| `defaultStep` | `number` | `0` | Index of the first slide. |
| `autoAdvance` | `boolean` | `true` | Glide to the next slide 1.3 seconds after a gesture is done. The primary button also turns from Skip into Next. |
| `speed` | `number` | `1` | Speed of the fingertip hint. `0` holds it in its key pose. |
| `paused` | `boolean` | `false` | Holds the hint in its key pose, mid gesture. The gestures themselves still work. |
| `artwork` | `{ album?: string[]; post?: string }` | – | Photos for the album (nine, middle is the hold target) and post scenes. Soft tone tiles show when omitted; pass your own product photos for a branded tour. |
| `accent` | `string` | – | Color of the prompt, touch ripples, trail, hold ring, archive action, like, and done marks. Defaults to the accent token; lifted in dark mode. |
| `labels` | `{ skip?; next?; finish?; restart?; doneTitle?; doneDescription?; steps? }` | – | Visible words, for localization. |
| `label` | `string` | `"Gesture onboarding"` | Accessible name of the carousel. |
| `onStepComplete` | `(step: GestureStep, index: number) => void` | – | Called once when a step's gesture is performed. |
| `onComplete` | `() => void` | – | Called when the last slide is passed and the summary shows, by finishing or skipping. |
| `className` | `string` | – | Extra class on the root. |
| `style` | `CSSProperties` | – | Inline styles on the root. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves from the practice target on the current slide to the step list and the primary button. Slides that are not shown are inert. |
| Left arrow, Delete, or Backspace | On the inbox: archives the unread message. |
| Space or Enter (held) | On the album photo: fills the hold ring while held and opens the peek. Press again or Escape to close it. |
| Enter or Space twice | On the post: likes it, the same as a double tap. |
| Down arrow, Enter, or Space | On the activity list: refreshes it. |
| Arrow keys, Home, End | In the step list: moves between steps and the carousel follows. |

## Accessibility

- The root is a section with `aria-roledescription="carousel"`. Each slide is
  a group with `aria-roledescription="slide"` and a name such as
  "2 of 4: Press and hold". Slides that are not current are inert.
- Each practice surface is a real focusable button with a specific name
  ("Unread message from Marcus Johnson: Build 2.4 is ready") and a
  description that holds the prompt and its keyboard equivalent.
- The step list is a tablist; each tab's name includes "done" once the
  gesture is performed. On narrow widths the tabs are dots with the label
  kept for assistive technology.
- A polite live region announces the new step and its prompt on navigation,
  each success ("Archived. Step done."), and the summary.
- Done is never color alone: the prompt swaps to a check and a success word,
  the step indicator turns into a check, and the button changes from Skip to
  Next.
- The fingertip, trail, ripples, and ring are decorative and hidden from
  assistive technology. Pointer focus draws no ring; keyboard focus shows the
  shared focus ring.

## Motion

- Each hint is a seamless loop: the fingertip fades in slightly large,
  presses down with a ripple or trail, travels its path while the target
  follows it (the row slides 1:1, the list follows through the same rubber
  band the real drag uses), lifts, and fades before the target settles back.
- Touching a scene hands it straight to your finger and the hint fades out.
  It comes back 2.4 seconds after you stop, from the start of its loop.
- Swipe: past a threshold the row flies off with its throw velocity, then
  the rows below close the gap. Hold: the thumbnail sinks slightly while the
  ring fills, then lifts on a lightly underdamped spring into the peek while
  the album blurs behind it. Double tap: a white heart pops with a bounce at
  the tap point and floats away; the small heart pulses. Pull: the list
  stretches on a rubber band, the spinner draws in with the pull and turns
  accent when armed, spins while it refreshes, and a new row slides in.
- The carousel moves every slide on one critically damped spring with a
  slight depth scale, and the copy crossfades with it, so rapid navigation is
  always interruptible.
- Hints pause off screen through an IntersectionObserver. Reduced motion
  freezes each hint in its key pose (mid swipe, a ring two thirds full, two
  ripples, a list mid pull) and lands every result instantly.

## Responsive & RTL

- Each stage is a 10:9 container and every scene is laid out in container
  units, so the whole scene scales as one at any width.
- Below 600px container width the stage sits above the copy with dot tabs and
  one button; from 600px the stage moves to the inline start and the copy, a
  labelled step list, and the button sit beside it. RTL mirrors the layout,
  the swipe direction, and the step icons.
- Touch: the inbox keeps vertical page scroll (`pan-y`), the post disables
  double-tap zoom, and the activity list captures the drag so pulling never
  scrolls the page. Long press never opens the browser callout.

## Notes for AI agents

Colors come from the Arsh foundation tokens (`--surface`, `--surface-muted`,
`--foreground`, `--text-secondary`, `--border`, `--accent`, tone tokens for
avatar orbs). The accent is lifted in dark mode so prompt, ring, and done
marks stay luminous with white labels. The item ships no media assets:
pass scene photos through `artwork`, or the album and post fall back to
soft tone tiles.
