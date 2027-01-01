import type { KanbanColumn, KanbanLabel, KanbanPerson, KanbanProject } from "./types";

export const SAMPLE_COLUMNS: KanbanColumn[] = [
  { id: "backlog", name: "Backlog", kind: "backlog" },
  { id: "todo", name: "Todo", kind: "unstarted" },
  { id: "in-progress", name: "In progress", kind: "started", limit: 4 },
  { id: "in-review", name: "In review", kind: "review", limit: 3 },
  { id: "done", name: "Done", kind: "done" },
];

export const SAMPLE_PEOPLE: KanbanPerson[] = [
  { id: "emma", name: "Emma Collins", email: "emma@larkspur.shop" },
  { id: "marcus", name: "Marcus Johnson" },
  { id: "chloe", name: "Chloe Nguyen" },
  { id: "daniel", name: "Daniel Kim" },
  { id: "olivia", name: "Olivia Bennett" },
  { id: "mateo", name: "Mateo Alvarez" },
  { id: "jasmine", name: "Jasmine Brooks" },
  { id: "ryan", name: "Ryan Sullivan" },
];

export const SAMPLE_PROJECTS: KanbanProject[] = [
  { id: "checkout", name: "Checkout v3", key: "CHK", tone: "teal", icon: "cart", pinned: true },
  { id: "ios", name: "iOS 4.2", key: "IOS", tone: "violet", icon: "smartphone" },
  { id: "payments", name: "Payments API", key: "PAY", tone: "sky", icon: "waypoints" },
  { id: "design", name: "Design system", key: "DS", tone: "amber", icon: "shapes" },
];

export const SAMPLE_LABELS: KanbanLabel[] = [
  { id: "frontend", name: "Frontend", tone: "sky", icon: "frontend" },
  { id: "backend", name: "Backend", tone: "violet", icon: "backend" },
  { id: "design", name: "Design", tone: "orchid", icon: "design" },
  { id: "bug", name: "Bug", tone: "rose", icon: "bug" },
  { id: "performance", name: "Performance", tone: "amber", icon: "performance" },
  { id: "growth", name: "Growth", tone: "green", icon: "growth" },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Nov 13" -> day-of-year-ish ordinal for comparisons within a cycle window. */
export function dateOrdinal(value: string): number {
  const [mon, day] = value.split(" ");
  const m = MONTHS.indexOf(mon ?? "");
  return (m < 0 ? 0 : m * 31) + (Number(day) || 0);
}

export function addDays(value: string, days: number): string {
  const [mon, day] = value.split(" ");
  let m = MONTHS.indexOf(mon ?? "");
  let d = (Number(day) || 1) + days;
  const lengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  while (d > (lengths[m] ?? 31)) { d -= lengths[m] ?? 31; m = (m + 1) % 12; }
  while (d < 1) { m = (m + 11) % 12; d += lengths[m] ?? 31; }
  return `${MONTHS[m]} ${d}`;
}
