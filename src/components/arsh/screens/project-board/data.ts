import type { ActivityEvent, BoardTask, InboxItem, Person, Project } from "./types";

export const PEOPLE: Record<string, Person> = {
  emma: { id: "emma", name: "Emma Collins", role: "Product designer" },
  jasmine: { id: "jasmine", name: "Jasmine Brooks", role: "Design lead" },
  marcus: { id: "marcus", name: "Marcus Johnson", role: "Frontend engineer" },
  daniel: { id: "daniel", name: "Daniel Kim", role: "Backend engineer" },
  chloe: { id: "chloe", name: "Chloe Nguyen", role: "Data analyst" },
  hannah: { id: "hannah", name: "Hannah Walsh", role: "Customer success" },
  mateo: { id: "mateo", name: "Mateo Alvarez", role: "Mobile engineer" },
  olivia: { id: "olivia", name: "Olivia Bennett", role: "Platform engineer" },
  nathan: { id: "nathan", name: "Nathan Cole", role: "Engineering manager" },
  ava: { id: "ava", name: "Ava Mitchell", role: "Marketing manager" },
};
export const USER = "emma";

export const PROJECTS: Project[] = [
  {
    id: "checkout", name: "Checkout redesign", icon: "cart", tone: "var(--tone-teal)",
    health: "On track", summary: "Saved cards, wallets and faster address entry.",
    launch: "Dec 12",
    team: [
      { person: "jasmine", lead: true, load: 1 }, { person: "emma", load: 2 },
      { person: "marcus", load: 2 }, { person: "daniel", load: 3 },
      { person: "chloe", load: 2 }, { person: "hannah", load: 2 },
    ],
    links: [
      { kind: "figma", title: "Checkout v4 flows", sub: "Edited 2 hours ago" },
      { kind: "github", title: "tidewater/web-checkout", sub: "3 open pull requests" },
      { kind: "stripe", title: "Payment Element", sub: "Test mode, 1,248 payments" },
    ],
    milestones: [
      { id: "research", name: "Research and audit", date: "Oct 9" },
      { id: "payment", name: "Payment step", date: "Oct 30" },
      { id: "address", name: "Address autocomplete", date: "Nov 20" },
      { id: "beta", name: "Beta at 10% traffic", date: "Dec 3" },
      { id: "ga", name: "General availability", date: "Dec 12" },
    ],
  },
  {
    id: "mobile", name: "Mobile app 3.0", icon: "phone", tone: "var(--tone-violet)",
    health: "At risk", summary: "Offline drafts and a faster mobile composer.",
    launch: "Jan 22",
    team: [
      { person: "mateo", lead: true, load: 1 }, { person: "emma", load: 2 },
      { person: "olivia", load: 2 }, { person: "nathan", load: 1 },
      { person: "ava", load: 1 },
    ],
    links: [
      { kind: "figma", title: "Mobile 3.0 composer", sub: "Edited yesterday" },
      { kind: "github", title: "tidewater/mobile", sub: "5 open pull requests" },
    ],
    milestones: [
      { id: "offline", name: "Offline drafts", date: "Nov 20" },
      { id: "push", name: "Push settings", date: "Dec 4" },
      { id: "store", name: "Store release", date: "Jan 22" },
    ],
  },
  {
    id: "api", name: "Partner API", icon: "api", tone: "var(--tone-sky)",
    health: "On track", summary: "Webhooks and API access for partners.",
    launch: "Nov 27",
    team: [
      { person: "olivia", lead: true, load: 1 }, { person: "daniel", load: 2 },
      { person: "marcus", load: 1 }, { person: "nathan", load: 1 },
    ],
    links: [
      { kind: "github", title: "tidewater/partner-api", sub: "2 open pull requests" },
      { kind: "stripe", title: "Usage records", sub: "Metered billing" },
    ],
    milestones: [
      { id: "limits", name: "Rate limits", date: "Nov 20" },
      { id: "docs", name: "Public docs", date: "Nov 27" },
    ],
  },
  {
    id: "brand", name: "Brand refresh", icon: "brand", tone: "var(--tone-amber)",
    health: "Paused", summary: "A new identity for the site and app.",
    launch: "Jan 29",
    team: [
      { person: "ava", lead: true, load: 1 }, { person: "jasmine", load: 1 },
      { person: "emma", load: 1 },
    ],
    links: [{ kind: "figma", title: "Brand directions", sub: "Edited Nov 10" }],
    milestones: [
      { id: "logo", name: "Logo and type", date: "Nov 27" },
      { id: "site", name: "Site rollout", date: "Jan 29" },
    ],
  },
];

const t = (x: Partial<BoardTask> & Pick<BoardTask, "id" | "code" | "project" | "milestone" | "title" | "stage" | "priority" | "due" | "assignee">): BoardTask =>
  ({ comments: 0, ...x });

export const TASKS: BoardTask[] = [
  t({ id: "chk137", code: "CHK-137", project: "checkout", milestone: "address", title: "Design states for unmatched addresses", stage: "In progress", priority: "High", due: "Nov 12", assignee: "emma", comments: 2,
    description: "Cover no match, partial match and a manual entry fallback. Keep the field focused while suggestions change.",
    subtasks: [
      { id: "s1", title: "No match state", done: true },
      { id: "s2", title: "Partial match with a correction", done: true },
      { id: "s3", title: "Manual entry after two misses", done: false },
      { id: "s4", title: "Mobile keyboard layout", done: false },
    ],
    commentList: [
      { id: "c1", author: "jasmine", when: "Nov 10", body: "Partial matches look great. Can we try the correction inline instead of a sheet?" },
      { id: "c2", author: "jasmine", when: "9:30", body: "Let's show the manual form after two misses, not three. Pilot data backs it up." },
    ] }),
  t({ id: "chk135", code: "CHK-135", project: "checkout", milestone: "address", title: "Autocomplete field with keyboard support", stage: "In progress", priority: "Urgent", due: "Nov 14", assignee: "marcus", comments: 1 }),
  t({ id: "chk132", code: "CHK-132", project: "checkout", milestone: "address", title: "Address lookup service behind a feature flag", stage: "Review", priority: "High", due: "Nov 13", assignee: "daniel", comments: 1 }),
  t({ id: "chk141", code: "CHK-141", project: "checkout", milestone: "address", title: "Copy for address errors and hints", stage: "Review", priority: "Medium", due: "Nov 10", assignee: "emma" }),
  t({ id: "chk139", code: "CHK-139", project: "checkout", milestone: "address", title: "Validate postcodes for the UK, Germany and Switzerland", stage: "Planned", priority: "Medium", due: "Nov 18", assignee: "daniel" }),
  t({ id: "chk144", code: "CHK-144", project: "checkout", milestone: "address", title: "Track the autocomplete accept rate", stage: "Planned", priority: "Low", due: "Nov 19", assignee: "chloe", comments: 1 }),
  t({ id: "chk150", code: "CHK-150", project: "checkout", milestone: "beta", title: "Rollout plan and kill switch", stage: "Planned", priority: "High", due: "Nov 26", assignee: "jasmine" }),
  t({ id: "chk152", code: "CHK-152", project: "checkout", milestone: "beta", title: "Dashboard for beta conversion", stage: "Planned", priority: "Medium", due: "Nov 27", assignee: "chloe" }),
  t({ id: "chk157", code: "CHK-157", project: "checkout", milestone: "beta", title: "Load test payment intents at three times peak", stage: "Planned", priority: "High", due: "Dec 1", assignee: "daniel" }),
  t({ id: "chk155", code: "CHK-155", project: "checkout", milestone: "beta", title: "Support macros for checkout questions", stage: "Planned", priority: "Low", due: "Dec 2", assignee: "hannah" }),
  t({ id: "chk161", code: "CHK-161", project: "checkout", milestone: "ga", title: "Launch notes and help center article", stage: "Planned", priority: "Medium", due: "Dec 9", assignee: "hannah" }),
  t({ id: "chk163", code: "CHK-163", project: "checkout", milestone: "ga", title: "Remove the old checkout route", stage: "Planned", priority: "Low", due: "Dec 11", assignee: "marcus" }),
  t({ id: "chk130", code: "CHK-130", project: "checkout", milestone: "address", title: "Pick an address data provider", stage: "Done", priority: "High", due: "Nov 3", assignee: "jasmine" }),
  t({ id: "chk138", code: "CHK-138", project: "checkout", milestone: "address", title: "Remove the legacy address form", stage: "Done", priority: "Low", due: "Nov 6", assignee: "marcus" }),
  t({ id: "chk118", code: "CHK-118", project: "checkout", milestone: "payment", title: "Card form with the Stripe Payment Element", stage: "Done", priority: "High", due: "Oct 23", assignee: "marcus" }),
  t({ id: "chk121", code: "CHK-121", project: "checkout", milestone: "payment", title: "Save cards for signed in customers", stage: "Done", priority: "High", due: "Oct 28", assignee: "daniel" }),
  t({ id: "chk126", code: "CHK-126", project: "checkout", milestone: "payment", title: "Apple Pay and Google Pay buttons", stage: "Done", priority: "Medium", due: "Oct 30", assignee: "marcus" }),
  t({ id: "chk101", code: "CHK-101", project: "checkout", milestone: "research", title: "Audit drop-off in the current funnel", stage: "Done", priority: "High", due: "Oct 2", assignee: "chloe" }),
  t({ id: "chk104", code: "CHK-104", project: "checkout", milestone: "research", title: "Interview eight customers who left a cart", stage: "Done", priority: "Medium", due: "Oct 7", assignee: "emma" }),
  t({ id: "chk109", code: "CHK-109", project: "checkout", milestone: "research", title: "Benchmark five competitor checkouts", stage: "Done", priority: "Low", due: "Oct 9", assignee: "jasmine" }),
  t({ id: "mob221", code: "MOB-221", project: "mobile", milestone: "offline", title: "Draft storage with conflict resolution", stage: "In progress", priority: "Urgent", due: "Nov 14", assignee: "mateo" }),
  t({ id: "mob224", code: "MOB-224", project: "mobile", milestone: "offline", title: "Sync queue for flaky networks", stage: "In progress", priority: "High", due: "Nov 17", assignee: "olivia" }),
  t({ id: "mob226", code: "MOB-226", project: "mobile", milestone: "offline", title: "Offline banner and retry states", stage: "Review", priority: "Medium", due: "Nov 11", assignee: "emma", comments: 1 }),
  t({ id: "mob230", code: "MOB-230", project: "mobile", milestone: "push", title: "Push settings per channel API", stage: "Planned", priority: "Medium", due: "Nov 30", assignee: "olivia" }),
  t({ id: "mob233", code: "MOB-233", project: "mobile", milestone: "push", title: "Settings screen design", stage: "Planned", priority: "Medium", due: "Dec 4", assignee: "emma" }),
  t({ id: "mob240", code: "MOB-240", project: "mobile", milestone: "store", title: "App Store screenshots and copy", stage: "Planned", priority: "Low", due: "Jan 12", assignee: "ava" }),
  t({ id: "mob242", code: "MOB-242", project: "mobile", milestone: "store", title: "Release checklist and phased rollout", stage: "Planned", priority: "High", due: "Jan 18", assignee: "nathan" }),
  t({ id: "mob201", code: "MOB-201", project: "mobile", milestone: "push", title: "Composer autosave indicator", stage: "Done", priority: "Medium", due: "Nov 4", assignee: "mateo" }),
  t({ id: "mob205", code: "MOB-205", project: "mobile", milestone: "push", title: "Draft list empty state", stage: "Done", priority: "Low", due: "Nov 6", assignee: "emma" }),
  t({ id: "api320", code: "API-320", project: "api", milestone: "limits", title: "Usage based rate limits", stage: "In progress", priority: "Urgent", due: "Nov 16", assignee: "daniel", comments: 1 }),
  t({ id: "api330", code: "API-330", project: "api", milestone: "docs", title: "Reference docs from the OpenAPI spec", stage: "In progress", priority: "Medium", due: "Nov 24", assignee: "marcus" }),
  t({ id: "api323", code: "API-323", project: "api", milestone: "limits", title: "Rate limit headers and 429 guidance", stage: "Review", priority: "High", due: "Nov 13", assignee: "olivia" }),
  t({ id: "api327", code: "API-327", project: "api", milestone: "limits", title: "Report usage to Stripe metering", stage: "Planned", priority: "Medium", due: "Nov 20", assignee: "daniel" }),
  t({ id: "api334", code: "API-334", project: "api", milestone: "docs", title: "Partner onboarding guide", stage: "Planned", priority: "Low", due: "Nov 26", assignee: "nathan" }),
  t({ id: "api301", code: "API-301", project: "api", milestone: "docs", title: "API key scopes", stage: "Done", priority: "High", due: "Oct 27", assignee: "olivia" }),
  t({ id: "api305", code: "API-305", project: "api", milestone: "docs", title: "Webhook signing secrets", stage: "Done", priority: "High", due: "Oct 30", assignee: "daniel" }),
  t({ id: "api310", code: "API-310", project: "api", milestone: "docs", title: "Changelog feed", stage: "Done", priority: "Low", due: "Nov 4", assignee: "marcus" }),
  t({ id: "api312", code: "API-312", project: "api", milestone: "docs", title: "Sandbox accounts", stage: "Done", priority: "Medium", due: "Nov 7", assignee: "nathan" }),
  t({ id: "brd408", code: "BRD-408", project: "brand", milestone: "logo", title: "Logo refinements", stage: "In progress", priority: "Medium", due: "Nov 20", assignee: "jasmine" }),
  t({ id: "brd411", code: "BRD-411", project: "brand", milestone: "logo", title: "Type scale and licensing", stage: "Planned", priority: "Low", due: "Nov 25", assignee: "emma" }),
  t({ id: "brd415", code: "BRD-415", project: "brand", milestone: "site", title: "Update the marketing site", stage: "Planned", priority: "Medium", due: "Jan 20", assignee: "ava" }),
  t({ id: "brd401", code: "BRD-401", project: "brand", milestone: "site", title: "Brand audit", stage: "Done", priority: "Medium", due: "Oct 20", assignee: "ava" }),
  t({ id: "brd403", code: "BRD-403", project: "brand", milestone: "site", title: "Colour palette", stage: "Done", priority: "Low", due: "Oct 27", assignee: "jasmine" }),
];

export const ACTIVITY: ActivityEvent[] = [
  { id: "a1", project: "checkout", group: "Today", actor: "daniel", verb: "moved", target: "Address lookup service behind a feature flag to Review", time: "10:42", kind: "update" },
  { id: "a2", project: "checkout", group: "Today", actor: "marcus", verb: "opened pull request", target: "#482 Address autocomplete field", mark: "github", time: "10:15", kind: "code" },
  { id: "a3", project: "checkout", group: "Today", actor: "jasmine", verb: "commented on", target: "Design states for unmatched addresses", quote: "Let's show the manual form after two misses, not three. Pilot data backs it up.", time: "9:30", kind: "comment", unread: true },
  { id: "a4", project: "checkout", group: "Today", actor: "you", verb: "updated", target: "Checkout v4 flows", mark: "figma", time: "9:02", kind: "code" },
  { id: "a5", project: "checkout", group: "Today", actor: "marcus", verb: "requested your review on", target: "#482 Address autocomplete field", mark: "github", time: "8:12", kind: "code", unread: true },
  { id: "a6", project: "checkout", group: "Yesterday", actor: "chloe", verb: "commented on", target: "Track the autocomplete accept rate", quote: "Baseline accept rate from the pilot is 61%. I'll add it to the beta dashboard.", time: "17:20", kind: "comment" },
  { id: "a7", project: "checkout", group: "Yesterday", actor: "daniel", verb: "merged", target: "#477 Postcode service client", mark: "github", time: "15:05", kind: "code" },
  { id: "a8", project: "checkout", group: "Yesterday", actor: "marcus", verb: "commented on", target: "Autocomplete field with keyboard support", quote: "Lookup is debounced at 150ms. Screen reader announces the result count now.", time: "12:10", kind: "comment" },
  { id: "a9", project: "checkout", group: "Yesterday", actor: "hannah", verb: "created", target: "Support macros for checkout questions", time: "10:02", kind: "update" },
  { id: "a10", project: "checkout", group: "Tuesday, Nov 10", actor: "jasmine", verb: "assigned you", target: "Copy for address errors and hints", time: "16:45", kind: "update" },
  { id: "a11", project: "checkout", group: "Tuesday, Nov 10", actor: "marcus", verb: "completed", target: "Remove the legacy address form", time: "15:12", kind: "update" },
  { id: "a12", project: "checkout", group: "Tuesday, Nov 10", actor: "daniel", verb: "commented on", target: "Address lookup service behind a feature flag", quote: "Provider keys are in the vault. Flag is off for everyone but the team.", time: "11:31", kind: "comment" },
  { id: "a13", project: "checkout", group: "Tuesday, Nov 10", actor: "jasmine", verb: "commented on", target: "Design states for unmatched addresses", quote: "Partial matches look great. Can we try the correction inline instead of a sheet?", time: "9:48", kind: "comment" },
  { id: "a14", project: "mobile", group: "Today", actor: "mateo", verb: "commented on", target: "Offline banner and retry states", quote: "Emma, can the retry state keep the draft visible behind the banner?", time: "11:05", kind: "comment", unread: true },
  { id: "a15", project: "mobile", group: "Yesterday", actor: "olivia", verb: "moved", target: "Sync queue for flaky networks to In progress", time: "11:40", kind: "update" },
  { id: "a16", project: "api", group: "Today", actor: "olivia", verb: "moved", target: "Rate limit headers and 429 guidance to Review", time: "8:50", kind: "update" },
  { id: "a17", project: "api", group: "Yesterday", actor: "daniel", verb: "commented on", target: "Usage based rate limits", quote: "Limits per app are live in staging. Burst is 50 requests, then 10 per second.", time: "14:30", kind: "comment" },
  { id: "a18", project: "brand", group: "Tuesday, Nov 10", actor: "ava", verb: "updated", target: "Brand directions", mark: "figma", time: "10:20", kind: "code" },
];

export const INBOX: InboxItem[] = [
  { id: "i1", group: "Today", actor: "mateo", verb: "commented on", target: "Offline banner and retry states", quote: "Emma, can the retry state keep the draft visible behind the banner?", project: "mobile", time: "11:05", unread: true },
  { id: "i2", group: "Today", actor: "jasmine", verb: "commented on", target: "Design states for unmatched addresses", quote: "Let's show the manual form after two misses, not three. Pilot data backs it up.", project: "checkout", time: "9:30", unread: true },
  { id: "i3", group: "Today", actor: "marcus", verb: "requested your review on", target: "#482 Address autocomplete field", mark: "github", project: "checkout", time: "8:12", unread: true },
  { id: "i4", group: "Tuesday, Nov 10", actor: "jasmine", verb: "assigned you", target: "Copy for address errors and hints", project: "checkout", time: "16:45", unread: false },
];
