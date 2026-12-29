import type { CSSProperties, ReactNode } from "react";

export type ModelCardView = "details" | "compare";
export type ModelCardModality =
  | "text" | "image" | "pdf" | "audio" | "video" | "tools" | "reasoning";

export interface ModelCardModel {
  id: string;
  name: string;
  provider: string;
  /** Real provider mark (decorative). Rendered large with a halftone dot screen in the header. */
  mark?: ReactNode;
  summary?: string;
  modalities?: ModelCardModality[];
  contextWindow?: number;
  maxOutput?: number;
  /** ISO month such as "2026-03" (shown as Mar 2026); other strings shown as-is. */
  knowledgeCutoff?: string;
  /** Prices per million tokens. */
  pricing?: { input: number; output: number; cachedInput?: number };
  scores?: Record<string, number>;
}

export interface ModelCardBenchmark {
  id: string;
  name: string;
  shortName?: string;
  description?: string;
  max?: number;
  unit?: string;
}

export interface ModelCardLabels {
  compare: string;
  context: string;
  maxOutput: string;
  knowledge: string;
  monthlyVolume: string;
  tokens: string;
  input: string;
  output: string;
  cached: string;
  perMillion: string;
  benchmarks: string;
  sampleData: string;
  copyModelId: string;
  copied: string;
  copyFailed: string;
  notListed: string;
  better: string;
  retry: string;
  loading: string;
  aMonth: string;
  modalities: Record<ModelCardModality, string>;
}

export const DEFAULT_LABELS: ModelCardLabels = {
  compare: "Compare",
  context: "Context",
  maxOutput: "Max output",
  knowledge: "Knowledge",
  monthlyVolume: "Monthly volume",
  tokens: "tokens",
  input: "Input",
  output: "Output",
  cached: "Cached",
  perMillion: "per 1M tokens",
  benchmarks: "Benchmarks",
  sampleData: "Sample data",
  copyModelId: "Copy model id",
  copied: "Copied",
  copyFailed: "Failed",
  notListed: "Not listed",
  better: "better",
  retry: "Retry",
  loading: "Loading model details",
  aMonth: "a month",
  modalities: {
    text: "Text", image: "Image", pdf: "PDF", audio: "Audio",
    video: "Video", tools: "Tools", reasoning: "Reasoning",
  },
};

export interface ModelCardProps {
  model?: ModelCardModel;
  rivals?: ModelCardModel[];
  benchmarks?: ModelCardBenchmark[];
  view?: ModelCardView;
  defaultView?: ModelCardView;
  onViewChange?: (view: ModelCardView) => void;
  compareWith?: string;
  defaultCompareWith?: string;
  onCompareWithChange?: (id: string) => void;
  defaultMonthlyTokens?: number;
  onMonthlyTokensChange?: (tokens: number) => void;
  inputShare?: number;
  currency?: string;
  sample?: boolean;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  onCopyId?: (id: string) => void;
  onSelect?: (model: ModelCardModel) => void;
  selected?: boolean;
  selectLabel?: string;
  labels?: Partial<ModelCardLabels>;
  className?: string;
  style?: CSSProperties;
}

export const MONTHLY_STOPS = [
  1_000_000, 5_000_000, 10_000_000, 25_000_000, 50_000_000,
  100_000_000, 250_000_000, 500_000_000, 1_000_000_000,
];

export function formatTokens(n?: number): string {
  if (n == null) return "—";
  if (n >= 1_000_000_000) return `${trim(n / 1e9)}B`;
  if (n >= 1_000_000) return `${trim(n / 1e6)}M`;
  if (n >= 1_000) return `${trim(n / 1e3)}K`;
  return `${n}`;
}
function trim(v: number): string {
  return Number.isInteger(v) ? `${v}` : v.toFixed(1).replace(/\.0$/, "");
}

export function formatKnowledge(v?: string): string {
  if (!v) return "—";
  const m = /^(\d{4})-(\d{2})$/.exec(v);
  if (!m) return v;
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${months[Number(m[2]) - 1]} ${m[1]}`;
}

export function monthlyCost(model: ModelCardModel, tokens: number, inputShare: number): number {
  if (!model.pricing) return 0;
  const per = tokens / 1_000_000;
  return per * (inputShare * model.pricing.input + (1 - inputShare) * model.pricing.output);
}
