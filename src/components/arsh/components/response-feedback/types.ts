import type { ReactNode } from "react";

export type FeedbackRating = "up" | "down" | null;

export interface FeedbackEvent {
  messageId?: string;
  rating: FeedbackRating;
  stage: "rating" | "details";
  reasons: string[];
  comment: string;
}

export interface ResponseFeedbackLabels {
  goodResponse: string;
  badResponse: string;
  copyReply: string;
  copied: string;
  regenerate: string;
  whatWentWrong: string;
  whatWasGood: string;
  closeFeedback: string;
  cancel: string;
  submit: string;
  send: string;
  skip: string;
  tryAgain: string;
  couldntSend: string;
  thanksTitle: string;
  simulatedThanks: string;
  realThanks: string;
  otherPlaceholder: string;
  detailsLabel: string;
  negativeGroup: string;
  positiveGroup: string;
  markedBad: string;
  markedGood: string;
  cleared: string;
  sending: string;
  errorAnnouncement: string;
  simulatedNote: string;
}

export const DEFAULT_LABELS: ResponseFeedbackLabels = {
  goodResponse: "Good response",
  badResponse: "Bad response",
  copyReply: "Copy reply",
  copied: "Copied",
  regenerate: "Regenerate",
  whatWentWrong: "What went wrong?",
  whatWasGood: "What was good?",
  closeFeedback: "Close feedback",
  cancel: "Cancel",
  submit: "Submit",
  send: "Send",
  skip: "Skip",
  tryAgain: "Try again",
  couldntSend: "Couldn't send",
  thanksTitle: "Thanks for the feedback",
  simulatedThanks: "Demo feedback saved.",
  realThanks: "It helps improve future replies.",
  otherPlaceholder: "Tell us what went wrong",
  detailsLabel: "Feedback details",
  negativeGroup: "What went wrong?",
  positiveGroup: "What was good?",
  markedBad: "Marked as a bad response. Tell us what went wrong.",
  markedGood: "Marked as a good response. Tell us what was good, or skip.",
  cleared: "Rating cleared.",
  sending: "Sending feedback.",
  errorAnnouncement: "Couldn't send your feedback. Try again.",
  simulatedNote: "Simulated, nothing was sent.",
};

export interface FeedbackActionsProps {
  leading?: ReactNode;
  onFeedback?: (
    event: FeedbackEvent,
    context: { signal: AbortSignal },
  ) => void | Promise<void>;
  messageId?: string;
  rating?: FeedbackRating;
  defaultRating?: FeedbackRating;
  onRatingChange?: (rating: FeedbackRating) => void;
  negativeReasons?: string[];
  positiveReasons?: string[];
  allowComment?: boolean;
  commentPlaceholder?: string;
  commentMaxLength?: number;
  privacyNote?: ReactNode;
  thanksMessage?: ReactNode;
  thanksDuration?: number;
  trailing?: ReactNode;
  disabled?: boolean;
  className?: string;
  labels?: Partial<ResponseFeedbackLabels>;
}

export interface ResponseFeedbackProps extends Omit<FeedbackActionsProps, "leading"> {
  model?: { name: string; mark?: ReactNode };
  prompt?: ReactNode | null;
  children?: ReactNode;
  copyText?: string | null;
  onRegenerate?: () => void;
}

export const SAMPLE_PROMPT = "Why is my orders query slower with the new index?";
export const SAMPLE_REPLY =
  "The index sorts orders by date before filtering for payment. Try indexing both status and created_at so the database can filter and sort in one pass.";
