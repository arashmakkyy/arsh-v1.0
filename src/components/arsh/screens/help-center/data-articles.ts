import type { HelpArticle } from "./types";

type Row = [
  id: string, title: string, categoryId: string, summary: string,
  status: HelpArticle["status"], views: number, votes: number, helpful: number,
  author: string, updated: string, days: number, minutes: number,
  reviewed: string, reviewDue: boolean, landing: number,
];

const POPULAR: Record<string, number> = {
  "reset-password": 1, "invite-teammates": 2, "connect-slack": 3,
  "changes-not-syncing": 4, "download-invoices": 5, "create-workspace": 6,
};

const REVIEWED_THIS_QUARTER = new Set([
  "create-workspace", "invite-teammates", "keyboard-shortcuts", "update-payment",
  "download-invoices", "roles-permissions", "share-project-guests", "connect-slack",
  "link-github-prs", "saml-sso", "changes-not-syncing",
]);

function build(rows: Row[], bodies: Record<string, [string, string, string[]]>): HelpArticle[] {
  return rows.map(([id, title, categoryId, summary, status, views, votes, helpfulVotes, author, updated, days, minutes, reviewed, reviewDue, searchesLanding]) => {
    const body = bodies[id] ?? [
      summary,
      "Follow the steps below, then check the result with a teammate.",
      ["Open the relevant settings page.", "Apply the change and save.", "Confirm the result from a second account."],
    ];
    return {
      id, title, categoryId, summary, status, views, votes, helpfulVotes, author,
      updated, updatedDaysAgo: days, readingMinutes: minutes, reviewed, reviewDue,
      reviewedThisQuarter: REVIEWED_THIS_QUARTER.has(id),
      popular: POPULAR[id],
      landingQuery: id === "saml-sso" ? "sso" : undefined,
      searchesLanding, visibility: "internal" as const,
      sections: id === "saml-sso"
        ? [
            { heading: "Requirements", body: "Business and Enterprise owners can enable SAML. Verify your domain in Security first." },
            {
              heading: "Configure your identity provider",
              body: "Open Single sign-on in Security. You’ll need admin access to your provider.",
              steps: [
                "Copy the ACS URL and Entity ID into a new SAML app.",
                "Map the email attribute to the user's primary email.",
                "Download the metadata XML from your provider.",
              ],
            },
            { heading: "Connect Fernway", body: "Upload the XML, select Test connection and sign in once." },
            { heading: "Enforce sign-in", body: "After the test, choose optional or required sign-in. Owners keep a backup password." },
          ]
        : [
            { heading: "Overview", body: body[0] },
            { heading: "How it works", body: body[1], steps: body[2] },
            { heading: "Good to know", body: "Changes apply to the whole workspace and are recorded in the activity log, so an admin can always see who changed what and when." },
          ],
    };
  });
}

export const DEFAULT_ARTICLES: HelpArticle[] = build(
  [
    ["create-workspace", "Create your first workspace", "getting-started", "Name your workspace, pick a region and choose who can join by email domain.", "published", 980, 64, 52, "Hannah Moore", "Oct 28", 15, 4, "Oct 28", false, 24],
    ["invite-teammates", "Invite teammates to your workspace", "getting-started", "Send invites by email or link, and set a default role for everyone who joins.", "published", 2431, 386, 367, "Hannah Moore", "Nov 9", 3, 3, "Nov 9", false, 41],
    ["import-csv", "Import projects from a CSV file", "getting-started", "Bring projects, docs and members across with the guided importer.", "review", 640, 38, 31, "Hannah Moore", "Nov 11", 1, 5, "Sep 30", true, 18],
    ["keyboard-shortcuts", "Keyboard shortcuts", "getting-started", "Move around, search and edit without leaving the keyboard.", "published", 420, 29, 24, "Jordan Reyes", "Sep 30", 43, 3, "Sep 30", false, 4],
    ["update-payment", "Update your payment method", "account-billing", "Replace a card, switch to invoicing, or fix a failed payment.", "published", 860, 52, 44, "Sofia Ramirez", "Oct 21", 22, 4, "Oct 21", false, 29],
    ["download-invoices", "Download invoices and receipts", "account-billing", "Find PDF invoices, add a VAT number and email copies to finance.", "published", 1184, 94, 89, "Sofia Ramirez", "Nov 3", 9, 3, "Nov 3", false, 962],
    ["change-plan", "Change or cancel your plan", "account-billing", "Upgrade, downgrade or cancel, and what happens to your data afterwards.", "published", 720, 45, 36, "Sofia Ramirez", "Sep 12", 61, 4, "Sep 12", true, 540],
    ["add-vat", "Add a VAT or tax ID", "account-billing", "Add your VAT or tax ID so it appears on every invoice.", "draft", 120, 9, 7, "Sofia Ramirez", "Nov 12", 0, 3, "Sep 12", false, 4],
    ["roles-permissions", "Roles and permissions", "teams", "What admins, members and guests can see and change, in one table.", "published", 1023, 68, 57, "Hannah Moore", "Oct 14", 29, 5, "Oct 14", false, 31],
    ["share-project-guests", "Share a project with guests", "teams", "Invite external collaborators to single projects without giving away the workspace.", "published", 610, 36, 29, "Hannah Moore", "Oct 30", 13, 4, "Oct 30", false, 361],
    ["transfer-ownership", "Transfer workspace ownership", "teams", "Hand the owner role to another admin before you leave.", "review", 390, 24, 19, "Hannah Moore", "Nov 10", 2, 3, "Oct 14", true, 9],
    ["connect-slack", "Connect Slack", "integrations", "Send project updates to a channel and reply without leaving Slack.", "published", 1934, 61, 56, "Daniel Kim", "Nov 6", 6, 4, "Nov 6", false, 744],
    ["link-github-prs", "Link GitHub pull requests", "integrations", "Link pull requests to projects and see status without leaving Fernway.", "published", 711, 44, 35, "Daniel Kim", "Oct 25", 18, 7, "Oct 25", false, 298],
    ["attach-google-drive", "Attach files from Google Drive", "integrations", "Attach Drive files to projects and keep permissions in sync.", "published", 498, 29, 23, "Daniel Kim", "Sep 18", 55, 3, "Sep 18", false, 13],
    ["ms-teams-updates", "Get updates in Microsoft Teams", "integrations", "Send project updates to a Teams channel.", "draft", 164, 11, 8, "Daniel Kim", "Nov 11", 1, 4, "Sep 18", false, 5],
    ["saml-sso", "Set up single sign-on with SAML", "security-privacy", "Connect Okta, Microsoft Entra ID, or Google Workspace.", "published", 2980, 251, 230, "Sofia Ramirez", "Nov 4", 8, 6, "Nov 4", false, 618],
    ["two-factor", "Turn on two-factor authentication", "security-privacy", "Add an authenticator app or security key to your account.", "published", 845, 53, 45, "Jordan Reyes", "Oct 8", 35, 3, "Oct 8", false, 26],
    ["export-data", "Export your workspace data", "security-privacy", "Export projects, files and members, and how deletion is handled.", "published", 603, 37, 30, "Sofia Ramirez", "Sep 22", 51, 5, "Sep 22", true, 14],
    ["changes-not-syncing", "Changes are not syncing", "troubleshooting", "Why changes sometimes take a minute to appear, and how to force a refresh.", "published", 1421, 50, 41, "Jordan Reyes", "Nov 8", 4, 5, "Nov 8", false, 402],
    ["reset-password", "Reset your password", "troubleshooting", "Reset your password from the sign-in page or your account settings.", "published", 2104, 112, 98, "Jordan Reyes", "Aug 30", 74, 3, "Aug 30", false, 1284],
    ["notifications-not-arriving", "Notifications are not arriving", "troubleshooting", "Check delivery settings, spam filters and per-project mutes.", "review", 689, 42, 34, "Jordan Reyes", "Nov 12", 0, 4, "Aug 30", true, 21],
  ],
  {
    "download-invoices": ["Every charge produces a PDF invoice with your billing details, tax breakdown and payment reference.", "Invoices are kept for seven years and can be re-sent to your finance team automatically.", ["Open Settings, then Billing.", "Pick the invoice month.", "Download the PDF or add a billing email for future copies."]],
    "roles-permissions": ["Admins manage billing and security, members create and edit, and guests only see the projects they are invited to. Guests never see billing.", "Role changes take effect immediately and are logged.", ["Open Settings, then Members.", "Choose a role per person.", "Save and notify the member."]],
    "connect-slack": ["Connect a channel once and project updates, mentions and digests land where your team already talks.", "Each person controls their own notification level, so channels stay signal rather than noise.", ["Open Settings, then Integrations.", "Choose Slack and pick a channel.", "Select which events to post."]],
  },
);
