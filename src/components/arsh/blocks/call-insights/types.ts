import type { ReactNode } from "react";

export type MomentType = "pricing" | "competitor" | "objection";
export type RiskLevel = "low" | "medium" | "high";

export interface CallDetails {
  title: string;
  company: string;
  /** 20px mark, currentColor. */
  logo?: ReactNode;
  platform?: string;
  /** 14px platform mark. */
  platformMark?: ReactNode;
  date: string;
  /** Call length in seconds. */
  duration: number;
}

export interface CallSpeaker {
  id: string;
  name: string;
  title?: string;
  avatar?: ReactNode;
  side: "internal" | "external";
  /** Talk share on any scale; normalised to 100. */
  talk: number;
}

export interface CallMoment {
  id: string;
  type: MomentType;
  /** Seconds into the call. */
  at: number;
  speakerId: string;
  quote: string;
  /** Clip length in seconds. */
  clip: number;
}

export interface CallNextStep {
  id: string;
  label: string;
  ownerId: string;
  due: string;
  done?: boolean;
  /** Default true: while open, the step keeps the deal at risk. */
  risk?: boolean;
}

export interface CallInsightsProps {
  call?: CallDetails;
  speakers?: CallSpeaker[];
  moments?: CallMoment[];
  summary?: string;
  summaryModel?: string;
  nextSteps?: CallNextStep[];
  risk?: RiskLevel;
  autoPlay?: boolean;
  defaultMomentId?: string;
  loadClip?: (moment: CallMoment, signal: AbortSignal) => Promise<void>;
  onMomentChange?: (moment: CallMoment) => void;
  onNextStepChange?: (step: CallNextStep, done: boolean) => void;
  className?: string;
}

/** Risk rule used when `risk` is omitted: 2+ open risk steps high, 1 medium, 0 low. */
export function deriveRisk(
  steps: CallNextStep[],
  done: Record<string, boolean>,
): RiskLevel {
  const open = steps.filter((s) => s.risk !== false && !done[s.id]).length;
  return open >= 2 ? "high" : open === 1 ? "medium" : "low";
}

export function formatClock(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatClip(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}
