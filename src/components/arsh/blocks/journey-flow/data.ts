import type { JourneyLink, JourneyNode, JourneySegment } from "./types";

export const journeyStages = ["Visit", "Account", "Setup", "First week", "Plan"];
export const journeyStagesShort = ["Visit", "Account", "Setup", "Week 1", "Plan"];

export const journeyNodes: JourneyNode[] = [
  { id: "visited", name: "Visited", stage: 0, tone: "accent", shareOf: "visited",
    description: "Opened the product site in August." },
  { id: "signed-up", name: "Signed up", stage: 1, tone: "accent", shareOf: "visited",
    description: "Created an account." },
  { id: "bounced", name: "Bounced", stage: 1, tone: "muted", shareOf: "visited",
    description: "Left without creating an account." },
  { id: "onboarded", name: "Onboarded", stage: 2, tone: "accent", shareOf: "signed-up",
    description: "Finished the setup checklist." },
  { id: "dropped", name: "Dropped", stage: 2, tone: "muted", shareOf: "signed-up",
    description: "Left before setup was finished." },
  { id: "activated", name: "Activated", stage: 3, tone: "accent", shareOf: "onboarded",
    description: "Shared a first project in week one." },
  { id: "stalled", name: "Stalled", stage: 3, tone: "muted", shareOf: "onboarded",
    description: "No second session in week one." },
  { id: "paid", name: "Paid", stage: 4, tone: "success", shareOf: "onboarded",
    description: "Started a paid plan." },
  { id: "free", name: "Free", stage: 4, tone: "muted", shareOf: "onboarded",
    description: "Stayed on the free plan." },
];

export const journeyLinks: JourneyLink[] = [
  { from: "visited", to: "signed-up", tone: "accent" },
  { from: "visited", to: "bounced", tone: "accent" },
  { from: "signed-up", to: "onboarded", tone: "accent" },
  { from: "signed-up", to: "dropped", tone: "accent" },
  { from: "onboarded", to: "activated", tone: "accent" },
  { from: "onboarded", to: "stalled", tone: "accent" },
  { from: "activated", to: "paid", tone: "success" },
  { from: "activated", to: "free", tone: "accent" },
  { from: "stalled", to: "paid", tone: "success" },
  { from: "stalled", to: "free", tone: "accent" },
];

export const journeySegments: JourneySegment[] = [
  { id: "all", label: "All users",
    counts: { visited: 16965, "signed-up": 5275, bounced: 11690, onboarded: 3952, dropped: 1323,
      activated: 2525, stalled: 1427, paid: 1020, free: 2932 },
    splits: { "activated>paid": 942, "activated>free": 1583, "stalled>paid": 78, "stalled>free": 1349 } },
  { id: "organic", label: "Organic",
    counts: { visited: 8426, "signed-up": 2863, bounced: 5563, onboarded: 2172, dropped: 691,
      activated: 1394, stalled: 778, paid: 504, free: 1668 },
    splits: { "activated>paid": 463, "activated>free": 931, "stalled>paid": 41, "stalled>free": 737 } },
  { id: "paid-ads", label: "Paid ads",
    counts: { visited: 6152, "signed-up": 1294, bounced: 4858, onboarded: 823, dropped: 471,
      activated: 409, stalled: 414, paid: 157, free: 666 },
    splits: { "activated>paid": 148, "activated>free": 261, "stalled>paid": 9, "stalled>free": 405 } },
  { id: "referral", label: "Referral",
    counts: { visited: 2387, "signed-up": 1118, bounced: 1269, onboarded: 957, dropped: 161,
      activated: 722, stalled: 235, paid: 359, free: 598 },
    splits: { "activated>paid": 331, "activated>free": 391, "stalled>paid": 28, "stalled>free": 207 } },
];

export const nodeById = (id: string) => journeyNodes.find((n) => n.id === id)!;
export const linkKey = (from: string, to: string) => `${from}>${to}`;
export const linkCount = (seg: JourneySegment, from: string, to: string) =>
  seg.splits[linkKey(from, to)] ?? seg.counts[to as keyof typeof seg.counts];
export const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
export const pct1 = (a: number, b: number) => `${((a / b) * 100).toFixed(1)}%`;
