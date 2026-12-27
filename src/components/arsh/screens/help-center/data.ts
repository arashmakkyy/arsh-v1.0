import type { HelpCategory, HelpFeedbackItem, HelpMissedSearch, HelpSearchQuery } from "./types";

export const DEFAULT_CATEGORIES: HelpCategory[] = [
  { id: "getting-started", name: "Getting started", description: "Set up your workspace and invite your team.", icon: "start" },
  { id: "account-billing", name: "Account and billing", description: "Plans, invoices, payment methods, and receipts.", icon: "billing" },
  { id: "teams", name: "Workspaces and teams", shortName: "Teams", description: "Roles, permissions, and guest access.", icon: "team" },
  { id: "integrations", name: "Integrations", description: "Connect Slack, GitHub, Google Drive, and more.", icon: "integrations" },
  { id: "security-privacy", name: "Security and privacy", description: "Single sign-on, two-factor, and data exports.", icon: "security" },
  { id: "troubleshooting", name: "Troubleshooting", description: "Fix sync issues, sign-in problems, and errors.", icon: "troubleshooting" },
];

export const DEFAULT_SEARCHES: HelpSearchQuery[] = [
  { query: "reset password", count: 1284, clickRate: 0.86, articleId: "reset-password" },
  { query: "invoice", count: 962, clickRate: 0.81, articleId: "download-invoices" },
  { query: "slack", count: 744, clickRate: 0.78, articleId: "connect-slack" },
  { query: "sso", count: 618, clickRate: 0.74, articleId: "saml-sso" },
  { query: "cancel subscription", count: 540, clickRate: 0.52, articleId: "change-plan" },
  { query: "offline", count: 402, clickRate: 0.63, articleId: "changes-not-syncing" },
  { query: "guest", count: 361, clickRate: 0.7, articleId: "share-project-guests" },
  { query: "github", count: 298, clickRate: 0.83, articleId: "link-github-prs" },
];

export const DEFAULT_MISSED: HelpMissedSearch[] = [
  { query: "dark mode", count: 86, lastSeen: "last 2 hours ago" },
  { query: "zapier", count: 64, lastSeen: "last 5 hours ago" },
  { query: "audit log", count: 41, lastSeen: "last yesterday" },
  { query: "custom domain", count: 37, lastSeen: "last yesterday" },
  { query: "api rate limit", count: 22, lastSeen: "last Nov 10" },
];

export const DEFAULT_FEEDBACK: HelpFeedbackItem[] = [
  { id: "fb-1", articleId: "change-plan", helpful: false, name: "Ava Mitchell", company: "Lumen Labs", date: "Today, 9:41", comment: "I couldn't find where to pause instead of cancel. Is that possible on annual plans?" },
  { id: "fb-2", articleId: "changes-not-syncing", helpful: false, name: "Chloe Nguyen", company: "Parcel & Co", date: "Today, 8:12", comment: "Our office firewall blocks the sync connection. Which domains do we need to allow?" },
  { id: "fb-3", articleId: "connect-slack", helpful: true, name: "Tyler Hayes", company: "Brightside", date: "Yesterday, 16:20", comment: "Creating tasks from messages saved us a lot of copy and paste." },
  { id: "fb-4", articleId: "download-invoices", helpful: false, name: "Andre Williams", company: "Halden Freight", date: "Yesterday, 11:05", comment: "Invoices don't show our PO number. Finance needs it on every PDF." },
  { id: "fb-5", articleId: "saml-sso", helpful: false, name: "Ryan Sullivan", company: "Copperline", date: "Nov 10, 14:48", comment: "Steps for Entra ID would help, the screenshots only show Okta." },
  { id: "fb-6", articleId: "invite-teammates", helpful: true, name: "Emma Collins", company: "Ashgrove", date: "Nov 10, 10:02", comment: "Clear and short. Found the invite link setting right away." },
  { id: "fb-7", articleId: "two-factor", helpful: true, name: "Lena Fischer", company: "Moss", date: "Nov 9, 15:30", comment: "Set up in two minutes. Thanks.", resolved: true },
  { id: "fb-8", articleId: "export-data", helpful: true, name: "Omar Haddad", company: "Cedar", date: "Nov 8, 12:14", comment: "Export finished faster than the estimate said. Attachments were included too.", resolved: true },
];
