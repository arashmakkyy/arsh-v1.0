export interface SchedulerPerson {
  id: string;
  name: string;
  avatar?: string;
  email?: string;
  calendar?: "google" | "outlook";
  /** Gradient stops for the sample avatar orb when no image is given. */
  orb?: string;
}

export interface BusyBlock {
  start: number;
  end: number;
  title: string;
  tentative?: boolean;
}

export interface ScheduleDay {
  id: string;
  label: string;
}

export interface ScheduleWindow {
  id: string;
  label: string;
  start: number;
  end: number;
}

export interface ScheduleRequest {
  duration: number;
  people: SchedulerPerson[];
  range: { label: string; detail: string; days: ScheduleDay[] };
  window: ScheduleWindow;
}

export interface SlotConflict {
  personId: string;
  title: string;
  tentative?: boolean;
}

export interface SlotSuggestion {
  id: string;
  day: ScheduleDay;
  start: number;
  end: number;
  reason: string;
  conflicts: SlotConflict[];
  busy: Record<string, BusyBlock[]>;
}

export interface InviteDraft {
  title: string;
  slot: SlotSuggestion;
  organizer: SchedulerPerson;
  people: SchedulerPerson[];
  meetLink: string;
  timeZone: string;
}

export interface SmartSchedulerLabels {
  findTimes: string;
  reading: string;
  checking: string;
  availability: string;
  best: string;
  back: string;
  sendInvite: string;
  sent: string;
  simulated: string;
  couldntSend: string;
  understood: string;
  idleHint: string;
  idleBody: string;
  you: string;
  andYou: string;
  copyLink: string;
  copied: string;
  syncWith: string;
}

export const DEFAULT_LABELS: SmartSchedulerLabels = {
  findTimes: "Find times",
  reading: "Reading your request",
  checking: "Checking {count} calendars",
  availability: "Availability",
  best: "Best",
  back: "Back",
  sendInvite: "Send invite",
  sent: "Sent",
  simulated: "Simulated, nothing was sent",
  couldntSend: "Couldn't send",
  understood: "What was understood",
  idleHint: "Add a duration, guests and time range.",
  idleBody: "Ranked times across everyone's calendars appear here",
  you: "You",
  andYou: "and you",
  copyLink: "Copy Meet link",
  copied: "Copied",
  syncWith: "Sync with {names}",
};

export interface SmartSchedulerProps {
  defaultQuery?: string;
  placeholder?: string;
  organizer?: SchedulerPerson;
  directory?: SchedulerPerson[];
  parse?: (query: string, signal: AbortSignal) => Promise<ScheduleRequest>;
  findSlots?: (request: ScheduleRequest, signal: AbortSignal) => Promise<SlotSuggestion[]>;
  onSend?: (invite: InviteDraft, signal: AbortSignal) => Promise<void>;
  onPick?: (slot: SlotSuggestion) => void;
  meetLink?: string;
  timeZone?: string;
  autoPlay?: boolean;
  labels?: Partial<SmartSchedulerLabels>;
  className?: string;
}
