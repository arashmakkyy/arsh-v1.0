export type Role = {
  id: string;
  name: string;
  people: number;
  members: string;
  locked?: boolean;
  isNew?: boolean;
};

export type PermissionGroup = {
  id: string;
  name: string;
  icon: "folder" | "users" | "card" | "shield";
  permissions: Array<{ id: string; label: string; verb: string }>;
};

/** Sample workspace roles. Replace with data from your authorization API. */
export const ROLES: Role[] = [
  { id: "owner", name: "Owner", people: 1, members: "Emma Collins", locked: true },
  { id: "admin", name: "Admin", people: 3, members: "Jasmine Brooks, Ava Mitchell and 1 other" },
  { id: "editor", name: "Editor", people: 8, members: "Marcus Johnson and 7 others" },
  { id: "viewer", name: "Viewer", people: 14, members: "14 people" },
  { id: "billing", name: "Billing", people: 2, members: "2 people" },
];

export const GROUPS: PermissionGroup[] = [
  {
    id: "projects",
    name: "Projects",
    icon: "folder",
    permissions: [
      { id: "view-projects", label: "View projects", verb: "view projects" },
      { id: "create-projects", label: "Create projects", verb: "create projects" },
      { id: "edit-projects", label: "Edit project settings", verb: "edit project settings" },
      { id: "delete-projects", label: "Delete projects", verb: "delete projects" },
    ],
  },
  {
    id: "members",
    name: "Members",
    icon: "users",
    permissions: [
      { id: "invite-members", label: "Invite members", verb: "invite members" },
      { id: "change-roles", label: "Change member roles", verb: "change member roles" },
      { id: "remove-members", label: "Remove members", verb: "remove members" },
    ],
  },
  {
    id: "billing",
    name: "Billing",
    icon: "card",
    permissions: [
      { id: "view-invoices", label: "View invoices", verb: "view invoices" },
      { id: "manage-payment", label: "Manage payment methods", verb: "manage payment methods" },
      { id: "change-plan", label: "Change plan", verb: "change plan" },
    ],
  },
  {
    id: "security",
    name: "Security",
    icon: "shield",
    permissions: [
      { id: "sso", label: "Configure single sign-on", verb: "configure single sign-on" },
      { id: "audit-log", label: "View audit log", verb: "view audit log" },
      { id: "api-keys", label: "Manage API keys", verb: "manage API keys" },
    ],
  },
];

/** Initial grants: role id -> granted permission ids (owner is always all). */
export const GRANTED: Record<string, string[]> = {
  admin: [
    "view-projects", "create-projects", "edit-projects", "delete-projects",
    "invite-members", "change-roles", "remove-members",
    "view-invoices", "audit-log", "api-keys",
  ],
  editor: ["view-projects", "create-projects", "edit-projects", "invite-members"],
  viewer: ["view-projects"],
  billing: ["view-invoices", "manage-payment", "change-plan"],
};

/** Header member orbs: pale iridescent glass anatomy pinned per person
 *  (identical light/dark): pastel core, vertical pool band, secondary
 *  wash, bottom crescent, thin defined rim, soft specular highlight.
 *  Colors measured from reference pixels (disc means + pool samples). */
export const MEMBERS = [
  {
    name: "Emma Collins",
    base: "oklch(80% 0.085 262)",
    edge: "oklch(62% 0.1 275)",
    pool: "oklch(65% 0.154 261)",
    poolAt: "36% 48%",
    poolW: "42%",
    wash: "oklch(84% 0.032 75)",
    washAt: "88% 20%",
    bottom: "oklch(89% 0.055 63)",
    rim: "oklch(59% 0.101 273)",
  },
  {
    name: "Jasmine Brooks",
    base: "oklch(82% 0.05 215)",
    edge: "oklch(69% 0.085 252)",
    pool: "oklch(71% 0.133 341)",
    poolAt: "80% 46%",
    poolW: "50%",
    wash: "oklch(77% 0.103 344)",
    washAt: "24% 80%",
    bottom: "oklch(86% 0.109 206)",
    rim: "oklch(62% 0.109 271)",
  },
  {
    name: "Ava Mitchell",
    base: "oklch(85% 0.047 196)",
    edge: "oklch(70% 0.085 240)",
    pool: "oklch(58% 0.142 260)",
    poolAt: "84% 48%",
    poolW: "50%",
    wash: "oklch(71% 0.091 238)",
    washAt: "14% 62%",
    bottom: "oklch(86% 0.088 207)",
    rim: "oklch(60% 0.111 258)",
  },
  {
    name: "Marcus Johnson",
    base: "oklch(86% 0.1 138)",
    edge: "oklch(75% 0.11 152)",
    pool: "oklch(87% 0.103 180)",
    poolAt: "82% 28%",
    poolW: "50%",
    wash: "oklch(82% 0.124 144)",
    washAt: "34% 66%",
    bottom: "oklch(81% 0.11 184)",
    rim: "oklch(62% 0.1 168)",
  },
];

export const ALL_PERMISSION_IDS = GROUPS.flatMap((g) => g.permissions.map((p) => p.id));
