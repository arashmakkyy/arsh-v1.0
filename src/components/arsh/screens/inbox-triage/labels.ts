export interface InboxTriageLabels {
  inbox: string; assignedToMe: string; unassigned: string; snoozed: string; resolved: string;
  labels: string; team: string; available: string; availableHint: string; away: string; awayHint: string;
  search: string; newest: string; waitingLongest: string; replyDueFirst: string;
  all: string; unread: string; dueSoon: string; selected: string;
  assign: string; you: string; unassign: string; snooze: string; resolve: string; reopen: string;
  reply: string; internalNote: string; savedReply: string; send: string; addNote: string;
  replyIn: string; overdue: string; snoozedUntil: string; resolvedLabel: string;
  company: string; plan: string; localTime: string; customerSince: string; billing: string;
  mrr: string; lastInvoice: string; nextInvoice: string; priority: string; tags: string;
  addTag: string; linkedIssue: string; unlink: string; createIssue: string; trackHint: string;
  otherConversations: string; firstConversation: string; open: string; undo: string;
  shortcuts: string; back: string; customerPanel: string; refund: string; duplicateCharge: string;
  priorities: Record<string, string>; channels: Record<string, string>;
}

export const DEFAULT_LABELS: InboxTriageLabels = {
  inbox: "Inbox", assignedToMe: "Assigned to me", unassigned: "Unassigned", snoozed: "Snoozed",
  resolved: "Resolved", labels: "Labels", team: "Team", available: "Available",
  availableHint: "New conversations reach you", away: "Away", awayHint: "New conversations skip you",
  search: "Search", newest: "Newest", waitingLongest: "Waiting longest", replyDueFirst: "Reply due first",
  all: "All", unread: "Unread", dueSoon: "Due soon", selected: "selected",
  assign: "Assign", you: "You", unassign: "Unassign", snooze: "Snooze", resolve: "Resolve",
  reopen: "Reopen", reply: "Reply", internalNote: "Internal note", savedReply: "Saved reply",
  send: "Send", addNote: "Add note", replyIn: "Reply in", overdue: "Overdue",
  snoozedUntil: "Snoozed until", resolvedLabel: "Resolved",
  company: "Company", plan: "Plan", localTime: "Local time", customerSince: "Customer since",
  billing: "Billing", mrr: "MRR", lastInvoice: "Last invoice", nextInvoice: "Next invoice",
  priority: "Priority", tags: "Tags", addTag: "Add tag", linkedIssue: "Linked issue",
  unlink: "Unlink", createIssue: "Create issue", trackHint: "Track this with engineering.",
  otherConversations: "Other conversations", firstConversation: "First conversation with",
  open: "Open", undo: "Undo", shortcuts: "Keyboard shortcuts", back: "Back",
  customerPanel: "Customer panel", refund: "Refund", duplicateCharge: "Duplicate charge of",
  priorities: { urgent: "Urgent", high: "High", normal: "Normal", low: "Low" },
  channels: { email: "Email", chat: "Live chat", x: "X", github: "GitHub" },
};
