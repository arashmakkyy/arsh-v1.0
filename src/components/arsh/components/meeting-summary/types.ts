import type { ReactNode } from "react";

export type MeetingPlatform = "google-meet" | "zoom" | "other";
export type MeetingSummaryStatus = "summarizing" | "ready" | "error";
export type MeetingSendTarget = "linear" | "notion";

export interface MeetingAttendee {
  id: string;
  name: string;
  /** Optional portrait; without one a pale pastel orb is rendered. */
  avatarUrl?: string;
  /** Tone token name used for the fallback orb, e.g. "sky". */
  tone?: "sky" | "violet" | "orchid" | "teal" | "green" | "amber" | "rose";
}

export interface MeetingQuote {
  speakerId: string;
  /** Seconds from the start of the recording. */
  at: number;
  text: string;
}

export interface MeetingPoint {
  id: string;
  text: string;
  quote?: MeetingQuote;
}

export interface MeetingActionItem extends MeetingPoint {
  ownerId?: string;
  /** Naive local ISO date, printed as-is. */
  due?: string;
  done?: boolean;
}

export interface MeetingSummaryData {
  title: string;
  platform: MeetingPlatform;
  /** Naive local start, printed as-is. */
  startsAt: string;
  durationMinutes: number;
  transcriptWords?: number;
  attendees: MeetingAttendee[];
  summary: MeetingPoint[];
  decisions: MeetingPoint[];
  actionItems: MeetingActionItem[];
}

export interface MeetingSummaryLabels {
  summary: string;
  decisions: string;
  actionItems: string;
  summarizing: string;
  doneOf: (done: number, total: number) => string;
  due: string;
  quoteAt: (time: string) => string;
  sendTo: (target: string, text: string) => string;
  retrySend: (target: string, text: string) => string;
  copyNotes: string;
  regenerate: string;
  errorTitle: string;
  tryAgain: string;
  emptyTitle: string;
  emptyBody: (platform: string) => string;
  words: (count: string) => string;
  minutes: (count: number) => string;
  platformNames: Record<MeetingPlatform, string>;
  targetNames: Record<MeetingSendTarget, string>;
}

export const DEFAULT_LABELS: MeetingSummaryLabels = {
  summary: "Summary",
  decisions: "Decisions",
  actionItems: "Action items",
  summarizing: "Summarizing transcript",
  doneOf: (done, total) => `${done} of ${total} done`,
  due: "Due",
  quoteAt: (time) => `Transcript quote at ${time}`,
  sendTo: (target, text) => `Send to ${target}: ${text}`,
  retrySend: (target, text) => `Retry sending to ${target}: ${text}`,
  copyNotes: "Copy notes as Markdown",
  regenerate: "Regenerate notes",
  errorTitle: "Couldn't summarize this meeting",
  tryAgain: "Try again",
  emptyTitle: "No transcript to summarize",
  emptyBody: (platform) =>
    `Transcription was off for this call. Turn it on in ${platform} to get notes next time.`,
  words: (count) => `${count} words`,
  minutes: (count) => `${count} min`,
  platformNames: { "google-meet": "Google Meet", zoom: "Zoom", other: "Video call" },
  targetNames: { linear: "Linear", notion: "Notion" },
};

export interface MeetingSummaryProps {
  meeting?: MeetingSummaryData;
  status?: MeetingSummaryStatus;
  error?: string;
  autoPlay?: boolean;
  streamIn?: boolean;
  model?: { name: string; icon?: ReactNode } | null;
  sendTargets?: MeetingSendTarget[];
  onSend?: (
    item: MeetingActionItem,
    target: MeetingSendTarget,
    signal: AbortSignal,
  ) => Promise<{ reference?: string; url?: string } | void>;
  onActionItemChange?: (item: MeetingActionItem, done: boolean) => void;
  onRegenerate?: () => void;
  labels?: Partial<MeetingSummaryLabels>;
  className?: string;
}

/** mm:ss (or h:mm:ss past an hour) for a quote offset in seconds. */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m).padStart(2, "0");
  return `${h > 0 ? `${h}:` : ""}${mm}:${String(sec).padStart(2, "0")}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "Tue, Oct 27" from a naive local ISO string, timezone-free. */
export function formatDay(iso: string): string {
  const [date] = iso.split("T");
  const [y, m, d] = (date ?? "").split("-").map(Number);
  if (!y || !m || !d) return iso;
  const day = DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${day}, ${MONTHS[m - 1]} ${d}`;
}

/** "Oct 29" from a naive local ISO date. */
export function formatDue(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  if (!m || !d) return iso;
  return `${MONTHS[m - 1]} ${d}`;
}

/** "10:00 to 10:42" from start + duration, timezone-free. */
export function formatRange(startsAt: string, durationMinutes: number): string {
  const time = startsAt.split("T")[1] ?? "00:00";
  const [h, min] = time.split(":").map(Number);
  const start = (h ?? 0) * 60 + (min ?? 0);
  const fmt = (t: number) =>
    `${Math.floor(t / 60) % 24}:${String(t % 60).padStart(2, "0")}`;
  return `${fmt(start)} to ${fmt(start + durationMinutes)}`;
}
