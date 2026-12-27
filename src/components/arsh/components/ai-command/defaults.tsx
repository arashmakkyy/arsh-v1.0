import { LayoutGrid, Plus, Receipt, SunMoon, UserPlus, Users } from "lucide-react";
import { GithubMark, LinearMark, NotionMark, SlackMark } from "./marks";
import type { AiCommandItem, AiCommandLabels, AiCommandModel } from "./types";

export const DEFAULT_MODEL: AiCommandModel = { name: "Claude Sonnet 5.5" };

export const DEFAULT_QUESTIONS: string[] = [
  "Why did EU invoices fail last night?",
  "Which invoices are overdue?",
  "Who owns the webhooks service?",
];

const iconProps = { className: "size-4", strokeWidth: 1.75, "aria-hidden": true };
const markProps = { className: "size-4" };

export function buildDefaultItems(labels: AiCommandLabels): AiCommandItem[] {
  return [
    {
      id: "dashboard",
      label: "Dashboard",
      group: labels.pages,
      icon: <LayoutGrid {...iconProps} />,
      shortcut: "g+d",
      keywords: ["home", "overview", "analytics"],
    },
    {
      id: "invoices",
      label: "Invoices",
      group: labels.pages,
      icon: <Receipt {...iconProps} />,
      shortcut: "g+i",
      keywords: ["billing", "payments", "receipts"],
    },
    {
      id: "customers",
      label: "Customers",
      group: labels.pages,
      icon: <Users {...iconProps} />,
      shortcut: "g+c",
      keywords: ["accounts", "contacts", "companies"],
    },
    {
      id: "create-invoice",
      label: "Create invoice",
      group: labels.actions,
      icon: <Plus {...iconProps} />,
      shortcut: "c",
      keywords: ["bill", "charge", "payment", "new"],
    },
    {
      id: "invite-teammate",
      label: "Invite teammate",
      group: labels.actions,
      icon: <UserPlus {...iconProps} />,
      shortcut: "ctrl+shift+i",
      keywords: ["team", "member", "workspace"],
    },
    {
      id: "switch-theme",
      label: "Switch theme",
      group: labels.actions,
      icon: <SunMoon {...iconProps} />,
      shortcut: "ctrl+shift+l",
      keywords: ["dark", "light", "appearance", "mode"],
    },
    {
      id: "export-invoices",
      label: "Export invoices as CSV",
      group: labels.actions,
      icon: <Receipt {...iconProps} />,
      keywords: ["download", "csv", "export", "invoices"],
      searchOnly: true,
    },
    {
      id: "linear",
      label: "Search Linear issues",
      group: labels.connectedApps,
      meta: "Billing team",
      icon: <LinearMark {...markProps} />,
      keywords: ["linear", "issues", "billing", "team"],
    },
    {
      id: "notion",
      label: "Open Notion",
      group: labels.connectedApps,
      meta: "Acme wiki",
      icon: <NotionMark {...markProps} />,
      keywords: ["notion", "wiki", "docs", "acme"],
    },
    {
      id: "github",
      label: "acme/billing-api",
      group: labels.connectedApps,
      meta: "GitHub",
      icon: <GithubMark {...markProps} />,
      keywords: ["github", "repo", "code", "billing"],
    },
    {
      id: "slack",
      label: "#eng-billing",
      group: labels.connectedApps,
      meta: "Slack",
      icon: <SlackMark {...markProps} />,
      keywords: ["slack", "channel", "chat", "billing"],
    },
  ];
}
