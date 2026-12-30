export interface HeroAuroraTeam {
  id: string;
  name: string;
  /** Identifier key such as WEB; new issue numbers continue after the highest in use. */
  key: string;
  /** Hue (0–360) for the team dot shown beside the team name. */
  hue: number;
}

export interface HeroAuroraIssue {
  id: string;
  title: string;
  /** Team id. */
  team: string;
  assignee: string;
  age: string;
  /** Two or three short reasons shown in the detail pane. */
  reasons: readonly string[];
}

export interface HeroAuroraReport {
  title: string;
  team: string;
  assignee: string;
  reasons: readonly string[];
}

export const heroAuroraTeams: readonly HeroAuroraTeam[] = [
  { id: "web", name: "Web", key: "WEB", hue: 245 },
  { id: "mobile", name: "Mobile", key: "MOB", hue: 200 },
  { id: "platform", name: "Platform", key: "PLT", hue: 290 },
];

export const heroAuroraIssues: readonly HeroAuroraIssue[] = [
  {
    id: "WEB-730",
    title: "Date picker behind toolbar",
    team: "web",
    assignee: "Marcus Johnson",
    age: "2h",
    reasons: [
      "Layering bug in ui/Popover.tsx, owned by Web",
      "Marcus changed the command bar z-index on Tuesday",
    ],
  },
  {
    id: "PLT-316",
    title: "Missing rate limit headers",
    team: "platform",
    assignee: "Olivia Bennett",
    age: "3h",
    reasons: [
      "Response built in gateway/limits.go, owned by Platform",
      "Two API customers reported it within an hour",
    ],
  },
  {
    id: "MOB-91",
    title: "Keyboard hides reply field",
    team: "mobile",
    assignee: "Jasmine Brooks",
    age: "5h",
    reasons: [
      "Screen recording shows ios/Composer.swift",
      "Linked to the iOS 19 layout project",
    ],
  },
  {
    id: "WEB-729",
    title: "Invite expires on first click",
    team: "web",
    assignee: "Emma Collins",
    age: "1d",
    reasons: [
      "Token check in web/invites/accept.ts, owned by Web",
      "Emma is on triage duty this week",
    ],
  },
  {
    id: "PLT-315",
    title: "Backup skips audit table",
    team: "platform",
    assignee: "Nathan Cole",
    age: "1d",
    reasons: [
      "Job defined in infra/backup.yaml, owned by Platform",
      "Marked urgent: audit data has a legal hold",
    ],
  },
  {
    id: "MOB-90",
    title: "Widget shows stale cycle",
    team: "mobile",
    assignee: "Daniel Kim",
    age: "2d",
    reasons: [
      "Timeline refresh in widgets/CycleWidget.swift",
      "Only reported on devices set to UTC+10",
    ],
  },
];

export const heroAuroraReports: readonly HeroAuroraReport[] = [
  {
    title: "Offline edits lost on resume",
    team: "mobile",
    assignee: "Daniel Kim",
    reasons: [
      "Stack trace points to ios/SyncEngine.swift, owned by Mobile",
      "Same crash as MOB-88, linked as a duplicate",
      "Daniel is on call for Mobile this week",
    ],
  },
  {
    title: "Promo code blocks checkout",
    team: "web",
    assignee: "Emma Collins",
    reasons: [
      "Error raised in checkout/PromoField.tsx, owned by Web",
      "Three similar reports merged into this one",
    ],
  },
  {
    title: "Duplicate webhook retries",
    team: "platform",
    assignee: "Olivia Bennett",
    reasons: [
      "Retries logged by delivery-worker, owned by Platform",
      "Started after deploy 2291 on Monday",
    ],
  },
  {
    title: "Missing Android alert title",
    team: "mobile",
    assignee: "Mateo Alvarez",
    reasons: [
      "Payload parsed in android/PushService.kt, owned by Mobile",
      "Only on Android 16, 41 reports since Friday",
    ],
  },
  {
    title: "CSV skips rows with emoji",
    team: "web",
    assignee: "Marcus Johnson",
    reasons: [
      "Encoding bug in web/export/csv.ts, owned by Web",
      "Marcus wrote the exporter, so he gets the first look",
    ],
  },
];
