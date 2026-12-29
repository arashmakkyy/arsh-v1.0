import type { ReactNode } from "react";

export interface AvailabilityAttendee {
  /** Full name, used for the avatar label. */
  name: string;
  /** Short name shown in slot status lines. Defaults to the first word of `name`. */
  shortName?: string;
  /** Optional avatar artwork; a glossy token orb is rendered when omitted. */
  avatar?: ReactNode;
}

export interface AvailabilitySlot {
  /** Display time, e.g. "09:30". */
  time: string;
  /** Index into `attendees` of the person with a conflict, or null when everyone is free. */
  busyIndex: number | null;
}

export interface AvailabilityDay {
  /** Short weekday, e.g. "Mon". */
  weekday: string;
  /** Day of month label, e.g. "21". */
  dayOfMonth: string;
  /** Full date label, e.g. "Monday, 21 September". */
  dateLabel: string;
  slots: AvailabilitySlot[];
  /** Slot preselected when this day is chosen. Defaults to the first free slot. */
  defaultSlotIndex?: number;
}

export interface AvailabilityLabels {
  free: string;
  busy: string;
  everyoneFree: string;
  /** `{name}` is replaced with the busy attendee's short name. */
  conflictNote: string;
  openSuffix: string;
  confirm: string;
  confirmed: string;
  demoNote: string;
  weekGroup: string;
  timesGroup: string;
  /** `{selection}` is replaced with "Tuesday, 22 September, 09:00 to 09:30". */
  confirmedAnnouncement: string;
}

export const DEFAULT_LABELS: AvailabilityLabels = {
  free: "Free",
  busy: "Busy",
  everyoneFree: "Everyone is free",
  conflictNote: "{name} will be asked to move a conflict",
  openSuffix: "open",
  confirm: "Confirm time",
  confirmed: "Confirmed",
  demoNote: "Demo · No invites sent",
  weekGroup: "Week of 21 September",
  timesGroup: "Available times",
  confirmedAnnouncement: "Confirmed {selection}.",
};

export interface AvailabilityPickerProps {
  /** Called with the chosen day label and time when confirmed. */
  onConfirm?: (selection: { date: string; time: string }) => void;
  title?: string;
  subtitle?: string;
  attendees?: AvailabilityAttendee[];
  days?: AvailabilityDay[];
  /** Meeting length in minutes, used for the end time in the summary. */
  durationMinutes?: number;
  defaultDayIndex?: number;
  labels?: Partial<AvailabilityLabels>;
  className?: string;
}
