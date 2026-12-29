# Slide to confirm

A slide-to-confirm control. The thumb pulls a liquid fill behind it and makes the track swell. It snaps back on a spring if released early. Past the threshold, the track draws into the thumb and the chevron morphs into a success check, with pending and error states.

## When to use

- A checkout, transfer, or unlock step on a phone-first surface, where a deliberate horizontal gesture prevents accidental taps.
- A kiosk or field app action that needs a confirming gesture without a dialog.

## When not to use

- Use hold-to-confirm for destructive actions on desktop surfaces where a press and hold is more natural.
- Use a dialog when people need to read the consequences before confirming.
- Use a regular button for routine, easily undone actions.

## Installation

```bash
npx shadcn@latest add @arsh/slide-to-confirm
```

## Usage

```tsx
import { SlideToConfirm } from "@/components/arsh/components/slide-to-confirm";

export function SendMoney({ amount, send }: { amount: string; send: () => Promise<void> }) {
  return (
    <SlideToConfirm
      label={`Slide to send ${amount}`}
      pendingLabel="Sending"
      confirmedLabel="Sent"
      errorLabel="Not sent, slide to retry"
      onConfirm={send}
    />
  );
}
```

## API reference

### SlideToConfirm

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `"Slide to pay"` | The instruction and the action, drawn in the track and used as the slider name, for example "Slide to send $240". |
| `confirmedLabel` | `string` | `"Paid"` | Shown beside the check and announced once the action succeeds. |
| `pendingLabel` | `string` | `"Processing"` | Shown beside the spinner and announced while a promise returned from `onConfirm` is pending. |
| `errorLabel` | `string` | `"Payment failed, slide to retry"` | Replaces the label in the danger color after the promise rejects, until the next slide. |
| `onConfirm` | `() => void \| Promise<unknown>` | – | Called once when the slide completes. Return a promise to show the pending, success, and error states; return nothing to go straight to success. |
| `threshold` | `number` | `0.9` | Fraction of the track the thumb must pass before letting go confirms. Below it the thumb springs back. |
| `resetAfter` | `number` | – | Milliseconds after success before the control expands back to its idle state. Leave it out to stay confirmed. |
| `hint` | `boolean` | `true` | Nudges the thumb a little every few seconds while idle and untouched, so people see that it moves. Off with reduced motion. |
| `disabled` | `boolean` | `false` | Dims the control and ignores pointer and keyboard input. |
| `accent` | `string` | – | Color of the liquid fill. Defaults to the accent token, lifted in dark mode. |
| `className` | `string` | – | Extra class on the root element. |
| `style` | `CSSProperties` | – | Inline styles on the root element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys | Move the thumb in tenths (mirrored in RTL). |
| Page Up / Page Down | Move the thumb in quarters. |
| Home | Return the thumb to the start. |
| End | Confirm. |
| Hold Space / Enter | Glide the thumb to the end and confirm; letting go early springs it back. |

## Accessibility

- The control is a real `role="slider"` named by `label`, with `aria-valuenow` and `aria-valuetext` kept in step with the thumb, and a description that explains the gesture.
- A polite live region announces the pending, confirmed, and error labels. While pending or confirmed the slider is `aria-disabled`.
- Success is never color alone: the arrow turns into a check and the confirmed label is written beside it. Errors replace the instruction with the error text.
- Pointer focus draws no ring; keyboard focus shows a soft accent halo around the track.

## Motion

- One rAF loop integrates a handful of springs and writes SVG paths and transforms straight to the DOM; React renders only on phase changes.
- The thumb follows the finger on a stiff spring. The fill's tail follows on a softer spring, and a bridge between them thins as they pull apart, so fast drags stretch the liquid and it catches up when the thumb slows.
- Pressing swells the thumb and pushes the track outward around it on an underdamped spring, so the edge wobbles slightly like a membrane. Speed stretches the thumb into an ellipse along the direction of travel.
- Pulling past the end stretches the track on a rubber-band curve. Letting go early returns the thumb on a spring.
- Confirming is one continuous movement: the track draws into the thumb from the start edge, the status label slides in with the retreating edge, and the chevron's three points glide into a check as the disc turns to the accent.
- An idle nudge every few seconds teaches the gesture. The loop sleeps once everything settles. Reduced motion drops the liquid lag, the stretch, the nudge, and the morph, and shows each state immediately.

## Responsive & RTL

- The SVG is measured and drawn in real pixels, so the track, hairline, and text stay crisp at any width.
- Below 360px wide the track is 56px tall and the text drops to the small size; above it the track is 64px.
- Vertical page scroll still works over the control on touch; only horizontal drags move the thumb.
- Under `dir="rtl"` the thumb starts at the inline-start (right) edge and slides toward the left; the chevron, fill, collapse, and arrow keys mirror with it. Latin labels are bidi-isolated.

## Notes for AI agents

- Use it where a stray tap must not count but the action is routine: sending money, paying, unlocking, starting a shift.
- Put the object and amount in the label ("Slide to send $240") and keep it short enough to fit beside the thumb at 390px.
- Return the real request promise from `onConfirm` so the pending and error states tell the truth.
