import type { BudgetVarianceLabels } from "./types";

export function formatAmount(value: number, currency: string): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${currency}${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${currency}${(abs / 1_000).toFixed(1)}k`;
  return `${currency}${Math.round(abs).toLocaleString("en-US")}`;
}

export type VarianceKind = "over" | "under" | "onPlan";

export function varianceKind(actual: number, budget: number, threshold: number): VarianceKind {
  if (budget === 0 || Math.abs(actual - budget) / Math.abs(budget) < threshold) return "onPlan";
  return actual > budget ? "over" : "under";
}

export function formatVarianceAmount(value: number, currency: string): string {
  const sign = value < 0 ? "−" : "+";
  return `${sign}${formatAmount(value, currency)}`;
}

export function formatVarianceShare(
  actual: number,
  budget: number,
  kind: VarianceKind,
  labels: BudgetVarianceLabels,
): string {
  const share = budget === 0 ? 0 : ((actual - budget) / budget) * 100;
  const sign = share < 0 ? "−" : "+";
  const word = kind === "over" ? labels.over : kind === "under" ? labels.under : labels.onPlan;
  return `${sign}${Math.abs(share).toFixed(1)}% ${word}`;
}

export function sentence(
  name: string,
  actual: number,
  budget: number,
  phrase: string,
  currency: string,
  threshold: number,
  labels: BudgetVarianceLabels,
): string {
  const kind = varianceKind(actual, budget, threshold);
  const head = `${name}: ${formatAmount(actual, currency)} ${labels.spentOf} ${formatAmount(budget, currency)} ${phrase}`;
  if (kind === "onPlan") return `${head}, ${labels.onPlan}.`;
  const diff = Math.abs(actual - budget);
  const share = budget === 0 ? 0 : Math.abs(((actual - budget) / budget) * 100);
  const budgetWord = kind === "over" ? labels.overBudget : labels.underBudget;
  const verdict = kind === "over" ? labels.unfavorable : labels.favorable;
  return `${head}, ${formatAmount(diff, currency)} ${budgetWord}, ${share.toFixed(1)}%, ${verdict}.`;
}
