import type { ReactNode } from "react";

export type HandoffStage =
  | "assistant"
  | "transferring"
  | "connected"
  | "resolved"
  | "unavailable";

export type HandoffSender = "customer" | "assistant" | "agent";

export type HandoffScenario = "handoff" | "unavailable";

export type HandoffTyping = "assistant" | "agent" | null;

export interface HandoffMessage {
  id: string;
  from: HandoffSender;
  text: string;
  time?: string;
  streaming?: boolean;
}

export interface HandoffSummaryField {
  label: string;
  value: string;
}

export interface HandoffSummary {
  issue: string;
  fields?: HandoffSummaryField[];
}

export interface HandoffAssistant {
  name?: string;
  model?: string;
  mark?: ReactNode;
}

export interface HandoffAgent {
  name: string;
  role?: string;
  avatar?: string;
  joinedAt?: string;
}

export type HandoffProvider =
  | "intercom"
  | "zendesk"
  | { name: string; mark: ReactNode };

export interface AgentHandoffProps {
  /** Leave out to play the built-in simulated conversation. */
  stage?: HandoffStage;
  /** Conversation with the assistant before the handoff. */
  messages?: HandoffMessage[];
  /** Everything after the handoff card, including notes while waiting. */
  agentMessages?: HandoffMessage[];
  /** Who is currently typing. */
  typing?: HandoffTyping;
  /** What the assistant passes to the person, shown from transferring on. */
  summary?: HandoffSummary;
  assistant?: HandoffAssistant;
  agent?: HandoffAgent;
  provider?: HandoffProvider;
  replyEstimate?: string;
  title?: string;
  subtitle?: string;
  /** Shows the composer when provided. */
  onSend?: (text: string) => void;
  /** Shows Talk to a person under the assistant's last answer while stage is assistant. */
  onRequestHuman?: () => void;
  /** Shows Cancel on the handoff card while transferring. */
  onCancelTransfer?: () => void;
  /** Shows Try again on the handoff card when the stage is unavailable. */
  onRetry?: () => void;
  placeholder?: string;
  height?: number | string;
  /** One-off screen-reader message, such as a refund confirmation. */
  notice?: string;
  /** Simulation only: unavailable stops when nobody picks the transfer up. */
  scenario?: HandoffScenario;
  className?: string;
}
