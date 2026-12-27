export type SupportChannel = "chat" | "email";
export type SupportConversationStatus = "open" | "snoozed" | "closed";
export type SupportActivityCategory = "product" | "billing";
export type SupportActivityIcon = "view" | "google" | "stripe" | "message" | "seat" | "clock";

export interface SupportAgent {
  id: string;
  name: string;
  avatarUrl?: string;
}

export interface SupportActivityItem {
  id: string;
  /** Timeline bucket the item belongs to, e.g. "Today" or "Earlier". */
  group: string;
  text: string;
  /** Short trailing stamp, e.g. "16:40" or "Nov 1". */
  when: string;
  icon: SupportActivityIcon;
  category: SupportActivityCategory;
}

export interface SupportPastConversation {
  id: string;
  title: string;
  date: string;
  body: string;
}

export interface SupportLinkedIssue {
  key: string;
  title: string;
  detail: string;
}

export interface SupportCalendarApp {
  detail: string;
  /** Calendar name used in the "Synced just now" confirmation. */
  account: string;
}

export interface SupportCustomer {
  id: string;
  name: string;
  company: string;
  role: string;
  online: boolean;
  /** Where the customer is right now, e.g. "Calendar settings". */
  onlineOn?: string;
  localTime: string;
  city: string;
  email: string;
  phone: string;
  plan: string;
  planPrice: string;
  seats: string;
  since: string;
  browser: string;
  note: string;
  avatarUrl?: string;
  calendar?: SupportCalendarApp;
  stripe?: { detail: string };
  issue?: SupportLinkedIssue;
  past: SupportPastConversation[];
  activity: SupportActivityItem[];
}

export interface SupportDayDivider {
  kind: "day";
  id: string;
  label: string;
}

export interface SupportEventItem {
  kind: "event";
  id: string;
  text: string;
  time?: string;
}

export interface SupportScreenshotAttachment {
  kind: "screenshot";
  id: string;
  name: string;
  size: string;
}

export interface SupportArticleAttachment {
  kind: "article";
  id: string;
  title: string;
  meta?: string;
}

export interface SupportFileAttachment {
  kind: "file";
  id: string;
  name: string;
  size: string;
}

export type SupportAttachment = SupportScreenshotAttachment | SupportArticleAttachment | SupportFileAttachment;

export interface SupportMessageItem {
  kind: "message";
  id: string;
  author: "customer" | "agent";
  text: string;
  time: string;
  delivery?: string;
  attachments?: SupportAttachment[];
}

export interface SupportNoteItem {
  kind: "note";
  id: string;
  authorId: string;
  text: string;
  time: string;
}

export type SupportThreadItem = SupportDayDivider | SupportEventItem | SupportMessageItem | SupportNoteItem;

/** A file or help article staged in the composer before it is sent. */
export type SupportDraftAttachment =
  | { kind: "file"; id: string; name: string; size: string }
  | { kind: "article"; id: string; title: string; meta?: string };

export interface SupportConversationRecord {
  id: string;
  customerId: string;
  subject: string;
  channel: SupportChannel;
  /** Queue id such as "scheduling", "billing" or "messaging". */
  team: string;
  status: SupportConversationStatus;
  /** Agent id, or null while unassigned. */
  assignee: string | null;
  priority: boolean;
  unread: boolean;
  mention: boolean;
  /** Minutes since the customer's last message; null when nobody is waiting. */
  waitingMinutes: number | null;
  /** Human label such as "Monday at 9:00", or "they reply". */
  snoozedUntil?: string | null;
  thread: SupportThreadItem[];
  /** Optional scripted customer replies consumed one per sent message. */
  scriptedReplies?: string[];
}

export interface SupportConversationProps {
  onSend?: (message: string) => void;
  onResolve?: (resolved: boolean) => void;
  defaultConversations?: SupportConversationRecord[];
  customers?: SupportCustomer[];
  agents?: SupportAgent[];
  currentAgent?: string;
  defaultConversationId?: string;
  workspace?: string;
  className?: string;
}
