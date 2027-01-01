# Week calendar

## When to use

Use `WeekCalendar` as the main calendar surface of a product: a week,
work-week or day grid with drag create/move/resize, an invites page with RSVP,
a scheduling page with booking links and weekly hours, and an agenda panel
with world clocks. `CalendarBoard` is the same surface for hosts that drive
the chrome themselves through `controllerRef` and `onChromeChange`.

## When not to use

For a month overview use `month-calendar`. For a read-only list of upcoming
events, a simple agenda list is lighter than this full screen.

## Installation

```bash
npx shadcn@latest add @arsh-pro/week-calendar
```

## Usage

```tsx
import { WeekCalendar } from "@/components/arsh/screens/week-calendar/week-calendar";

export function CalendarPage() {
  return (
    <div className="h-dvh">
      <WeekCalendar
        onCreate={(event) => save(event)}
        onUpdate={(event, previous) => save(event)}
        onDelete={(event) => remove(event)}
        onRespond={(event, rsvp) => reply(event, rsvp)}
      />
    </div>
  );
}
```

With no props the screen renders the sample week (November 2026) with sample
calendars grouped by account. Pass `events` for controlled state or
`defaultEvents` for uncontrolled state; every change fires `onEventsChange`
plus the specific `onCreate` / `onUpdate` / `onDelete` / `onRespond`
callback. `calendars` replaces the sample sources; a calendar's `account`
groups it in the sidebar (an email account gets a Google mark, `iCloud` an
Apple mark, `People` a teammate overlay list). `hidden` plus `onHiddenChange`
control calendar visibility from the host.

## API reference

| Prop | Type | Notes |
| --- | --- | --- |
| `events` / `defaultEvents` | `CalendarEvent[]` | Controlled or initial events |
| `onEventsChange` | `(events) => void` | Fires after every mutation |
| `onCreate` / `onUpdate` / `onDelete` | callbacks | `onUpdate` also receives the previous event |
| `onRespond` | `(event, rsvp) => void` | RSVP from the grid popover or invites page |
| `calendars` | `CalendarSource[]` | Name, color token, account, hidden, readOnly |
| `defaultDate` / `defaultView` / `defaultPage` | `Date` / view / page | Initial focus, view and page |
| `onViewChange` | `(view) => void` | Week, work week, day, 3-day, agenda |
| `weekStartsOn` | `0`–`6` | Default Monday (`1`); the workspace menu can switch to Sunday |
| `startHour` / `endHour` | `number` | Visible hour range, default `0`–`24` |
| `timeZone` / `locale` | `string` | Gutter zone label and date/time formatting |
| `labels` | `Partial<WeekCalendarLabels>` | Every visible string |
| `className` | `string` | Root element |
| `hidden` / `onHiddenChange` | `ReadonlySet<string>` | Board variant visibility control |
| `controllerRef` | `Ref<CalendarController>` | `previous`, `next`, `today`, `setView`, `newEvent`, `goToDay`, `openEvent` |
| `onChromeChange` | `(chrome) => void` | Title, month, view, visible days, today state |

`CalendarEvent` carries `id`, `title`, `start`, `end`, `calendarId` and
optional `allDay`, `location`, `description`, `attendees` (with per-person
RSVP and organizer flag), `organizer`, `rsvp` and `conference`
(`{ provider: "zoom" | "meet", url }`). Events where the current user is a
waiting attendee render as dashed invites and collect on the invites page.

## Keyboard interactions

Arrow keys move between days or weeks, `T` goes to today, `N` creates an
event, `D` and `W` switch day/week views, `Delete` removes the selected
event, `Escape` closes popovers, and `Cmd/Ctrl+Z` undoes the last change.
With an event selected, `Alt` plus an arrow moves it by a day or 15 minutes
and `Alt+Shift+Up/Down` changes its length. Dragging on empty time creates
an event snapped to 15 minutes; dragging an event moves it and dragging its
bottom edge resizes it.

## Accessibility

Events are buttons with title, time range and location in their accessible
name. Calendar toggles are checkboxes, booking-link and weekly-hour toggles
are switches, the view switcher is a tablist, and popovers are dialogs that
close on `Escape` or outside press. Focus rings use the accent token and
motion respects `prefers-reduced-motion`.

## Motion

Popovers and the undo toast use the shared Arsh motion tokens; view and page
changes are instant, matching a dense productivity surface.

## Responsive & RTL

Below 900px the sidebar becomes a sheet behind a hamburger and the header
gains a create button. Below 640px the grid shows three days and the view
switcher becomes 3 days / Day / Agenda. Layout uses logical properties
throughout, so RTL mirrors the sidebar, grid and popovers; Latin sample data
stays left-to-right where it is an identifier.

## Notes for AI agents

Keep event `calendarId` values in sync with `calendars`; unknown ids fall
back to the sky tone. Sample data lives in `data.ts` and is only used when
neither `events` nor `defaultEvents` is passed. Do not edit the shared
brand-icon or motion-token libraries from this item; import them through the
`brand-icons.ts` and `motion.ts` bridges.
