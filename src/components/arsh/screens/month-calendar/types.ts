import type { ComponentType } from "react";
import type { MonthCalendarLabels } from "./labels";

export type CalendarReply = "yes" | "maybe" | "no" | "pending";
export type CalendarIcon = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;

export interface CalendarAttendee {
  id: string;
  status: CalendarReply;
}

export interface CalendarEvent {
  id: string;
  title: string;
  calendarId: string;
  /** ISO start date, YYYY-MM-DD. */
  start: string;
  /** Inclusive ISO end date for all-day and multi-day events. */
  end?: string;
  /** 24-hour start time, HH:MM. Omit for all-day events. */
  time?: string;
  endTime?: string;
  location?: string;
  attendees?: CalendarAttendee[];
  organizer?: string;
  /** The signed-in user's reply; "pending" renders an outlined chip. */
  rsvp?: CalendarReply;
  video?: { provider: "zoom" | "meet"; url: string };
  notes?: string;
}

export interface CalendarSource {
  id: string;
  name: string;
  /** Any CSS color; the sample uses the --tone-* tokens. */
  color: string;
  icon?: CalendarIcon;
}

export interface CalendarPerson {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
}

export interface MonthCalendarProps {
  events?: CalendarEvent[];
  calendars?: CalendarSource[];
  people?: CalendarPerson[];
  userId?: string;
  /** ISO date treated as today. */
  today?: string;
  /** Controlled month as YYYY-MM. Pair with onMonthChange. */
  month?: string;
  defaultMonth?: string;
  onMonthChange?: (month: string) => void;
  weekStartsOn?: 0 | 1;
  showWeekends?: boolean;
  locale?: string;
  labels?: Partial<MonthCalendarLabels>;
  onEventCreate?: (event: CalendarEvent) => void | Promise<void>;
  onEventDelete?: (event: CalendarEvent) => void | Promise<void>;
  onEventChange?: (event: CalendarEvent) => void;
  className?: string;
}

export type CalendarPanel = { kind: "day"; date: string } | { kind: "event"; id: string }
  | { kind: "new"; date: string; endDate?: string } | null;
