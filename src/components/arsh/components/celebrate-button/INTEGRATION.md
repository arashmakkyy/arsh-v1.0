# Celebrate button

A button that bursts confetti from its own edges when its action succeeds, while the label morphs to a done state and the width springs to fit.

## When to use

- Completing a milestone: publish, launch, finish setup, send the first invoice.
- Onboarding steps where a small reward encourages the next one.
- Marketing demos where the moment of success is the story.

## When not to use

- Use a button with a loading state for routine saves and form submits.
- Use hold-to-confirm for destructive actions.
- Avoid it in dense toolbars and tables.

## Installation

```bash
npx shadcn@latest add @arsh/celebrate-button
```

## Usage

```tsx
import { CelebrateButton } from "@/components/arsh/components/celebrate-button";

export function PublishAction() {
  return (
    <CelebrateButton onAction={() => publishSite()} pendingLabel="Publishing" successLabel="Published">
      Publish site
    </CelebrateButton>
  );
}
```

## API reference

### CelebrateButton

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` (required) | `ReactNode` | – | The resting label. |
| `onAction` | `() => void \| Promise<unknown>` | – | Runs on press. A promise shows the pending state; a rejection shows the error label without a burst. |
| `status` | `"idle" \| "pending" \| "success" \| "error"` | – | Controlled status. Moving to success plays the burst. |
| `onStatusChange` | `(status: CelebrateStatus) => void` | – | Called on every status change, including the reset to idle. |
| `successLabel` | `ReactNode` | `"Done"` | Label after success, shown with a check. |
| `pendingLabel` | `ReactNode` | – | Label while the action runs, shown with a spinner. Defaults to the resting label. |
| `errorLabel` | `ReactNode` | `"Try again"` | Label after a failure. |
| `resetAfter` | `number` | `2400` | Milliseconds before returning to rest. 0 stays done. |
| `cooldown` | `number` | `1200` | Shortest time in ms between two bursts. |
| `colors` | `string[]` | – | Confetti colours. Defaults to the accent in three tones, a sunny yellow, and a little ink, resolved from the theme at burst time. |
| `particles` | `number` | `44` | Pieces per burst. |
| `className` | `string` | – | Extra class on the wrapper. |
| `...rest` | `ButtonHTMLAttributes` | – | Other button attributes, such as disabled, name, or aria attributes. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter / Space | Runs the action. Presses during pending or done are ignored. |

## Accessibility

- It is a native button; `aria-busy` is set while pending.
- A polite live region announces the success or error label.
- The confetti canvas is `aria-hidden` and ignores the pointer.
- Success is shown by a check and a label, never by colour or confetti alone.

## Motion

- Confetti leaves from points on the button's rounded outline, moving outward and up, then falls under light gravity with air drag and a sideways flutter.
- Ribbons and squares tumble by squashing one axis with the flip angle; circles stay round; every piece fades before it lands.
- The button kicks to 1.07 as the burst leaves, the label rises out of a blur, and the width springs to the new label.
- Bursts are rate limited by `cooldown` and capped at 180 live pieces.
- Reduced motion skips the particles and kick and crossfades the label to the check.
- The button fills with the accent, and the confetti is mostly the accent in three tones with a supporting yellow and a little ink, so it follows the accent and theme settings.

## Responsive & RTL

- The confetti canvas reaches 150px beside and 190px above the button; leave room or let it overflow the container.
- Touch presses get the same press scale and burst as a mouse.
- The burst is symmetric around the button, so it mirrors cleanly under `dir="rtl"`; the label slot uses logical spacing throughout.

## Notes for AI agents

- Save it for moments worth celebrating: publishing, finishing onboarding, a first payment. Everyday saves should use a plain button.
- Return the real promise from `onAction` so the pending and error states are honest.
- Use the controlled `status` when the action is triggered elsewhere, such as a form submit.
- Keep one celebrate button per view so the burst stays special.
