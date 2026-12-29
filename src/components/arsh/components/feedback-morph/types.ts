import type { ReactNode } from "react";

export interface FeedbackMood {
  value: string;
  label: string;
  icon: ReactNode;
  /** Placeholder shown in the note once this mood is picked. */
  prompt: string;
}

export interface FeedbackSubmission {
  mood: string | null;
  message: string;
}

export interface FeedbackMorphLabels {
  close: string;
  moodGroup: string;
  pickFace: string;
  note: string;
  send: string;
  sending: string;
  charactersLeft: (count: number) => string;
  emptyHint: string;
  emptyAnnouncement: string;
  error: string;
  errorAnnouncement: string;
  sendingAnnouncement: string;
}

export const DEFAULT_FEEDBACK_LABELS: FeedbackMorphLabels = {
  close: "Close feedback",
  moodGroup: "Mood",
  pickFace: "Pick the face that fits",
  note: "Your note",
  send: "Send",
  sending: "Sending",
  charactersLeft: (count) => `${count} left`,
  emptyHint: "Pick a face or write a note",
  emptyAnnouncement: "Pick a face or write a note first",
  error: "Couldn’t send. Try again.",
  errorAnnouncement: "Couldn’t send your feedback. Your note is still here.",
  sendingAnnouncement: "Sending your feedback",
};

export interface FeedbackMorphProps {
  /** The pill's label. */
  label?: string;
  /** Question at the top of the panel. */
  title?: string;
  /** Mood faces; five read best, three or more work. */
  moods?: FeedbackMood[];
  /** Prompt in the empty note before a mood is picked. */
  placeholder?: string;
  /** Character limit of the note. */
  maxLength?: number;
  /** Text in the success pill. */
  successLabel?: string;
  /**
   * Receives the note. Return a promise to hold the sending state; a
   * rejection keeps the panel open with an error and the draft intact.
   */
  onSubmit?: (feedback: FeedbackSubmission) => void | Promise<unknown>;
  /** Milliseconds the success pill stays before folding back into the button. */
  resetAfter?: number;
  /** Whether the panel grows down from the pill or up from it. */
  side?: "bottom" | "top";
  /** Horizontal anchor of the growing panel. */
  align?: "start" | "center" | "end";
  labels?: Partial<FeedbackMorphLabels>;
  className?: string;
}
