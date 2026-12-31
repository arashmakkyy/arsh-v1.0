export type SearchKind = "doc" | "person" | "file";

export interface SearchPersonRef {
  name: string;
  /** Hue (degrees) for the gradient avatar orb. */
  hue: number;
}

export interface SearchDoc {
  kind: "doc";
  id: string;
  team: string;
  title: string;
  path: string;
  snippet: string;
  body: string[];
  author: SearchPersonRef;
  updated: string;
  readMinutes: number;
}

export interface SearchPerson {
  kind: "person";
  id: string;
  team: string;
  person: SearchPersonRef;
  title: string;
  role: string;
  snippet: string;
  email: string;
  location: string;
  owns: string[];
}

export interface SearchFile {
  kind: "file";
  id: string;
  team: string;
  title: string;
  ext: string;
  size: string;
  snippet: string;
  owner: SearchPersonRef;
  updated: string;
  pages?: number;
}

export type SearchResult = SearchDoc | SearchPerson | SearchFile;

export interface SearchTeam {
  id: string;
  label: string;
}

export const DEFAULT_TEAMS: SearchTeam[] = [
  { id: "customer-success", label: "Customer success" },
  { id: "design", label: "Design" },
  { id: "engineering", label: "Engineering" },
  { id: "growth", label: "Growth" },
  { id: "operations", label: "Operations" },
  { id: "finance", label: "Finance" },
];

export const DEFAULT_RECENT = ["onboarding", "Lisbon offsite", "pricing page", "Marcus"];
export const DEFAULT_SUGGESTED = ["roadmap", "brand guidelines", "invoice template", "hiring plan"];

const p = (name: string, hue: number): SearchPersonRef => ({ name, hue });

/** ISO day for sample data, e.g. isoDay(2026, 9, 24). */
export function isoDay(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export const SAMPLE_RESULTS: SearchResult[] = [
  {
    kind: "doc", id: "onboarding-playbook", team: "customer-success",
    title: "Customer onboarding playbook", path: "Customer success / Playbooks",
    snippet: "Every new enterprise account gets a named lead for the first 30 days. The onboarding call covers workspace setup, SSO, and the first import.",
    body: [
      "Every new enterprise account gets a named lead for the first 30 days. The onboarding call covers workspace setup, SSO, and the first import.",
      "By day 14 the account should have three active teams. If it does not, the lead books a second onboarding session and loops in solutions engineering.",
      "Close the onboarding phase with a short review: what the team shipped, where they got stuck, and who owns the account from here.",
    ],
    author: p("Hannah Walsh", 168), updated: isoDay(2026, 9, 22), readMinutes: 6,
  },
  {
    kind: "file", id: "onboarding-flow", team: "design",
    title: "Onboarding flow v3.fig", ext: "Figma", size: "18.2 MB",
    snippet: "Frames: Welcome, Invite your team, Connect Slack, First project. The onboarding checklist moves into the sidebar.",
    owner: p("Emma Collins", 232), updated: isoDay(2026, 9, 18),
  },
  {
    kind: "doc", id: "onboarding-checklist", team: "engineering",
    title: "Onboarding checklist for new engineers", path: "Engineering / Handbook",
    snippet: "Your first week: get repo access, run the app locally, ship a small fix, and pair with your onboarding buddy on a production deploy.",
    body: [
      "Your first week: get repo access, run the app locally, ship a small fix, and pair with your onboarding buddy on a production deploy.",
      "By Friday you should have merged one change, joined the on-call shadow rotation, and booked intro calls with your team.",
    ],
    author: p("Nathan Cole", 288), updated: isoDay(2026, 9, 3), readMinutes: 4,
  },
  {
    kind: "file", id: "onboarding-metrics", team: "growth",
    title: "Q3 onboarding metrics.xlsx", ext: "Spreadsheet", size: "412 KB",
    snippet: "Activation rose from 41% to 48% after the new onboarding checklist. Time to first project fell to 2.3 days.",
    owner: p("Chloe Nguyen", 28), updated: isoDay(2026, 9, 17),
  },
  {
    kind: "file", id: "admin-walkthrough", team: "customer-success",
    title: "Admin onboarding walkthrough.mp4", ext: "Video", size: "248 MB",
    snippet: "A 12 minute recording of the admin console: roles, SSO, audit log, and billing. Used in every onboarding call.",
    owner: p("Jordan Reyes", 322), updated: isoDay(2026, 3, 11),
  },
  {
    kind: "doc", id: "onboarding-emails", team: "growth",
    title: "Onboarding email sequence", path: "Growth / Lifecycle",
    snippet: "Five emails over 14 days. Each one points to a single next step, and the sequence stops as soon as the workspace is active.",
    body: [
      "Five emails over 14 days. Each one points to a single next step, and the sequence stops as soon as the workspace is active.",
      "The onboarding sequence opens with the workspace invite, then nudges toward the first project, the first teammate, and the first integration.",
    ],
    author: p("Ava Mitchell", 210), updated: isoDay(2026, 7, 19), readMinutes: 3,
  },
  {
    kind: "person", id: "hannah-walsh", team: "customer-success",
    person: p("Hannah Walsh", 168), title: "Hannah Walsh",
    role: "Customer success lead, Dublin",
    snippet: "Leads onboarding for enterprise accounts in Europe. Ask about SSO rollouts, data imports, and renewal health.",
    email: "hannah@northwind.co", location: "Dublin",
    owns: ["Customer onboarding playbook", "Enterprise renewal reviews"],
  },
  {
    kind: "person", id: "chloe-nguyen", team: "growth",
    person: p("Chloe Nguyen", 28), title: "Chloe Nguyen",
    role: "Data analyst, Toronto",
    snippet: "Owns the activation dashboards and the weekly onboarding funnel report. Happy to pull numbers for any experiment.",
    email: "chloe@northwind.co", location: "Toronto",
    owns: ["Q3 onboarding metrics.xlsx", "Activation dashboards"],
  },
  {
    kind: "file", id: "welcome-kit", team: "operations",
    title: "Welcome kit for new hires.pdf", ext: "PDF", size: "3.1 MB", pages: 14,
    snippet: "Page 2: What to expect in your first week, from laptop setup to your onboarding lunch with the team.",
    owner: p("Sofia Ramirez", 350), updated: isoDay(2026, 6, 4),
  },
  {
    kind: "doc", id: "hiring-plan", team: "operations",
    title: "2027 hiring plan", path: "People / Planning",
    snippet: "Twelve roles next year, most in engineering and customer success. Each hiring manager owns a scorecard and an onboarding plan.",
    body: [
      "Twelve roles next year, most in engineering and customer success. Each hiring manager owns a scorecard and an onboarding plan.",
      "Hiring opens in January for platform and design, then in March for customer success and growth.",
    ],
    author: p("Diane Foster", 196), updated: isoDay(2026, 9, 10), readMinutes: 5,
  },
  {
    kind: "person", id: "mateo-alvarez", team: "engineering",
    person: p("Mateo Alvarez", 262), title: "Mateo Alvarez",
    role: "Mobile engineer, Madrid",
    snippet: "Working on offline mode for the mobile apps. Previously built the onboarding screens on iOS.",
    email: "mateo@northwind.co", location: "Madrid",
    owns: ["Offline sync", "iOS onboarding screens"],
  },
  {
    kind: "doc", id: "roadmap-2027", team: "operations",
    title: "2027 product roadmap", path: "Product / Strategy",
    snippet: "The roadmap bets on offline-first mobile, shared workspaces, and an audit trail for every plan.",
    body: ["The roadmap bets on offline-first mobile, shared workspaces, and an audit trail for every plan."],
    author: p("Diane Foster", 196), updated: isoDay(2026, 9, 15), readMinutes: 8,
  },
  {
    kind: "doc", id: "brand-guidelines", team: "design",
    title: "Brand guidelines", path: "Design / Brand",
    snippet: "Logo clear space, the neutral palette, and how the brand guidelines treat partner co-marketing.",
    body: ["Logo clear space, the neutral palette, and how the brand guidelines treat partner co-marketing."],
    author: p("Emma Collins", 232), updated: isoDay(2026, 8, 28), readMinutes: 7,
  },
  {
    kind: "file", id: "invoice-template", team: "finance",
    title: "Invoice template.xlsx", ext: "Spreadsheet", size: "96 KB",
    snippet: "The invoice template finance sends for annual plans, with tax fields for EU and US entities.",
    owner: p("Marcus Lee", 140), updated: isoDay(2026, 9, 8),
  },
  {
    kind: "doc", id: "lisbon-offsite", team: "operations",
    title: "Lisbon offsite plan", path: "People / Events",
    snippet: "Three days in Lisbon: venue shortlist, travel windows, and the offsite agenda for the whole company.",
    body: ["Three days in Lisbon: venue shortlist, travel windows, and the offsite agenda for the whole company."],
    author: p("Sofia Ramirez", 350), updated: isoDay(2026, 9, 12), readMinutes: 4,
  },
  {
    kind: "doc", id: "pricing-page", team: "growth",
    title: "Pricing page experiments", path: "Growth / Web",
    snippet: "What we learned moving the pricing page to seat-based plans, and the next three tests in the queue.",
    body: ["What we learned moving the pricing page to seat-based plans, and the next three tests in the queue."],
    author: p("Ava Mitchell", 210), updated: isoDay(2026, 9, 19), readMinutes: 5,
  },
  {
    kind: "person", id: "marcus-lee", team: "finance",
    person: p("Marcus Lee", 140), title: "Marcus Lee",
    role: "Finance manager, Austin",
    snippet: "Runs billing operations and the invoice template. Ask Marcus about annual plans and tax paperwork.",
    email: "marcus@northwind.co", location: "Austin",
    owns: ["Invoice template.xlsx", "Annual billing"],
  },
];
