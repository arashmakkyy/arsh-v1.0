import type { RoutedTicket, TicketLane, TicketMessage } from "./types";

export const ticketRouterLanes: TicketLane[] = [
  { id: "billing", label: "Billing", assignees: ["Andre Williams", "Sofia Ramirez"], count: 14 },
  { id: "engineering", label: "Engineering", assignees: ["Daniel Kim", "Olivia Bennett"], count: 9 },
  { id: "success", label: "Success", assignees: ["Hannah Walsh", "Jordan Reyes"], count: 6 },
  { id: "review", label: "Needs review", assignees: [], count: 1, review: true },
];

export const ticketRouterSamples: TicketMessage[] = [
  {
    id: "duplicate-charge", channel: "email", customer: "Priya Raman", company: "Northwind Logistics",
    subject: "Duplicate charge", preview: "Our October invoice was charged twice. Can you reverse one payment?",
    receivedAt: "9:41", sample: { intent: "Billing", sentiment: "Frustrated", confidence: 0.97 },
  },
  {
    id: "csv-export", channel: "intercom", customer: "Lukas Meyer", company: "Fernhill",
    subject: "CSV export", preview: "Exports over 10,000 rows time out. Smaller files work fine.",
    receivedAt: "9:42", sample: { intent: "Bug", sentiment: "Frustrated", confidence: 0.94 },
  },
  {
    id: "okta-sync", channel: "slack", customer: "Aiko Tanaka", company: "Brightline",
    subject: "Okta sync", preview: "Can we sync Okta groups before adding 140 seats?",
    receivedAt: "9:42", sample: { intent: "Feature request", sentiment: "Positive", confidence: 0.91 },
  },
  {
    id: "seat-refund", channel: "email", customer: "Marco Bellini", company: "Atelier Nove",
    subject: "Seat refund", preview: "We removed 13 seats on Oct 3. Can you refund the difference?",
    receivedAt: "9:43", sample: { intent: "Refund", sentiment: "Neutral", confidence: 0.89 },
  },
  {
    id: "reminders", channel: "intercom", customer: "Grace Okafor", company: "Lumen Health",
    subject: "Reminders", preview: "Some patients got late reminders yesterday. Can you check?",
    receivedAt: "9:44", sample: { intent: "Bug", sentiment: "Neutral", confidence: 0.54 },
  },
  {
    id: "webhooks", channel: "slack", customer: "Tom Becker", company: "Parcelwise",
    subject: "Webhooks", preview: "Each order update now sends two identical webhooks.",
    receivedAt: "9:44", sample: { intent: "Bug", sentiment: "Frustrated", confidence: 0.95, failFirst: true },
  },
  {
    id: "weekly-pdf", channel: "zendesk", customer: "Elena Petrova", company: "Quill & Co",
    subject: "Weekly PDF", preview: "Could we send a PDF of the new dashboard every Monday?",
    receivedAt: "9:45", sample: { intent: "Feature request", sentiment: "Positive", confidence: 0.88 },
  },
  {
    id: "vat-number", channel: "intercom", customer: "Sam Whitfield", company: "Harbor Labs",
    subject: "VAT number", preview: "Please reissue our October invoice with VAT ID GB 293 4471 09.",
    receivedAt: "9:46", sample: { intent: "Billing", sentiment: "Neutral", confidence: 0.93 },
  },
  {
    id: "plan-change", channel: "email", customer: "Nina Alvarez", company: "Orbital",
    subject: "Plan change", preview: "We picked annual billing by mistake. Can we switch to monthly?",
    receivedAt: "9:46", sample: { intent: "Refund", sentiment: "Neutral", confidence: 0.62 },
  },
];

function seed(
  id: string, channel: TicketMessage["channel"], subject: string,
  lane: string, assignee: string | undefined, confidence: number, suggestedLane?: string, customer = "",
): RoutedTicket {
  return {
    ticket: { id, channel, customer, company: "", subject, preview: "" },
    classification: { intent: "", sentiment: "", confidence },
    lane, assignee, suggestedLane,
  };
}

export const ticketRouterInitialRouted: RoutedTicket[] = [
  seed("receipt", "email", "Receipt", "billing", "Andre Williams", 0.92),
  seed("new-card", "intercom", "New card", "billing", "Sofia Ramirez", 0.96),
  seed("api-limit", "zendesk", "API limit", "engineering", "Daniel Kim", 0.93),
  seed("safari-sso", "slack", "Safari SSO", "engineering", "Olivia Bennett", 0.95),
  seed("dark-mode", "intercom", "Dark mode", "success", "Jordan Reyes", 0.9),
  seed("plan-help", "email", "Plan help", "review", undefined, 0.48, "success", "Ines Duarte"),
];

export function defaultRoute(intent: string): string {
  const key = intent.toLowerCase();
  if (key.includes("billing") || key.includes("refund")) return "billing";
  if (key.includes("bug")) return "engineering";
  return "success";
}
