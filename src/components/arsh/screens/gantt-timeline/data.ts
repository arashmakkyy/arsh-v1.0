import { createElement } from "react";
import { Server, Smartphone } from "lucide-react";
import type { GanttGroup, GanttTask, GanttTeam, GanttUpdate } from "./types";

export interface Person { id: string; name: string; email: string; hues: [number, number, number] }
export const PEOPLE: Person[] = [
  { id: "emma-collins", name: "Emma Collins", email: "emma@waypoint.studio", hues: [255, 30, 290] },
  { id: "jasmine-brooks", name: "Jasmine Brooks", email: "jasmine@waypoint.studio", hues: [330, 190, 280] },
  { id: "chloe-nguyen", name: "Chloe Nguyen", email: "chloe@waypoint.studio", hues: [25, 170, 15] },
  { id: "daniel-kim", name: "Daniel Kim", email: "daniel@waypoint.studio", hues: [245, 195, 270] },
  { id: "olivia-bennett", name: "Olivia Bennett", email: "olivia@waypoint.studio", hues: [285, 325, 250] },
  { id: "mateo-alvarez", name: "Mateo Alvarez", email: "mateo@waypoint.studio", hues: [235, 190, 265] },
  { id: "marcus-johnson", name: "Marcus Johnson", email: "marcus@waypoint.studio", hues: [150, 95, 175] },
  { id: "hannah-walsh", name: "Hannah Walsh", email: "hannah@waypoint.studio", hues: [170, 200, 145] },
  { id: "ava-mitchell", name: "Ava Mitchell", email: "ava@waypoint.studio", hues: [240, 285, 205] },
  { id: "nathan-cole", name: "Nathan Cole", email: "nathan@waypoint.studio", hues: [315, 265, 200] },
  { id: "sofia-ramirez", name: "Sofia Ramirez", email: "sofia@waypoint.studio", hues: [265, 310, 225] },
];
export const personById = (id?: string) => PEOPLE.find((p) => p.id === id) ?? PEOPLE[0]!;

const glyph = (paths: string[]) =>
  function TeamGlyph({ size = 16, strokeWidth = 1.5, className }: { size?: number; strokeWidth?: number; className?: string }) {
    return createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none",
      stroke: "currentColor", strokeWidth, strokeLinecap: "round", strokeLinejoin: "round",
      className, "aria-hidden": true },
      paths.map((d, i) => createElement("path", { key: i, d })));
  };
/** Circled-A design glyph and megaphone, matched to the reference. */
const DesignGlyph = glyph(["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "m8.5 16 3.5-8 3.5 8", "M9.7 13.2h4.6"]);
const GrowthGlyph = glyph(["m3 10v4h3l7 5V5L6 10H3Z", "M16.5 8.5a5 5 0 0 1 0 7", "M19 6a8.5 8.5 0 0 1 0 12"]);

export const GROUPS: GanttGroup[] = [
  { id: "discovery", name: "Discovery" }, { id: "design", name: "Design" },
  { id: "build", name: "Build" }, { id: "launch", name: "Launch" },
];
export const TEAMS: GanttTeam[] = [
  { id: "design", name: "Design", tone: "orchid", icon: DesignGlyph },
  { id: "mobile", name: "Mobile", tone: "sky", icon: Smartphone },
  { id: "platform", name: "Platform", tone: "teal", icon: Server },
  { id: "growth", name: "Growth", tone: "amber", icon: GrowthGlyph },
];

const d = (month: number, day: number) => `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

export const TASKS: GanttTask[] = [
  { id: "interviews", name: "Customer interviews", group: "discovery", team: "design", start: d(9, 28), end: d(10, 9), progress: 1, assignee: "jasmine-brooks" },
  { id: "analytics", name: "Analytics audit", group: "discovery", team: "growth", start: d(10, 1), end: d(10, 9), progress: 1, assignee: "chloe-nguyen" },
  { id: "research-readout", name: "Research readout", group: "discovery", team: "design", start: d(10, 12), end: d(10, 12), milestone: true, assignee: "jasmine-brooks", dependsOn: ["interviews", "analytics"] },
  { id: "nav-model", name: "Navigation model", group: "design", team: "design", start: d(10, 13), end: d(10, 28), progress: 1, assignee: "emma-collins", dependsOn: ["research-readout"],
    links: [{ kind: "figma", label: "Navigation model v4", detail: "Figma · Updated Oct 27", url: "https://figma.com/file/nav-model" }] },
  { id: "visual-refresh", name: "Visual refresh", group: "design", team: "design", start: d(10, 19), end: d(11, 13), progress: 0.85, assignee: "jasmine-brooks",
    links: [{ kind: "figma", label: "Atlas 4.0 visual system", detail: "Figma · Updated today", url: "https://figma.com/file/atlas-visual" }] },
  { id: "prototype", name: "Prototype testing", group: "design", team: "design", start: d(11, 2), end: d(11, 13), progress: 0.6, assignee: "emma-collins",
    links: [{ kind: "figma", label: "Prototype round 3", detail: "Figma · 12 comments", url: "https://figma.com/file/prototype" }] },
  { id: "design-handoff", name: "Design handoff", group: "design", team: "design", start: d(11, 16), end: d(11, 16), milestone: true, assignee: "emma-collins", dependsOn: ["visual-refresh", "prototype"] },
  { id: "api", name: "API contracts", group: "build", team: "platform", start: d(10, 19), end: d(11, 6), progress: 1, assignee: "daniel-kim",
    links: [{ kind: "github", label: "#2141 API contracts", detail: "Merged · Nov 6", url: "https://github.com/waypoint/atlas/pull/2141" }] },
  { id: "offline-sync", name: "Offline sync", group: "build", team: "platform", start: d(11, 9), end: d(11, 27), progress: 0.2, assignee: "olivia-bennett", dependsOn: ["api"],
    links: [{ kind: "github", label: "#2184 Sync queue with retries", detail: "Open · 14 files changed", url: "https://github.com/waypoint/atlas/pull/2184" }] },
  { id: "payments", name: "Payments with Stripe", group: "build", team: "platform", start: d(11, 9), end: d(11, 27), progress: 0.35, assignee: "daniel-kim", dependsOn: ["api"],
    links: [{ kind: "stripe", label: "Stripe checkout sessions", detail: "Stripe · Test mode", url: "https://dashboard.stripe.com/test/checkout" }] },
  { id: "onboarding", name: "Onboarding flow", group: "build", team: "mobile", start: d(11, 12), end: d(11, 24), progress: 0.05, assignee: "marcus-johnson", dependsOn: ["design-handoff"] },
  { id: "ios", name: "iOS app", group: "build", team: "mobile", start: d(11, 9), end: d(12, 4), progress: 0.25, assignee: "mateo-alvarez", dependsOn: ["api"],
    links: [{ kind: "apple", label: "TestFlight build 4.0 (212)", detail: "App Store Connect · 48 testers", url: "https://appstoreconnect.apple.com/testflight" }] },
  { id: "android", name: "Android app", group: "build", team: "mobile", start: d(11, 17), end: d(12, 8), progress: 0, assignee: "marcus-johnson", dependsOn: ["api"],
    links: [{ kind: "google", label: "Play internal track", detail: "Google Play · Draft", url: "https://play.google.com/console" }] },
  { id: "press-kit", name: "Press kit", group: "launch", team: "growth", start: d(11, 16), end: d(11, 27), progress: 0, assignee: "hannah-walsh", dependsOn: ["design-handoff"] },
  { id: "launch-campaign", name: "Launch campaign", group: "launch", team: "growth", start: d(11, 30), end: d(12, 17), progress: 0, assignee: "ava-mitchell", dependsOn: ["press-kit"] },
  { id: "app-store", name: "App store review", group: "launch", team: "mobile", start: d(12, 10), end: d(12, 16), progress: 0, assignee: "nathan-cole", dependsOn: ["beta-freeze"] },
  { id: "beta-freeze", name: "Beta freeze", group: "launch", team: "mobile", start: d(12, 9), end: d(12, 9), milestone: true, assignee: "sofia-ramirez", dependsOn: ["offline-sync", "ios", "android"] },
  { id: "public-launch", name: "Public launch", group: "launch", team: "growth", start: d(12, 18), end: d(12, 18), milestone: true, assignee: "ava-mitchell", dependsOn: ["beta-freeze", "app-store", "launch-campaign"] },
];

export const UPDATES: GanttUpdate[] = [
  { id: "u1", person: "jasmine-brooks", text: "set Visual refresh to 85% done", task: "visual-refresh", at: "2h ago" },
  { id: "u2", person: "marcus-johnson", text: "started Onboarding flow before Design handoff", task: "onboarding", at: "3h ago" },
  { id: "u3", person: "olivia-bennett", text: "opened #2184 Sync queue with retries", task: "offline-sync", at: "Yesterday" },
  { id: "u4", person: "mateo-alvarez", text: "shipped TestFlight build 4.0 (212) to 48 testers", task: "ios", at: "Yesterday" },
  { id: "u5", person: "daniel-kim", text: "merged #2141 and closed API contracts", task: "api", at: "Nov 6" },
  { id: "u6", person: "nathan-cole", text: "moved Beta freeze to Dec 9", task: "beta-freeze", at: "Nov 5" },
  { id: "u7", person: "ava-mitchell", text: "added Press kit to Launch", task: "press-kit", at: "Nov 4" },
  { id: "u8", person: "emma-collins", text: "finished Navigation model", task: "nav-model", at: "Oct 28" },
];
