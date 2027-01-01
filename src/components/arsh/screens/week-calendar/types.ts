import type { ComponentType, Ref } from "react";

export type CalendarView = "week" | "workweek" | "day" | "3day" | "agenda";
export type CalendarPage = "calendar" | "invites" | "scheduling";
export type Rsvp = "yes" | "maybe" | "no";
export type CalendarColor = "blue" | "sky" | "green" | "violet" | "orchid" | "amber" | "rose" | "teal" | (string & {});

export interface CalendarPerson { id: string; name: string; email?: string; avatar?: string }
export interface CalendarAttendee { person: CalendarPerson; rsvp?: Rsvp | "waiting"; organizer?: boolean }
export interface CalendarConference { provider: "zoom" | "meet"; url: string }
export interface CalendarEvent {
  id: string; title: string; start: Date; end: Date; calendarId: string;
  allDay?: boolean; location?: string; description?: string;
  attendees?: CalendarAttendee[]; rsvp?: Rsvp; organizer?: CalendarPerson;
  conference?: CalendarConference;
}
export interface CalendarSource {
  id: string; name: string; color: CalendarColor; account?: string;
  hidden?: boolean; readOnly?: boolean; avatar?: string;
  icon?: ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
}
export interface CalendarChrome {
  title: string; month: string; view: CalendarView; availableViews: CalendarView[];
  visibleDays: Date[]; today: Date; canGoToday: boolean;
}
export interface CalendarController {
  previous(): void; next(): void; today(): void; setView(view: CalendarView): void;
  newEvent(): void; goToDay(day: Date): void; openEvent(id: string): void;
}
export interface WeekCalendarProps {
  events?: CalendarEvent[]; defaultEvents?: CalendarEvent[];
  onEventsChange?: (events: CalendarEvent[]) => void;
  onCreate?: (event: CalendarEvent) => void;
  onUpdate?: (event: CalendarEvent, previous: CalendarEvent) => void;
  onDelete?: (event: CalendarEvent) => void;
  onRespond?: (event: CalendarEvent, rsvp: Rsvp) => void;
  calendars?: CalendarSource[]; defaultDate?: Date; defaultView?: CalendarView;
  defaultPage?: CalendarPage; onViewChange?: (view: CalendarView) => void;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6; startHour?: number; endHour?: number;
  timeZone?: string; locale?: string; className?: string;
  labels?: Partial<WeekCalendarLabels>;
}
export interface CalendarBoardProps extends WeekCalendarProps {
  chrome?: "standalone" | "screen";
  hidden?: ReadonlySet<string>; onHiddenChange?: (hidden: ReadonlySet<string>) => void;
  controllerRef?: Ref<CalendarController>;
  onChromeChange?: (chrome: CalendarChrome) => void;
}
export interface WeekCalendarLabels {
  newEvent: string; jumpToDate: string; calendars: string; people: string;
  today: string; week: string; workWeek: string; day: string; threeDays: string; agenda: string;
  allDay: string; calendar: string; invites: string; scheduling: string;
  sundayStart: string; personalOnly: string; collapseSidebar: string; expandSidebar: string;
  showAgenda: string; hideAgenda: string; previousWeek: string; nextWeek: string;
  previousMonth: string; nextMonth: string; addTitle: string; save: string; cancel: string;
  pressEnterToSave: string; deleteEvent: string; done: string; going: string;
  yes: string; maybe: string; no: string; copyLink: string; copied: string;
  organizer: string; waiting: string; peopleCount: string; signOut: string;
  timeZones: string; localTime: string; waitingForYou: string; replies: string;
  decline: string; accept: string; bookingLinks: string; newLink: string;
  weeklyHours: string; unavailable: string; bookedNextWeek: string; paused: string;
  eventDeleted: string; undo: string; showCalendar: string; invitedYou: string;
}
