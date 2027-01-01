export type CardId = "latency" | "deploys" | "flags" | "review";

export interface CardDef {
  id: CardId;
  title: string;
  blurb: string;
  wide: boolean;
}

export const CARDS: CardDef[] = [
  { id: "latency", title: "Latency, as it happens", blurb: "Edge latency, updated every minute.", wide: true },
  { id: "deploys", title: "Deploys on autopilot", blurb: "Ship merges after checks pass.", wide: false },
  { id: "flags", title: "Flags without redeploys", blurb: "Roll out changes to a share of traffic.", wide: false },
  { id: "review", title: "Review in the preview", blurb: "Pin comments directly to the preview.", wide: true },
];

/** Glossy iridescent avatar orbs: layered radial pools, rim ring, specular. */
export const ORBS: Record<string, string> = {
  jasmine:
    "radial-gradient(circle closest-side, transparent 85%, oklch(69% 0.109 280) 96%, oklch(59% 0.117 288) 100%), radial-gradient(ellipse 40% 30% at 32% 24%, oklch(97% 0.016 210 / 0.9), transparent 70%), radial-gradient(ellipse 52% 66% at 82% 48%, oklch(67% 0.179 338), transparent 74%), radial-gradient(ellipse 50% 46% at 26% 76%, oklch(72% 0.156 352), transparent 72%), radial-gradient(ellipse 58% 54% at 34% 36%, oklch(83% 0.117 198), transparent 76%), radial-gradient(ellipse 74% 36% at 50% 98%, oklch(76% 0.125 205), transparent 78%), linear-gradient(120deg, oklch(84% 0.086 205), oklch(73% 0.109 290))",
  marcus:
    "radial-gradient(circle closest-side, transparent 85%, oklch(72% 0.101 178) 96%, oklch(62% 0.101 182) 100%), radial-gradient(ellipse 40% 30% at 32% 24%, oklch(97% 0.023 150 / 0.9), transparent 70%), radial-gradient(ellipse 66% 62% at 40% 62%, oklch(84% 0.133 142), transparent 78%), radial-gradient(ellipse 54% 56% at 78% 34%, oklch(86% 0.101 172), transparent 74%), radial-gradient(ellipse 76% 38% at 50% 98%, oklch(72% 0.117 182), transparent 85%), linear-gradient(120deg, oklch(90% 0.070 155), oklch(81% 0.094 178))",
  chloe:
    "radial-gradient(circle closest-side, transparent 85%, oklch(70% 0.062 175) 96%, oklch(62% 0.070 182) 100%), radial-gradient(ellipse 40% 30% at 32% 24%, oklch(98% 0.016 70 / 0.9), transparent 70%), radial-gradient(ellipse 72% 66% at 42% 56%, oklch(83% 0.133 44), transparent 78%), radial-gradient(ellipse 52% 52% at 80% 28%, oklch(87% 0.078 185), transparent 72%), radial-gradient(ellipse 80% 42% at 50% 99%, oklch(75% 0.109 188), transparent 82%), linear-gradient(120deg, oklch(90% 0.062 55), oklch(84% 0.078 90))",
  daniel:
    "radial-gradient(circle closest-side, transparent 85%, oklch(55% 0.140 266) 96%, oklch(47% 0.133 270) 100%), radial-gradient(ellipse 38% 28% at 32% 22%, oklch(96% 0.023 225 / 0.9), transparent 70%), radial-gradient(ellipse 54% 68% at 86% 46%, oklch(56% 0.164 274), transparent 76%), radial-gradient(ellipse 64% 60% at 40% 54%, oklch(78% 0.125 212), transparent 78%), radial-gradient(ellipse 52% 44% at 30% 82%, oklch(64% 0.133 282), transparent 74%), linear-gradient(120deg, oklch(81% 0.094 222), oklch(65% 0.125 262))",
  olivia:
    "radial-gradient(circle closest-side, transparent 85%, oklch(67% 0.117 266) 96%, oklch(58% 0.125 272) 100%), radial-gradient(ellipse 42% 32% at 34% 22%, oklch(97% 0.023 240 / 0.9), transparent 70%), radial-gradient(ellipse 74% 68% at 48% 68%, oklch(65% 0.156 294), transparent 78%), radial-gradient(ellipse 76% 38% at 50% 98%, oklch(78% 0.109 212), transparent 85%), linear-gradient(120deg, oklch(87% 0.070 250), oklch(75% 0.109 292))",
  emma:
    "radial-gradient(circle closest-side, transparent 85%, oklch(64% 0.101 258) 96%, oklch(56% 0.109 264) 100%), radial-gradient(ellipse 40% 30% at 32% 24%, oklch(97% 0.016 230 / 0.9), transparent 70%), radial-gradient(ellipse 62% 68% at 84% 50%, oklch(83% 0.109 56), transparent 74%), radial-gradient(ellipse 68% 64% at 40% 58%, oklch(69% 0.140 256), transparent 78%), radial-gradient(ellipse 78% 40% at 50% 98%, oklch(81% 0.101 58), transparent 85%), linear-gradient(120deg, oklch(84% 0.078 238), oklch(72% 0.109 260))",
};

export interface Deploy {
  message: string;
  author: string;
  orb: string;
  sha: string;
  when: string;
}

export const INITIAL_DEPLOYS: Deploy[] = [
  { message: "Move session store to the new region", author: "Olivia Bennett", orb: "olivia", sha: "daa66d1", when: "4 min ago" },
  { message: "Add empty state to invoices", author: "Emma Collins", orb: "emma", sha: "3c6ef36", when: "18 min ago" },
  { message: "Bump image optimizer to 2.4", author: "Daniel Kim", orb: "daniel", sha: "9e3779b", when: "1 hr ago" },
];

export const SHIPPED_DEPLOY: Deploy = {
  message: "Cache product images at the edge",
  author: "Marcus Johnson",
  orb: "marcus",
  sha: "78dde6c",
  when: "Just now",
};

export interface Comment {
  author: string;
  orb: string;
  when: string;
  text: string;
}

export const COMMENTS: Comment[] = [
  { author: "Jasmine Brooks", orb: "jasmine", when: "9 min ago", text: "Tighten the hero spacing on mobile, it crowds the fold." },
  { author: "Marcus Johnson", orb: "marcus", when: "6 min ago", text: "Checkout button matches the new radius now. Looks right." },
  { author: "Chloe Nguyen", orb: "chloe", when: "2 min ago", text: "Conversion event fires once per order. Verified here." },
];

export const STACK = ["jasmine", "marcus", "chloe", "daniel"];

/** Deploy tick bars (px heights in a 34px track), last bar is the live one. */
export const TICKS = [14.8, 26, 16.4, 27.6, 18, 29.2, 19.6, 10, 21.2, 11.6, 22.8, 13.2, 24.4, 14.8, 26, 16.4, 27.6, 18];

/** Latency sparkline stream, y in a 320x84 viewBox. Hover shifts the window. */
export const SPARK_SEED = [
  53.9, 40.3, 57.7, 55.6, 59.0, 39.0, 33.5, 37.3, 39.0, 40.7, 29.3, 47.1, 50.5, 66.7, 46.7, 50.5, 42.4, 51.8, 37.8,
  29.3, 29.7, 39.5, 53.5, 43.7, 51.8, 47.5, 38.6, 44.9, 58.3, 49.6, 35.2, 42.0, 55.1, 48.8, 31.9, 45.4, 52.6, 40.1,
  60.2, 46.3,
];

export interface RangeDef {
  id: string;
  label: string;
  p95: number;
  p50: number;
  errors: string;
  axis: [string, string, string];
  series: number[];
}

/** Chart series are y values in a 640x200 viewBox (lower = slower). */
const CHART_24H = [
  164.0, 131.5, 131.5, 114.0, 131.5, 117.5, 83.4, 79.8, 83.4, 131.5, 111.4, 130.7, 112.3, 161.3, 138.6, 128.9, 86.0,
  95.6, 106.1, 97.4, 94.7, 86.9, 141.2, 139.4, 156.1, 107.0, 132.4, 115.8, 123.7, 78.1, 76.3, 96.5,
];

function deriveSeries(seed: number[], lift: number, phase: number): number[] {
  return seed.map((y, i) => {
    const wobble = Math.sin((i + phase) * 1.7) * 9 + Math.cos((i + phase) * 0.6) * 6;
    return Math.min(178, Math.max(34, y - lift + wobble));
  });
}

export const RANGES: RangeDef[] = [
  { id: "24h", label: "24h", p95: 170, p50: 127, errors: "0.02%", axis: ["12 AM", "12 PM", "Now"], series: CHART_24H },
  { id: "7d", label: "7d", p95: 205, p50: 154, errors: "0.04%", axis: ["Sep 16", "Sep 20", "Now"], series: deriveSeries(CHART_24H, 26, 3) },
  { id: "30d", label: "30d", p95: 171, p50: 140, errors: "0.03%", axis: ["Aug 24", "Sep 8", "Now"], series: deriveSeries(CHART_24H, 8, 7) },
];

export const ROLLOUTS = [5, 25, 100];
export const VISITORS_PER_PERCENT = 482;
