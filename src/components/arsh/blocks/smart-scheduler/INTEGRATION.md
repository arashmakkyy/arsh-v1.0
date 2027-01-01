# Smart Scheduler

A scheduling card where one sentence like "Find 30 min with Maya and Leo next week, mornings" is read into chips. The three best slots are then ranked across everyone's Google Calendar and Outlook calendars, with an availability strip per person and conflicts called out. Picking a slot opens a draft invite with a Google Meet link, ready to send.

## When to use

- A scheduling assistant inside a CRM, recruiting tool, or team app that books internal meetings from one sentence.
- Showing why a time was suggested: who is free, what conflicts, and what is tentative.
- An AI feature demo where the result has to be checkable at a glance before anything is sent.

## When not to use

- Public booking pages where guests pick from your open times; use availability-picker or booking-pill.
- Browsing or editing a full calendar; use week-calendar or month-calendar.
- Picking a single date or time without other people involved; use date-picker or time-picker.

## Installation

```bash
npx shadcn@latest add @arsh/smart-scheduler
```

Installs the item files plus the `arsh-brand-icons` and `arsh-motion-tokens` registry dependencies. The host app must load the Arsh foundation tokens (`foundation.css`) once.

## Usage

```tsx
import { SmartScheduler } from "@/components/arsh/blocks/smart-scheduler";

export function ScheduleCard({ me }) {
  return (
    <SmartScheduler
      organizer={me}
      defaultQuery=""
      timeZone="ET"
      parse={(query, signal) =>
        fetch("/api/schedule/parse", { method: "POST", body: JSON.stringify({ query }), signal }).then(async (res) => {
          if (!res.ok) throw new Error((await res.json()).message ?? "Couldn't read that request.");
          return res.json();
        })}
      findSlots={(request, signal) =>
        fetch("/api/schedule/slots", { method: "POST", body: JSON.stringify(request), signal }).then((res) => res.json())}
      onSend={(invite, signal) =>
        fetch("/api/schedule/invite", { method: "POST", body: JSON.stringify(invite), signal }).then((res) => {
          if (!res.ok) throw new Error("Not sent");
        })}
    />
  );
}
```

With no props it plays a simulated run on a loop until someone clicks or types in the card.

## API reference

### SmartScheduler

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultQuery` | `string` | `"Find 30 min with Maya and Leo next week, mornings"` | The request in the field on first render. |
| `placeholder` | `string` | `"Find 30 min with Maya next week"` | Placeholder for the empty field. |
| `organizer` | `SchedulerPerson` | sample organizer | The person sending the invite: `{ id, name, avatar?, email?, calendar?: "google" \| "outlook" }`. Shown as "You" in the strips. |
| `directory` | `SchedulerPerson[]` | sample directory | People the built-in parser can match by first name. Ignored when you pass `parse`. |
| `parse` | `(query, signal) => Promise<ScheduleRequest>` | – | Turns the request into `{ duration, people, range: { label, detail, days }, window: { id, label, start, end } }` (minutes from midnight). Wire your LLM call with structured output here. Throw an `Error` with a short message to show it in the card. A new request aborts the signal. |
| `findSlots` | `(request, signal) => Promise<SlotSuggestion[]>` | – | Returns ranked slots, best first; the first three are shown. Each is `{ id, day, start, end, reason, conflicts, busy }`. `busy` feeds the strips. An empty array shows the no-time-works state. |
| `onSend` | `(invite, signal) => Promise<void>` | – | Sends `{ title, slot, organizer, people, meetLink, timeZone }`. Reject to show the retry state. Without it the send is simulated and the card says nothing was sent. |
| `onPick` | `(slot) => void` | – | Called when a slot is picked and the draft opens. |
| `meetLink` | `string` | `"meet.google.com/kfq-rvwp-zte"` | Video link on the draft. Create a real one in `onPick` and pass it back. |
| `timeZone` | `string` | `"ET"` | Short time zone label shown beside the window and the invite time. |
| `autoPlay` | `boolean` | `true` without `parse`, `findSlots` and `onSend` | Plays read, preview, pick and send on a loop. Stops for good on the first click or key press in the card, pauses off screen, and is off under reduced motion. |
| `labels` | `Partial<SmartSchedulerLabels>` | English defaults | Override any UI string. |
| `className` | `string` | – | Class on the root element. |

### BusyBlock

One event on an attendee's day, as drawn in the strips: `{ start, end, title, tentative? }`, minutes from midnight. Tentative blocks are drawn with a dashed outline and treated as a soft conflict.

The sample parser and slot finder (`parseScheduleRequest`, `findScheduleSlots`) are exported as a reference implementation.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter | In the field, reads the request and finds times. |
| Tab | Moves from the field to Find times, then to the suggested slots, or through the draft's title, copy link, Back and Send invite. |
| Arrow up / Arrow down | Moves between the suggested slots; focusing a slot previews it in the strips. |
| Enter / Space | On a slot, opens the draft invite. |
| Escape | In the draft, goes back to the suggestions. |

## Accessibility

- The field is a labeled search form, the chips are a list named "What was understood", and the slots are a list of buttons whose text carries the day, the time and the reason.
- Each strip is an image with a label listing that person's events in the window, with tentative ones marked, or free.
- Conflicts are never color alone: a warning icon plus a reason in words, and a dashed outline for tentative events.
- Reading, the parsed request, the number of times found, the draft and the send result are announced in a polite status region; the demo says nothing was sent.
- Pointer focus draws no ring; keyboard focus shows the shared focus ring.

## Motion

- Chips fade in from 2px, 40ms apart. Reading and checking calendars show a short shimmer on the label.
- The slot highlight and the strip column slide together on a critically damped spring as the pointer or focus moves; busy blocks crossfade when the day changes.
- Suggestions, states and the draft share one fixed height and swap with a single crossfade, so the card never changes size.
- The demo loop pauses off screen. Reduced motion drops the loop and the travel and opens on the ranked times.

## Responsive & RTL

- Holds from 320px to 600px. Below about 460px the button keeps only its icon, chip details hide and the name column narrows; below 400px the people chip shows avatars only.
- Long names, reasons and links truncate with an ellipsis; nothing wraps, so rows keep their height.
- Logical properties throughout; the card mirrors in `dir="rtl"` while Latin names, times and links stay bidi-isolated.

## Notes for AI agents

- Use `parse` for the LLM step (structured output with duration, people ids, range, window) and keep `findSlots` deterministic: query free/busy (Google Calendar freeBusy, Microsoft Graph getSchedule) and score slots server side.
- Return busy blocks for every attendee on each slot's day so the strips can draw them; titles can be "Busy" when you only have free/busy access.
- The built-in `parseScheduleRequest` and `findScheduleSlots` work on the sample calendars; they are a reference, not a production parser.
- Do not edit shared foundation or brand-icon files; pass real avatar URLs via `SchedulerPerson.avatar` when you have them.
