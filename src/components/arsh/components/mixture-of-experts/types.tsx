import type { CSSProperties, ReactNode } from "react";
import {
  CalendarDays,
  CodeXml,
  Hash,
  Quote,
  Sigma,
  SpellCheck,
  User,
  Zap,
} from "lucide-react";

export interface MixtureOfExpertsToken {
  text: string;
  /** Gate weights, one per expert in expert order. Normalized to sum to 1. */
  scores?: number[];
}

export interface MixtureOfExpertsExpert {
  name: string;
  /** Short description shown while the expert is inspected. */
  handles?: string;
  /** 14px glyph shown on narrow cards instead of the name. */
  icon?: ReactNode;
}

export interface MixtureOfExpertsRoute {
  index: number;
  token: string;
  /** Normalized gate scores in expert order. */
  scores: number[];
  /** Chosen expert indices, best first (dropped experts included). */
  experts: number[];
  /** Weights renormalized over the top k, aligned with `experts`. */
  weights: number[];
  /** Chosen experts skipped because they were at capacity. */
  dropped: number[];
}

export interface MixtureOfExpertsProps {
  tokens?: MixtureOfExpertsToken[];
  experts?: MixtureOfExpertsExpert[];
  topK?: 1 | 2;
  defaultTopK?: 1 | 2;
  onTopKChange?: (topK: 1 | 2) => void;
  parameters?: { total: number; shared: number; perExpert: number };
  capacityFactor?: number;
  speed?: number;
  paused?: boolean;
  defaultPaused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  loop?: boolean;
  onRoute?: (route: MixtureOfExpertsRoute) => void;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

const glyph = (Icon: typeof Hash) => <Icon size={14} strokeWidth={1.5} aria-hidden />;

export const DEFAULT_EXPERTS: MixtureOfExpertsExpert[] = [
  { name: "Code", handles: "commands, identifiers and keywords", icon: glyph(CodeXml) },
  { name: "Numbers", handles: "digits, amounts and counts", icon: glyph(Hash) },
  { name: "Punctuation", handles: "commas, periods and brackets", icon: glyph(Quote) },
  { name: "Names", handles: "people, products and places", icon: glyph(User) },
  { name: "Grammar", handles: "short words such as on, then and the", icon: glyph(SpellCheck) },
  { name: "Verbs", handles: "actions and tense", icon: glyph(Zap) },
  { name: "Dates", handles: "months, days and times", icon: glyph(CalendarDays) },
  { name: "Symbols", handles: "currency, units and math signs", icon: glyph(Sigma) },
];

/** Hand-tuned sample sentence; scores are gate percentages in expert order. */
export const DEFAULT_TOKENS: MixtureOfExpertsToken[] = [
  { text: "Maya", scores: [4, 7, 6, 46, 8, 21, 3, 5] },
  { text: "paid", scores: [3, 6, 5, 8, 7, 42, 9, 20] },
  { text: "$", scores: [4, 24, 5, 2, 6, 4, 3, 51] },
  { text: "1", scores: [8, 48, 6, 4, 4, 8, 3, 19] },
  { text: ",", scores: [6, 22, 44, 7, 3, 5, 8, 4] },
  { text: "240", scores: [5, 53, 17, 3, 8, 4, 4, 6] },
  { text: "on", scores: [8, 6, 3, 7, 39, 9, 23, 4] },
  { text: "Oct", scores: [3, 6, 8, 20, 6, 3, 47, 7] },
  { text: "21", scores: [7, 29, 3, 6, 4, 7, 41, 3] },
  { text: ",", scores: [6, 3, 50, 7, 18, 5, 7, 4] },
  { text: "then", scores: [3, 7, 8, 5, 43, 21, 5, 8] },
  { text: "ran", scores: [24, 5, 6, 3, 4, 40, 10, 7] },
  { text: "npm", scores: [55, 4, 4, 18, 3, 6, 6, 5] },
  { text: "test", scores: [45, 6, 3, 5, 7, 26, 5, 3] },
  { text: ".", scores: [6, 3, 49, 4, 20, 6, 5, 7] },
];

export interface PlannedRoute extends MixtureOfExpertsRoute {
  /** Experts that actually process the token (chosen minus dropped). */
  active: number[];
  /** Cumulative expert loads after this token. */
  loadsAfter: number[];
  routesAfter: number;
  balanceAfter: number;
}

export interface Plan {
  routes: PlannedRoute[];
  capacity: number;
  finalLoads: number[];
  totalRoutes: number;
  droppedCount: number;
}

/** Stable sample scores for tokens that arrive without any. */
function derivedScores(text: string, count: number): number[] {
  let seed = 2166136261;
  for (const ch of text) seed = Math.imul(seed ^ ch.codePointAt(0)!, 16777619);
  const raw = Array.from({ length: count }, (_, i) => {
    seed = Math.imul(seed ^ (seed >>> 13) ^ (i + 1) * 97, 16777619);
    return 2 + ((seed >>> 8) % 40) / 4;
  });
  const peak = Math.abs(seed) % count;
  raw[peak] = (raw[peak] ?? 0) + 34;
  return raw;
}

export function normalizeScores(
  token: MixtureOfExpertsToken,
  expertCount: number,
): number[] {
  const raw =
    token.scores && token.scores.length > 0
      ? Array.from({ length: expertCount }, (_, i) =>
          Math.max(0, token.scores?.[i] ?? 0),
        )
      : derivedScores(token.text, expertCount);
  const sum = raw.reduce((a, b) => a + b, 0) || 1;
  return raw.map((v) => v / sum);
}

/** Load balance: how far the busiest expert sits above an even share. */
export function loadBalance(loads: number[], routes: number): number {
  if (routes === 0) return 0;
  const avg = routes / loads.length;
  const max = Math.max(...loads);
  return Math.round((100 * (routes - max)) / (routes - avg));
}

export function planRoutes(
  tokens: MixtureOfExpertsToken[],
  expertCount: number,
  topK: 1 | 2,
  capacityFactor: number,
): Plan {
  const capacity =
    capacityFactor === Infinity
      ? Infinity
      : Math.max(1, Math.ceil((capacityFactor * tokens.length * topK) / expertCount));
  const loads = Array.from({ length: expertCount }, () => 0);
  let routes = 0;
  let droppedCount = 0;
  const planned = tokens.map((token, index) => {
    const scores = normalizeScores(token, expertCount);
    const chosen = scores
      .map((score, i) => ({ score, i }))
      .sort((a, b) => b.score - a.score || a.i - b.i)
      .slice(0, Math.min(topK, expertCount))
      .map((entry) => entry.i);
    const weightSum = chosen.reduce((a, i) => a + (scores[i] ?? 0), 0) || 1;
    const dropped = chosen.filter((i) => (loads[i] ?? 0) >= capacity);
    const active = chosen.filter((i) => !dropped.includes(i));
    for (const i of active) {
      loads[i] = (loads[i] ?? 0) + 1;
      routes += 1;
    }
    droppedCount += dropped.length;
    return {
      index,
      token: token.text,
      scores,
      experts: chosen,
      weights: chosen.map((i) => (scores[i] ?? 0) / weightSum),
      dropped,
      active,
      loadsAfter: [...loads],
      routesAfter: routes,
      balanceAfter: loadBalance(loads, routes),
    };
  });
  return { routes: planned, capacity, finalLoads: [...loads], totalRoutes: routes, droppedCount };
}
