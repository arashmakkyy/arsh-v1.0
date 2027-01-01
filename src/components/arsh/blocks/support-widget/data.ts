export type SupportIcon = "mail" | "calendar" | "shield" | "users" | "card";

export interface SupportArticle {
  id: string;
  icon: SupportIcon;
  category: string;
  title: string;
  summary: string;
  author: string;
  readMinutes: number;
  intro: string;
  steps: string[];
  note: string;
}

export interface SupportPerson {
  name: string;
  /** Gradient stops for the glossy avatar orb, pinned identical in light/dark. */
  orb: string;
}

export const TEAM: SupportPerson[] = [
  {
    name: "Ava Mitchell",
    orb: [
      "radial-gradient(circle closest-side at 28% 20%, oklch(0.97 0.02 195) 0%, transparent 52%)",
      "radial-gradient(circle closest-side at 42% 118%, oklch(0.8 0.13 195) 0%, transparent 62%)",
      "radial-gradient(circle closest-side at 104% 52%, oklch(0.46 0.17 262) 0%, transparent 72%)",
      "radial-gradient(circle closest-side at 38% 42%, oklch(0.9 0.05 210) 0%, oklch(0.76 0.09 235) 68%, oklch(0.55 0.14 258) 100%)"
    ].join(", "),
  },
  {
    name: "Marcus Johnson",
    orb: [
      "radial-gradient(circle closest-side at 28% 20%, oklch(0.97 0.03 140) 0%, transparent 52%)",
      "radial-gradient(circle closest-side at 46% 118%, oklch(0.78 0.13 180) 0%, transparent 62%)",
      "radial-gradient(circle closest-side at 104% 56%, oklch(0.6 0.14 168) 0%, transparent 70%)",
      "radial-gradient(circle closest-side at 38% 42%, oklch(0.93 0.06 135) 0%, oklch(0.85 0.1 150) 68%, oklch(0.66 0.13 165) 100%)"
    ].join(", "),
  },
  {
    name: "Sofia Ramirez",
    orb: [
      "radial-gradient(circle closest-side at 28% 20%, oklch(0.96 0.03 215) 0%, transparent 52%)",
      "radial-gradient(circle closest-side at 40% 118%, oklch(0.79 0.12 200) 0%, transparent 62%)",
      "radial-gradient(circle closest-side at 104% 50%, oklch(0.4 0.18 275) 0%, transparent 74%)",
      "radial-gradient(circle closest-side at 36% 42%, oklch(0.88 0.06 240) 0%, oklch(0.7 0.12 260) 68%, oklch(0.48 0.16 272) 100%)"
    ].join(", "),
  },
];

export const ARTICLES: SupportArticle[] = [
  {
    id: "export-missing",
    icon: "mail",
    category: "Troubleshooting",
    title: "Why didn’t my scheduled export arrive?",
    summary: "Check the run history, the recipient list, and your email provider’s spam filter.",
    author: "Sofia Ramirez",
    readMinutes: 2,
    intro:
      "Most missing exports come from a paused schedule, a changed data source, or a filter at the recipient’s email provider.",
    steps: [
      "Open Exports, then History, and find the run.",
      "If it says Paused, fix the error it shows and choose Resume.",
      "If it says Delivered, ask the recipient to check spam and allow exports@harbor.example.",
      "Choose Run now to send a fresh copy while you wait.",
    ],
    note: "History keeps 90 days of runs, with the file size and who received each copy.",
  },
  {
    id: "export-schedule",
    icon: "calendar",
    category: "Exports",
    title: "Schedule a recurring export",
    summary: "Send any report as a CSV or PDF every day, week, or month.",
    author: "Emma Collins",
    readMinutes: 3,
    intro:
      "Scheduled exports run in your workspace time zone and send a fresh copy of the report to everyone on the list.",
    steps: [
      "Open the report and choose Export, then Schedule.",
      "Pick CSV or PDF and how often it should run.",
      "Add recipients. People outside your workspace get a secure download link.",
      "Choose Save schedule. The first export runs at the next 6:00.",
    ],
    note: "An export that fails twice in a row pauses on its own, so nobody receives an empty file.",
  },
  {
    id: "sso-okta",
    icon: "shield",
    category: "Security",
    title: "Set up single sign-on with Okta",
    summary: "Connect Okta over SAML 2.0 and require it for your whole workspace.",
    author: "Jasmine Brooks",
    readMinutes: 5,
    intro: "You need Owner access in Harbor and admin access in Okta. Setup takes about ten minutes.",
    steps: [
      "In Okta, add a SAML 2.0 app and paste Harbor’s ACS URL and entity ID.",
      "Download the Okta metadata XML file.",
      "In Harbor, open Settings, then Security, and upload the file under Single sign-on.",
      "Sign in once with your own account, then turn on Require SSO.",
    ],
    note: "Keep one owner on password sign-in until everyone has signed in with SSO at least once.",
  },
  {
    id: "invite-roles",
    icon: "users",
    category: "Workspace",
    title: "Invite teammates and choose roles",
    summary: "Owners, editors, and viewers, and what each of them can change.",
    author: "Sofia Ramirez",
    readMinutes: 2,
    intro: "Everyone you invite takes a seat, except viewers on the Growth and Scale plans.",
    steps: [
      "Open Settings, then Members, and choose Invite.",
      "Enter one or more email addresses.",
      "Pick a role: Owner, Editor, or Viewer.",
      "Choose Send invites. Invitations expire after 7 days.",
    ],
    note: "Only owners can change billing, security settings, or another owner’s role.",
  },
  {
    id: "billing-plan",
    icon: "card",
    category: "Billing",
    title: "Change your plan or billing cycle",
    summary: "Upgrades are prorated right away. Downgrades take effect at renewal.",
    author: "Emma Collins",
    readMinutes: 2,
    intro: "Any owner can change the plan. The new limits apply the moment an upgrade goes through.",
    steps: [
      "Open Settings, then Billing, and choose Change plan.",
      "Pick a plan and monthly or yearly billing.",
      "Review the prorated amount, then confirm.",
    ],
    note: "Yearly billing costs 20% less and keeps your price for twelve months.",
  },
];

export const APP_ROWS = [
  { title: "Weekly revenue summary", meta: "PDF · Mondays at 6:00", badge: "Delivered Sep 21", tone: "green" },
  { title: "Churned accounts", meta: "CSV · Daily at 6:00", badge: "Paused Sep 21", tone: "amber" },
  { title: "Wholesale orders", meta: "CSV · Fridays at 6:00", badge: "Delivered Sep 18", tone: "green" },
  { title: "Board metrics pack", meta: "PDF · 1st of the month", badge: "Delivered Sep 1", tone: "green" },
] as const;

export const SUGGESTIONS = ["My export didn’t arrive", "Can I add two seats?"];

export function replyTo(message: string): string {
  const text = message.toLowerCase();
  if (text.includes("export") || text.includes("didn’t arrive") || text.includes("didn't arrive")) {
    return "Found it. The Churned accounts export paused on Sep 21 because the Postgres password changed. Update it under Data sources and I’ll rerun the export for you.";
  }
  if (text.includes("seat")) {
    return "You’re using 12 of 15 seats on Growth, so two more fit without changing plans. Invite them from Settings, then Members.";
  }
  return "Thanks, Jordan. I’m looking at your workspace now and will reply here within a few minutes.";
}

export interface SupportWidgetLabels {
  helpTitle: string;
  searchLabel: string;
  searchPlaceholder: string;
  popularArticles: string;
  talkToUs: string;
  talkMeta: string;
  closeHelp: string;
  backToArticles: string;
  backToHelp: string;
  clearSearch: string;
  openHelp: string;
  messagePlaceholder: string;
  sendMessage: string;
  repliesIn: string;
  today: string;
  suggestedReplies: string;
  wasHelpful: string;
  yes: string;
  no: string;
  helpfulYes: string;
  helpfulNo: string;
  noMatching: string;
  noArticles: string;
  askAva: string;
}

export const DEFAULT_LABELS: SupportWidgetLabels = {
  helpTitle: "How can we help?",
  searchLabel: "Search help articles",
  searchPlaceholder: "Search for answers",
  popularArticles: "Popular articles",
  talkToUs: "Talk to us",
  talkMeta: "About 4 min",
  closeHelp: "Close help",
  backToArticles: "Back to articles",
  backToHelp: "Back to help",
  clearSearch: "Clear search",
  openHelp: "Open help",
  messagePlaceholder: "Message Ava",
  sendMessage: "Send message",
  repliesIn: "Replies in 4 min",
  today: "Today",
  suggestedReplies: "Suggested replies",
  wasHelpful: "Was this helpful?",
  yes: "Yes",
  no: "No",
  helpfulYes: "Thanks, glad it helped.",
  helpfulNo: "Sorry it missed. Ava can take it from here.",
  noMatching: "No matching articles",
  noArticles: "No articles found. Ask Ava instead.",
  askAva: "Ask Ava",
};

export interface SupportWidgetProps {
  onSend?: (message: string) => void;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<SupportWidgetLabels>;
  className?: string;
}
