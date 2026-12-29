# Booking pill

One floating pill that reshapes itself through a booking flow: party size, a
draggable date strip, a time grid, a ticket to confirm, and a booked state.

## When to use

- Venue or service pages where booking a table or slot is the one action people came for.
- Mobile-first flows that walk through party size, date, time, and confirm in one surface.

## When not to use

- Use date-picker and time-picker inside a regular form for multi-field checkouts.
- Use stepper or multi-step-form for longer flows with many fields.
- Use calendar when people need to see a whole month.

## Installation

```bash
npx shadcn@latest add @arsh/booking-pill
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` in the host app.

## Usage

```tsx
import { BookingPill, type Booking } from "@/components/arsh/components/booking-pill";

export function ReserveBar({ today, book }: { today: string; book: (booking: Booking) => Promise<void> }) {
  return (
    <BookingPill
      venue="Osteria Nove"
      venueDetail="12 Harbour Street"
      startDate={today}
      hourCycle={24}
      isAvailable={(date, time, party) => !(party > 6 && time > "20:00")}
      onConfirm={book}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `venue` (required) | `string` | – | Venue name printed on the ticket. |
| `venueDetail` | `string` | – | Second ticket line, such as the address. |
| `startDate` (required) | `string` | – | First day on the strip as an ISO date. Pass it from data so server and client agree. |
| `days` | `number` | `21` | Days on the strip. |
| `times` | `string[]` | `["17:00", "17:30", … "22:30"]` | Seating times as "HH:MM", in order, shown four to a row. |
| `isAvailable` | `(date: string, time: string, partySize: number) => boolean` | – | Whether a time is free. Everything is free by default. A day with no free times is struck through on the strip. |
| `preferredTime` | `string` | `"19:30"` | Preselected when free, otherwise the nearest free time, as "HH:MM". |
| `minPartySize` | `number` | `1` | Smallest party. |
| `maxPartySize` | `number` | `12` | Largest party. |
| `defaultPartySize` | `number` | `2` | Starting party size. |
| `onConfirm` | `(booking: { date: string; time: string; partySize: number }) => Promise<void> \| void` | – | Books the table. Resolve to show the booked state, reject to keep the ticket open with an error. Defaults to a short simulated wait. |
| `onStepChange` | `(step: "start" \| "party" \| "date" \| "time" \| "review" \| "booked") => void` | – | Called on every step, for example to let the page recede while the pill is open. |
| `hourCycle` | `12 \| 24` | `12` | Clock used for displayed times. `times`, `preferredTime`, and `onConfirm` always use "HH:MM". |
| `label` | `string` | `"Book a table"` | Label of the closed pill. |
| `labels` | `Partial<BookingPillLabels>` | – | Overrides for every built-in string. |
| `className` | `string` | – | Class on the root element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys | Move a day on the date strip, or between free times in the grid. |
| Page Up / Page Down | Move a week on the date strip. |
| Home / End | First or last day, or first or last free time. |
| Enter | Confirm the date on the strip and continue. |
| Escape | Go back one step. |

## Accessibility

- The date strip is a `role="slider"` with a spoken `aria-valuetext`; times are a `role="radiogroup"` with unavailable times marked `aria-disabled`.
- Every round icon button has an `aria-label` (Back, Fewer guests, Next, choose a date).
- Step changes are announced in a polite live region, and booking errors use `role="alert"`.

## Motion

- The pill's shape springs to fit each step while content slides in a beat later in the direction of travel.
- The date strip follows drags 1:1, rubber-bands at the ends, and flicks glide to a day; party count digits roll.
- Reduced motion jumps the strip, drops slides and blurs, and swaps faces with fades.

## Responsive & RTL

- The root is a container; each step's face is capped at the container width minus 24px, up to 340 to 420px.
- The date strip drags horizontally with `touch-action: pan-y`, so vertical page scroll still works on touch.
- Layout uses logical properties throughout; arrows and drag direction mirror under `dir="rtl"`.

## Notes for AI agents

- Anchor it to the bottom of its container, pass `startDate` from the server, and wire `isAvailable` and `onConfirm` to your backend. Set `hourCycle` for display only; data stays in "HH:MM".
- The first day with any free time is preselected, so a closed first day renders struck through without extra props.
