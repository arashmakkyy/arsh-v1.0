# Availability Picker

A day strip and time slot list for a group meeting, with attendee avatars, per-person free/busy marks, and a confirmation step. Days, slots, and attendees ship as sample data; replace them with availability from your calendar service.

## When to use

- Picking a meeting time that works for several attendees.
- Booking flows that show a few days and open slots with a confirmation step.

## When not to use

- Use calendar or date-picker to pick a single date.
- Use time-picker for a free time input.
- Use event-invite to show and respond to an invite.

## Installation

```bash
npx shadcn@latest add @arsh/availability-picker
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` (installed automatically as registry dependencies).

## Usage

```tsx
import { AvailabilityPicker } from "@/components/arsh/blocks/availability-picker";

export function Schedule() {
  return (
    <AvailabilityPicker
      onConfirm={({ date, time }) => bookMeeting({ date, time })}
    />
  );
}
```

## API reference

### AvailabilityPicker

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onConfirm` | `(selection: { date: string; time: string }) => void` | – | Called with the chosen day label and time when confirmed. |
| `title` | `string` | `"Product review"` | Meeting title. |
| `subtitle` | `string` | `"30 minutes · Zürich time"` | Duration / timezone line under the title. |
| `attendees` | `AvailabilityAttendee[]` | sample attendees | People whose availability is shown; order defines the free/busy marks. Each entry: `name`, optional `shortName`, optional `avatar` node. |
| `days` | `AvailabilityDay[]` | sample week | Days to offer. Each entry: `weekday`, `dayOfMonth`, `dateLabel`, `slots` (`{ time, busyIndex }`, `busyIndex: null` when everyone is free), optional `defaultSlotIndex`. |
| `durationMinutes` | `number` | `30` | Meeting length used for the end time in the summary. |
| `defaultDayIndex` | `number` | `0` | Initially selected day. |
| `labels` | `Partial<AvailabilityLabels>` | English defaults | Override any UI string (free/busy, confirm, notes, group labels). |
| `className` | `string` | – | Extra classes on the root container. |

`onConfirm` receives display strings, so map them back to real timestamps in your scheduling service. Times are labeled Zürich time in the sample data. Load availability before render, since the block does no fetching.

## Keyboard interactions

- Days and time slots are native buttons; Tab moves through them and Enter/Space selects.
- The confirm button is reachable by Tab after the slots.

## Accessibility

- Days and times are labeled groups of buttons with `aria-pressed`.
- The selected day label and the final confirmation are `aria-live` regions.
- Attendee avatars expose each person's name via `role="img"`; the free/busy marks are decorative and mirrored in the slot status text.

## Motion

- Time slots slide in from the direction of the day change (mirrored in RTL).
- The selected day highlight moves with a shared `layoutId` on a responsive spring; the selected slot check springs in.
- Reduced motion removes the horizontal offset and uses zero durations.

## Responsive & RTL

- Container-query driven: the five days sit in a fixed five-column grid and time slots in two columns at wide widths.
- Below 560px container width the card chrome drops (borderless, full-bleed), day cards shrink and hide the open count, the free/busy legend hides, slots stack in one column, and the confirm button goes full width.
- Fully logical RTL: layout mirrors, Latin labels and times are bidi-isolated, and slide direction follows reading direction.

## Notes for AI agents

- Use for picking a meeting time across several people.
- Replace the sample `days`, `slots`, and `attendees` with real availability; keep `busyIndex` pointing into the `attendees` array.
- Do not invent props beyond the table above; connect confirmation to your scheduling service via `onConfirm`.
