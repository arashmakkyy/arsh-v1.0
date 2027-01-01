export type TriageChannel = "email" | "chat" | "x" | "github";
export type TriageStatus = "open" | "snoozed" | "resolved";
export type TriagePriority = "urgent" | "high" | "normal" | "low";
export type TriageTone = "rose" | "amber" | "violet" | "sky" | "teal" | "green" | "orchid";

export interface TriageMessage {
  id: string;
  author: string;
  role?: string;
  at: string;
  body: string;
  kind: "customer" | "agent" | "note" | "event";
}

export interface TriageConversation {
  id: string;
  number: number;
  customerId: string;
  subject: string;
  channel: TriageChannel;
  status: TriageStatus;
  priority: TriagePriority;
  tagIds: string[];
  assigneeId?: string;
  unread?: boolean;
  /** Minutes until the reply target; negative means overdue. */
  dueInMinutes?: number;
  ago: string;
  snoozedUntil?: string;
  resolvedAt?: string;
  linkedIssue?: { ref: string; title: string };
  messages: TriageMessage[];
}

export interface TriageCustomer {
  id: string;
  name: string;
  email: string;
  company: string;
  plan: string;
  localTime: string;
  since: string;
  mrr: string;
  lastInvoice: string;
  nextInvoice: string;
  duplicateCharge?: string;
  history: Array<{ subject: string; meta?: string }>;
}

export interface TriageAgent {
  id: string;
  name: string;
  role: string;
  capacity: number;
  away?: string;
}

export interface TriageTag {
  id: string;
  label: string;
  tone: TriageTone;
  icon: "bug" | "billing" | "feature" | "onboarding" | "account";
}

export interface InboxTriageProps {
  defaultConversations?: TriageConversation[];
  customers?: TriageCustomer[];
  agents?: TriageAgent[];
  tags?: TriageTag[];
  currentAgent?: string;
  workspace?: string;
  onConversationsChange?: (conversations: TriageConversation[]) => void;
  className?: string;
}
