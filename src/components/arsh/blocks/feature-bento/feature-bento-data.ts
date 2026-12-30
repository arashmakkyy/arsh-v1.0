export type BentoVisual = "sync" | "command" | "chart" | "flow" | "permissions" | "history";
export type BentoSize = "regular" | "wide" | "tall" | "half";

export interface BentoFeature {
  id: string;
  title: string;
  description: string;
  visual: BentoVisual;
  size?: BentoSize;
  href?: string;
}

export const bentoFeatures: BentoFeature[] = [
  { id: "sync", title: "Live editing", description: "See changes as teammates type.", visual: "sync", size: "wide" },
  { id: "command", title: "Quick commands", description: "Find a page, person or setting.", visual: "command", size: "tall" },
  { id: "insights", title: "Weekly insights", description: "See how usage changes.", visual: "chart" },
  { id: "rules", title: "Automations", description: "Route new signups to sales.", visual: "flow" },
  { id: "access", title: "Team access", description: "Manage roles in one place.", visual: "permissions", size: "half" },
  { id: "versions", title: "Version history", description: "Preview and restore earlier drafts.", visual: "history", size: "half" },
];

/** Sample strings drawn inside the illustrations. Edit freely. */
export const bentoSamples = {
  docTitle: "Q3 launch plan",
  docShip: "Ship by ",
  docDate: "Sept 30",
  docPricing: "Pricing",
  docDraft: "Draft post",
  docTyped: " today",
  docPeople: ["Emma", "Marcus"],
  query: "in",
  queryTyped: "t",
  commands: ["Invite people", "Invoices", "Integrations", "Insights", "Inbox"],
  commandMove: "Move",
  commandOpen: "Open",
  chartLabel: "Weekly active",
  chartValue: "12,480",
  chartDelta: "+24%",
  chartBars: [38, 46, 42, 55, 51, 63, 60, 78],
  flowSteps: ["New signup", "Enrich company", "Post to #sales"],
  roles: [
    { name: "Admins", detail: "Full access", on: true },
    { name: "Editors", detail: "Can edit", on: true },
    { name: "Guests", detail: "Can comment", on: false },
  ],
  saved: "Saved",
  historyCurrent: "Current version",
  historyViewing: "Viewing 10:14",
  historyNow: "Launch on September 30",
  historyThen: "Launch in early October",
  historyStart: "9:02",
  historyEnd: "Now",
};
