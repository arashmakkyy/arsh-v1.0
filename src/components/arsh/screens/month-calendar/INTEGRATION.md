# Month Calendar

A complete calendar app screen with a month grid, event chips and overflow, a docked day panel showing busy time, guests, video links and free gaps that can be blocked as focus time, plus calendar and text filters, drag rescheduling, invitations, upcoming events and teammate views.

## When to use

- The month view of a calendar, scheduling, booking or team-planning app.
- Team or content calendars with categories and invitations.
- Planning across many events, trips and multi-day launches.

## When not to use

- Hour-by-hour scheduling; use a week calendar instead.
- Picking one date in a form; use a date picker instead.
- Project phases with dependencies; use a Gantt timeline instead.

## Installation

```bash
npx shadcn@latest add @arsh/month-calendar
```

Install the Arsh foundation tokens once in your host app and import `foundation.css` before this screen. The screen fills 100% of its parent, so give the parent a definite height.

## Usage

```tsx
import { useState } from "react";
import { MonthCalendar } from "@/components/arsh/screens/month-calendar";

export function CalendarPage({ events, calendars, people, user }) {
  const [month, setMonth] = useState("2026-11");
  return (
    <div style={{ height: "100dvh" }}>
      <MonthCalendar
        events={events}
        calendars={calendars}
        people={people}
        userId={user.id}
        month={month}
        onMonthChange={setMonth}
        today={new Date().toISOString().slice(0, 10)}
        onEventCreate={(event) => fetch("/api/events", { method: "POST", body: JSON.stringify(event) })}
        onEventChange={(event) => fetch(`/api/events/${event.id}`, { method: "PATCH", body: JSON.stringify(event) })}
        onEventDelete={(event) => fetch(`/api/events/${event.id}`, { method: "DELETE" })}
      />
    </div>
  );
}
```

With no props it renders a complete sample November 2026 workspace so every view can be evaluated before wiring an API.

## API reference

### MonthCalendar props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `events` | `CalendarEvent[]` | sample November 2026 events | Events with `id`, `title`, `calendarId`, ISO `start` and optional inclusive `end`. Optional fields are 24-hour `time`/`endTime`, `location`, `attendees` (`{ id, status }`), `organizer`, `rsvp` (`yes`, `maybe`, `no`, `pending`), `video` (`{ provider: "zoom" \| "meet", url }`) and `notes`. Pending events show outlined chips and appear under Invitations. |
| `calendars` | `CalendarSource[]` | Work, Launch, Personal, Travel, Holidays | Calendars with `id`, `name`, any CSS `color` and an optional Lucide `icon`. The icon is drawn in the calendar colour wherever its events appear and defaults to a calendar glyph. The sample uses `--tone-*` tokens. |
| `people` | `CalendarPerson[]` | sample team | People referenced by attendees and organizers, with `id`, `name`, optional `avatar` and `email`. The first five teammates fill the sidebar. |
| `userId` | `string` | `"emma-collins"` | The signed-in person in `people`. Their invites get an RSVP control and their name fills the account row. |
| `today` | `string` | sample date | ISO date treated as today. |
| `month` | `string` | – | Controlled month as `YYYY-MM`. Pair with `onMonthChange`. |
| `defaultMonth` | `string` | today's month | Month shown on mount when uncontrolled. |
| `onMonthChange` | `(month: string) => void` | – | Called when the month changes. |
| `weekStartsOn` | `0 \| 1` | `1` | `0` starts weeks on Sunday, `1` on Monday. The workspace menu can switch it. |
| `showWeekends` | `boolean` | `true` | Shows Saturday and Sunday columns. The workspace menu can switch it. |
| `locale` | `string` | `"en-US"` | Locale for month, weekday, date and time labels. |
| `labels` | `Partial<MonthCalendarLabels>` | English defaults | Override any UI string, including the workspace name. |
| `onEventCreate` | `(event: CalendarEvent) => void \| Promise<void>` | – | Persists a new event, including focus time blocked from the day panel. Throw an `Error` to keep the form open and show its message. |
| `onEventDelete` | `(event: CalendarEvent) => void \| Promise<void>` | – | Deletes an event. Undo in the toast calls `onEventCreate` with the same event. |
| `onEventChange` | `(event: CalendarEvent) => void` | – | Called after an event is moved, answered or put on another calendar, with the updated event. |
| `className` | `string` | – | Extra class on the root. |

Exported types: `CalendarAttendee`, `CalendarEvent`, `CalendarIcon`, `CalendarPerson`, `CalendarReply`, `CalendarSource`, `MonthCalendarLabels`, `MonthCalendarProps`. `DEFAULT_LABELS` is exported for localization.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Arrow keys | Move between days; crossing the month edge turns the month. |
| Enter / Space | Opens the focused day in the day panel. |
| Page up / Page down | Previous and next month. |
| T | Jumps to today. |
| N | New event on the selected day. |
| / | Focuses the event filter. Escape clears it. |
| Alt + arrow keys | Moves the focused event by a day or a week. |
| Delete / Backspace | Deletes the focused event, with Undo in the toast. |
| Escape | Returns the panel from an event or the new-event form to the day. |
| ? | Opens the keyboard shortcuts. |
| Command K | Searches the sidebar. |

## Accessibility

- The month is a grid of rows and cells; each day button is named with its full date, today state and event count, with a roving tab index.
- Event chips are buttons named with title, dates, times and reply state; the overflow button names how many events it reveals and on which day.
- Calendar filters in the sidebar are toggle buttons with `aria-pressed` and a named Only button; replies use a segmented group and the calendar picker is a listbox.
- Calendars are told apart by icon and name, never by colour alone; pending events are outlined and declined events strike the title.
- Moves, deletes, replies and new events are announced through a polite live region and the toast.

## Motion

- The month crossfades with a 12px shift, and the title changes with it.
- Chips keep stable lanes when events are added, moved, removed or filtered; dragging shows a ghost and drop highlight.
- The day panel switches between day, event and new-event states; selecting another day updates it in place.
- Buttons press to 0.97 and sidebar hover fills are instant.
- `prefers-reduced-motion` removes shifts and glides while keeping final states.

## Responsive & RTL

- From 1080px of container width the day panel sits beside the month; below that it opens as a sheet from the end side.
- Below 900px the sidebar becomes a sheet opened from the menu button and the main card goes full-bleed.
- Below 560px the month shows load ticks, up to four per day, with the selected day's event list below; both scroll together.
- All layout uses logical properties, directional icons mirror in `dir="rtl"`, and Latin dates, times and counts stay bidi-isolated. Both dark-mode selectors and all accent presets work through foundation tokens.

## Notes for AI agents

- Give the parent a definite height; the screen fills 100% of it and each region scrolls internally.
- Store end dates inclusively. Timed events show as chips with the time in the calendar colour; all-day and multi-day events show as tinted bars.
- The screen keeps a working copy of events for immediate feedback. Persist through the callbacks and pass a new React `key` when replacing the whole dataset.
- Week layouts follow the real row height, so lanes adapt to the container. Filtering runs in memory; keep very large datasets server-windowed by month.
- Video-provider marks come from the shared Arsh brand-icon library. People without an `avatar` URL render deterministic gradient orbs.
