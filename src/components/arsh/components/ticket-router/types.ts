import type { ReactNode } from "react";

export type TicketChannel = "email" | "intercom" | "slack" | "zendesk";

export interface TicketMessage {
  id: string;
  channel: TicketChannel;
  customer: string;
  company: string;
  subject: string;
  preview: string;
  receivedAt?: string;
  /** Sample classification used by the simulated classifier. */
  sample?: TicketClassification & { failFirst?: boolean };
}

export interface TicketClassification {
  intent: string;
  sentiment: string;
  confidence: number;
}

export interface TicketLane {
  id: string;
  label: string;
  assignees: string[];
  count?: number;
  review?: boolean;
}

export interface RoutedTicket {
  ticket: TicketMessage;
  classification: TicketClassification;
  lane: string;
  assignee?: string;
  suggestedLane?: string;
}

export interface TicketRouterLabels {
  routedToday: string;
  pause: string;
  resume: string;
  classifying: string;
  confidence: string;
  confidenceLow: string;
  suggested: string;
  noTickets: string;
  allCaughtUp: string;
  retry: string;
  sendToReview: string;
  errorFallback: string;
  pausedAnnouncement: string;
  resumedAnnouncement: string;
  simulatedSuffix: string;
  routedAnnouncement: string;
  reviewAnnouncement: string;
  movedAnnouncement: string;
  failedAnnouncement: string;
  reviewButtonLabel: string;
}

export const DEFAULT_LABELS: TicketRouterLabels = {
  routedToday: "routed today",
  pause: "Pause",
  resume: "Resume",
  classifying: "Classifying ticket",
  confidence: "confidence",
  confidenceLow: "confidence, low",
  suggested: "suggested",
  noTickets: "No tickets yet",
  allCaughtUp: "All caught up",
  retry: "Retry",
  sendToReview: "Send to review",
  errorFallback: "The classifier timed out after 8s. Retrying.",
  pausedAnnouncement: "Paused. New tickets wait in the queue.",
  resumedAnnouncement: "Resumed routing.",
  simulatedSuffix: " Simulated, nothing was sent.",
  routedAnnouncement: "{subject}: routed to {lane}, assigned to {assignee}.",
  reviewAnnouncement: "{subject}: routed to {lane}.",
  movedAnnouncement: "{subject}: moved to {lane}, assigned to {assignee}.",
  failedAnnouncement: "{subject}: classification failed.",
  reviewButtonLabel: "{subject}, from {customer}. {confidence}% confidence. Route to {lane}",
};

export interface TicketRouterProps {
  tickets?: TicketMessage[];
  lanes?: TicketLane[];
  initialRouted?: RoutedTicket[];
  classify?: (
    ticket: TicketMessage,
    ctx: { signal: AbortSignal },
  ) => Promise<TicketClassification>;
  route?: (ticket: TicketMessage, classification: TicketClassification) => string;
  reviewThreshold?: number;
  loop?: boolean;
  paused?: boolean;
  defaultPaused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  onRoute?: (ticket: RoutedTicket) => void;
  onReview?: (ticket: RoutedTicket, lane: string) => void;
  onError?: (ticket: TicketMessage, error: unknown) => void;
  maxVisible?: number;
  speed?: number;
  title?: string;
  model?: string;
  modelMark?: ReactNode;
  labels?: Partial<TicketRouterLabels>;
  className?: string;
}
