import type { SettingIconName } from "./icons";

export type SettingKind = "switch" | "segmented" | "select" | "text";
export type SettingValue = string | boolean;

export interface SettingsSection {
  id: string;
  label: string;
  description?: string;
  icon: SettingIconName;
}

export interface SettingDefinition {
  id: string;
  section: string;
  label: string;
  description: string;
  kind: SettingKind;
  icon: SettingIconName;
  options?: string[];
  keywords?: string;
  placeholder?: string;
  prefix?: string;
  validate?: (value: SettingValue) => string | undefined;
}

export const settingsSections: SettingsSection[] = [
  { id: "general", label: "General", icon: "general" },
  { id: "appearance", label: "Appearance", icon: "palette" },
  { id: "notifications", label: "Notifications", icon: "bell" },
  { id: "security", label: "Security", icon: "shield" },
  { id: "members", label: "Members", icon: "users" },
  { id: "billing", label: "Billing", icon: "wallet" },
];

const required = (message: string) => (value: SettingValue) =>
  typeof value === "string" && value.trim() ? undefined : message;
const email = (value: SettingValue) =>
  typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
    ? undefined
    : "Enter a valid email address.";

export const settingDefinitions: SettingDefinition[] = [
  { id: "workspace-name", section: "general", label: "Workspace name", description: "Shown in the sidebar, invites, and emails.", kind: "text", icon: "building", keywords: "name title", validate: required("Workspace name is required.") },
  { id: "workspace-url", section: "general", label: "Workspace URL", description: "Changing it breaks old links for 30 days.", kind: "text", icon: "link", prefix: "arsh.so/", keywords: "slug link address", validate: required("Workspace URL is required.") },
  { id: "language", section: "general", label: "Language", description: "Used for dates, numbers, and interface text.", kind: "select", icon: "globe", options: ["English (US)", "English (UK)", "Deutsch", "Français", "Português", "日本語"], keywords: "locale translation" },
  { id: "time-zone", section: "general", label: "Time zone", description: "Due dates and digests follow this zone.", kind: "select", icon: "clock", options: ["Lisbon (GMT+1)", "London (GMT+1)", "Berlin (GMT+2)", "New York (GMT-4)", "San Francisco (GMT-7)", "Tokyo (GMT+9)"], keywords: "timezone clock region" },
  { id: "week-starts-on", section: "general", label: "Week starts on", description: "Affects calendars and weekly reports.", kind: "segmented", icon: "calendar", options: ["Monday", "Sunday"], keywords: "calendar week" },
  { id: "theme", section: "appearance", label: "Theme", description: "Match the system or pick one.", kind: "segmented", icon: "palette", options: ["Light", "Dark", "System"], keywords: "dark mode light appearance color" },
  { id: "density", section: "appearance", label: "Density", description: "Compact fits more rows in lists and tables.", kind: "segmented", icon: "palette", options: ["Comfortable", "Compact"], keywords: "compact spacing rows" },
  { id: "text-size", section: "appearance", label: "Text size", description: "Scales text across the app.", kind: "select", icon: "palette", options: ["Small", "Default", "Large"], keywords: "font size scale" },
  { id: "sidebar-counts", section: "appearance", label: "Sidebar counts", description: "Show unread counts beside each view.", kind: "switch", icon: "palette", keywords: "badges unread sidebar" },
  { id: "interface-motion", section: "appearance", label: "Interface motion", description: "Turn off to swap movement for fades.", kind: "switch", icon: "palette", keywords: "animation motion reduced" },
  { id: "mentions", section: "notifications", label: "Mentions", description: "When someone @mentions you or your team.", kind: "switch", icon: "bell", keywords: "mention notify" },
  { id: "assigned-to-me", section: "notifications", label: "Assigned to me", description: "New issues and reviews that land on you.", kind: "switch", icon: "bell", keywords: "assigned issues reviews" },
  { id: "failed-deploys", section: "notifications", label: "Failed deploys", description: "Builds that fail on a branch you own.", kind: "switch", icon: "bell", keywords: "deploy build failure" },
  { id: "weekly-digest", section: "notifications", label: "Weekly digest", description: "A Monday summary of what shipped.", kind: "switch", icon: "bell", keywords: "digest summary weekly" },
  { id: "email-delivery", section: "notifications", label: "Email delivery", description: "Batch emails to cut down on noise.", kind: "select", icon: "mail", options: ["Right away", "Hourly digest", "Daily digest", "Never"], keywords: "email batch digest" },
  { id: "two-step", section: "security", label: "Require two-step sign in", description: "Everyone adds an authenticator app or key.", kind: "switch", icon: "shield", keywords: "2fa two factor authenticator mfa" },
  { id: "saml-sso", section: "security", label: "Enforce SAML single sign-on", description: "Members sign in through Okta only.", kind: "switch", icon: "shield", keywords: "sso saml okta sign on" },
  { id: "session-length", section: "security", label: "Session length", description: "Idle people are signed out after this.", kind: "select", icon: "clock", options: ["1 hour", "8 hours", "24 hours", "7 days", "30 days"], keywords: "session idle sign out timeout" },
  { id: "ip-allowlist", section: "security", label: "IP allowlist", description: "Only office and VPN addresses can sign in.", kind: "switch", icon: "shield", keywords: "ip vpn allowlist network" },
  { id: "audit-retention", section: "security", label: "Audit log retention", description: "How long sign ins and changes are kept.", kind: "select", icon: "shield", options: ["90 days", "1 year", "2 years"], keywords: "audit log retention history" },
  { id: "default-role", section: "members", label: "Default role", description: "Given to everyone who joins by invite link.", kind: "select", icon: "user", options: ["Viewer", "Member", "Admin"], keywords: "role permission invite" },
  { id: "who-can-invite", section: "members", label: "Who can invite", description: "Admins approve requests from everyone else.", kind: "segmented", icon: "users", options: ["Admins", "Everyone"], keywords: "invite members join" },
  { id: "guest-access", section: "members", label: "Guest access", description: "Guests see only projects shared with them.", kind: "switch", icon: "users", keywords: "guest external access" },
  { id: "allowed-domains", section: "members", label: "Allowed email domains", description: "People with these addresses join without an invite.", kind: "text", icon: "users", keywords: "domain email join", validate: required("Add at least one domain.") },
  { id: "billing-email", section: "billing", label: "Billing email", description: "Receipts and payment alerts go here.", kind: "text", icon: "mail", keywords: "invoice receipts email", validate: email },
  { id: "invoice-currency", section: "billing", label: "Invoice currency", description: "Applies from the next billing period.", kind: "select", icon: "wallet", options: ["Euro (EUR)", "US dollar (USD)", "Pound sterling (GBP)", "Swiss franc (CHF)"], keywords: "currency invoice money" },
  { id: "spend-alerts", section: "billing", label: "Spend alerts", description: "Email admins at 80% of the monthly budget.", kind: "switch", icon: "wallet", keywords: "budget spend alert cost" },
  { id: "vat-number", section: "billing", label: "VAT number", description: "Printed on every invoice.", kind: "text", icon: "wallet", keywords: "vat tax invoice", validate: required("VAT number is required.") },
];

export const savedSettings: Record<string, SettingValue> = {
  "workspace-name": "Northwind Studio",
  "workspace-url": "northwind",
  language: "English (UK)",
  "time-zone": "Lisbon (GMT+1)",
  "week-starts-on": "Monday",
  theme: "System",
  density: "Comfortable",
  "text-size": "Default",
  "sidebar-counts": true,
  "interface-motion": true,
  mentions: true,
  "assigned-to-me": true,
  "failed-deploys": true,
  "weekly-digest": false,
  "email-delivery": "Hourly digest",
  "two-step": true,
  "saml-sso": false,
  "session-length": "24 hours",
  "ip-allowlist": false,
  "audit-retention": "1 year",
  "default-role": "Member",
  "who-can-invite": "Admins",
  "guest-access": true,
  "allowed-domains": "northwind.studio",
  "billing-email": "finance@northwind.studio",
  "invoice-currency": "Euro (EUR)",
  "spend-alerts": true,
  "vat-number": "PT 516 283 947",
};

export const suggestedSettingIds = ["two-step", "theme", "billing-email", "session-length", "email-delivery"];
