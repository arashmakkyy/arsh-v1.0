# Ticket tear

An event ticket with a perforated stub. Pulling the stub rips it along the dotted line from the top with ragged, fibrous edges; torn through or flicked, the rip races to the bottom and the stub peels away with a spin.

## When to use

- Event tickets, boarding passes, and coupons that are used once.
- A playful confirmation step where tearing means committing.

## When not to use

- Use hold-to-confirm or a dialog for destructive actions that need clear wording.
- Use a plain card for tickets that are only displayed, not redeemed.

## Installation

```bash
npx shadcn@latest add @arsh/ticket-tear
```

Installs the component files plus its registry dependency (`arsh-motion-tokens`). The shared Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { useState } from "react";
import { TicketTear } from "@/components/arsh/components/ticket-tear";

export function Ticket() {
  const [torn, setTorn] = useState(false);
  return (
    <TicketTear
      torn={torn}
      onTornChange={setTorn}
      label="Tear off stub to check in"
      stub={<div>Row F, seat 12</div>}
    >
      <div>
        <p>Arsh Conf</p>
        <p>Teatro Tivoli, Lisbon</p>
      </div>
    </TicketTear>
  );
}
```

## API reference

### TicketTear

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` (required) | `ReactNode` | – | The main ticket body. |
| `stub` (required) | `ReactNode` | – | The stub at the inline end of the perforation. |
| `torn` | `boolean` | – | Controlled torn state. Setting it back to false puts a fresh stub on; setting it to true tears it off. |
| `defaultTorn` | `boolean` | `false` | Initial state when uncontrolled. |
| `onTornChange` | `(torn: boolean) => void` | – | Called once the stub comes off. |
| `stubWidth` | `number` | `104` | Stub width in px. |
| `label` | `string` | `"Tear off stub"` | Accessible name of the stub control. |
| `labels` | `Partial<TicketTearLabels>` | – | Override the polite announcement (`tornAnnouncement`, default `"Stub torn off"`). |
| `className` | `string` | – | Extra class on the root. |
| `style` | `CSSProperties` | – | Inline styles on the root. Set `--ticket-paper` to change the paper color. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Focuses the stub. |
| Enter / Space | Tears the stub all the way and drops it. |

## Accessibility

- The stub is `role="button"` with the label as its name and a visible focus ring.
- The flap copy of the stub used for the bend is `aria-hidden`, so the stub is read once.
- A polite status announces "Stub torn off" once the stub comes off.

## Motion

- Pulling down or away tears the perforation from the top, tracking the pointer directly; the tear only grows, like real paper.
- The edge passes through the center of each hole and wanders between them, coarse and fine, with loose paper fibers just past it on both sides.
- The loose flap follows the pull on a spring, so it has weight, and springs most of the way back when released mid-tear.
- Enter, Space or the `torn` prop rip the rest on their own, accelerating like a perforation that has started to give; a flick finishes it even faster.
- Freed, the stub pops up a hair, falls with gravity, drifts with the release speed, spins on a spring, and fades in about half a second.
- Touch devices get a tiny vibration as the tear crosses each hole, where supported.
- Reduced motion removes the bend, the fibers and the fall; the stub fades out.

## Responsive & RTL

- The ticket fills its width; the stub keeps a fixed width and the body shrinks, down to 320px screens.
- Pointer capture keeps the tear tracking outside the stub, and touch-action is disabled on the stub only.
- In `dir="rtl"` the stub sits at the inline end (left), the perforation, ragged edge, flap bend and fall spin all mirror, and pulling away means pulling left.

## Notes for AI agents

- Choose it for check-in, redeeming a pass, or any one-time confirmation that should feel final.
- Keep the stub content short: a seat, a gate, a code.
- Control `torn` to reset it (a New ticket button) or to tear it from a server event.
- The paper color follows `--surface` (so dark mode works automatically); override per ticket with `--ticket-paper` in `style`.
