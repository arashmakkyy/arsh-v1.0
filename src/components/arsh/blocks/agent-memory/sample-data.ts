import type { CapturedMemory, MemoryGroup, MemoryGroupId, MemoryItem } from "./types";

export const memoryGroups: MemoryGroup[] = [
  { id: "about", label: "You", empty: "Nothing about you yet" },
  { id: "preferences", label: "Preferences", empty: "No preferences saved yet" },
  { id: "projects", label: "Projects", empty: "No projects saved yet" },
  { id: "people", label: "People", empty: "No people saved yet" },
];

/** Sample dates keep their month/day in the current year. */
const on = (month: number, day: number) =>
  `${new Date().getFullYear()}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

export const sampleMemories: MemoryItem[] = [
  { id: "m-role", group: "about", text: "Works as a staff product engineer on the billing team at Northwind", source: { kind: "chat", date: on(9, 8) } },
  { id: "m-zurich", group: "about", text: "Lives in Zurich and works on Central European Time", source: { kind: "chat", date: on(9, 8) } },
  { id: "m-portuguese", group: "about", text: "Is learning Portuguese, about 20 minutes a day", source: { kind: "chat", date: on(10, 2) } },
  { id: "m-short", group: "preferences", text: "Wants the short answer first, with details after", source: { kind: "manual", date: on(9, 12) } },
  { id: "m-diffs", group: "preferences", text: "Likes diffs instead of whole files when reviewing code", source: { kind: "chat", date: on(10, 14) } },
  { id: "m-metric", group: "preferences", text: "Prefers metric units and 24 hour times", source: { kind: "chat", date: on(9, 21) } },
  { id: "m-next", group: "projects", text: "Is moving the billing dashboard to Next.js 16 before the Q4 freeze", source: { kind: "chat", date: on(10, 14) } },
  { id: "m-doc", group: "projects", text: "Is writing a design doc on usage based pricing, due Oct 31", source: { kind: "chat", date: on(10, 17) } },
  { id: "m-daniel", group: "people", text: "Daniel Kim owns the billing API and reviews every schema change", source: { kind: "chat", date: on(10, 9) }, person: { name: "Daniel Kim" } },
  { id: "m-sofia", group: "people", text: "Reports to Sofia Ramirez, with 1:1s on Thursday mornings", source: { kind: "chat", date: on(10, 1) }, person: { name: "Sofia Ramirez" } },
  { id: "m-chloe", group: "people", text: "Chloe Nguyen runs the pricing analysis for the design doc", source: { kind: "manual", date: on(10, 17) }, person: { name: "Chloe Nguyen" } },
];

export const sampleCaptured: CapturedMemory[] = [
  {
    note: "Prefers pnpm",
    memory: {
      id: "m-pnpm",
      group: "preferences",
      text: "Prefers pnpm over npm in install commands",
      source: { kind: "chat", date: on(10, 20) },
    },
  },
];

/** Sized so the sample set starts 62% full. */
export const sampleCapacity = 970;

const PEOPLE = /\b(sister|brother|mother|father|mom|dad|wife|husband|partner|friend|colleague|manager|boss|reports to|teammate|mentor|daughter|son|neighbour|neighbor)\b/i;
const PREFERENCES = /\b(prefer|prefers|like|likes|love|loves|hate|wants|always|never|please|short answer|metric|dark mode|tabs|spaces)\b/i;
const PROJECTS = /\b(working on|building|project|deadline|due|launch|migrat|dashboard|doc|freeze|release|shipping|sprint)\b/i;

/** Keyword guess: people first, then preferences, projects, finally about you. */
export function guessGroup(text: string): MemoryGroupId {
  if (PEOPLE.test(text)) return "people";
  if (PREFERENCES.test(text)) return "preferences";
  if (PROJECTS.test(text)) return "projects";
  return "about";
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${MONTHS[m - 1]} ${d}`;
}

export function todayIso(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
