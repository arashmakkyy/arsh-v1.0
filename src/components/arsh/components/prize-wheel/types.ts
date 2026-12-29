import type { CSSProperties } from "react";

export interface PrizeSegment {
  id?: string;
  label: string;
  detail?: string;
  code?: string;
  weight?: number;
  featured?: boolean;
}

export interface PrizeWheelLabels {
  spin?: string;
  again?: string;
  done?: string;
  copy?: string;
  copied?: string;
  copyFailed?: string;
  odds?: string;
  hint?: string;
  weak?: string;
}

export interface PrizeWheelProps {
  segments?: PrizeSegment[];
  title?: string;
  description?: string;
  labels?: PrizeWheelLabels;
  pickWinner?: (segments: PrizeSegment[]) => number;
  onResult?: (segment: PrizeSegment, index: number) => void;
  once?: boolean;
  sizing?: "equal" | "weight";
  showOdds?: boolean;
  speed?: number;
  paused?: boolean;
  accent?: string;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export const DEFAULT_SEGMENTS: PrizeSegment[] = [
  { label: "10% off", detail: "Off your first year of Pro", code: "SPIN-10OFF", weight: 30 },
  { label: "Free month", detail: "One month of Pro on us", code: "SPIN-FREEMONTH", weight: 12 },
  { label: "20% off", detail: "Off your first year of Pro", code: "SPIN-20OFF", weight: 18 },
  {
    label: "Lifetime Pro",
    detail: "Pro for life, every future update included",
    code: "SPIN-LIFETIME",
    weight: 1,
    featured: true,
  },
  { label: "15% off", detail: "Off your first year of Pro", code: "SPIN-15OFF", weight: 20 },
  { label: "Extra seat", detail: "One more teammate, free for a year", code: "SPIN-SEAT", weight: 14 },
  { label: "2x credits", detail: "Double referral credit for 90 days", code: "SPIN-2XCREDIT", weight: 3 },
  { label: "Priority help", detail: "Replies within four hours for a year", code: "SPIN-PRIORITY", weight: 2 },
];

export interface ResolvedLabels {
  spin: string;
  again: string;
  done: string;
  copy: string;
  copied: string;
  copyFailed: string;
  odds: string;
  hint: string;
  weak: string;
}

export const DEFAULT_LABELS: ResolvedLabels = {
  spin: "Spin",
  again: "Spin again",
  done: "Claimed",
  copy: "Copy code",
  copied: "Copied",
  copyFailed: "Copy failed",
  odds: "Odds",
  hint: "Flick the wheel, or hold Spin to wind it up.",
  weak: "Too gentle — flick faster, or hold Spin.",
};

export interface Arc {
  start: number;
  end: number;
  mid: number;
  chance: number;
}

export function buildArcs(segments: PrizeSegment[], sizing: "equal" | "weight"): Arc[] {
  const weights = segments.map((s) => Math.max(0, s.weight ?? 1));
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  let cursor = 0;
  return segments.map((_, i) => {
    const chance = (weights[i] ?? 0) / total;
    const span = sizing === "weight" ? chance * 360 : 360 / segments.length;
    const arc = { start: cursor, end: cursor + span, mid: cursor + span / 2, chance };
    cursor += span;
    return arc;
  });
}

export function formatChance(chance: number): string {
  const pct = chance * 100;
  if (pct > 0 && pct < 1) return "<1%";
  const rounded = pct >= 10 ? Math.round(pct) : Math.round(pct * 10) / 10;
  return `${rounded}%`;
}

export function drawWinner(segments: PrizeSegment[]): number {
  const weights = segments.map((s) => Math.max(0, s.weight ?? 1));
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0) return Math.floor(Math.random() * segments.length);
  let roll = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    roll -= weights[i] ?? 0;
    if (roll <= 0) return i;
  }
  return segments.length - 1;
}
