import type { ReactNode } from "react";

/** One model in the comparison, priced in US dollars per 1M tokens. */
export interface LlmModelPrice {
  id: string;
  name: string;
  provider: string;
  /** Optional 16px brand mark shown beside the name. */
  mark?: ReactNode;
  /** Input price per 1M tokens. */
  input: number;
  /** Cache-read price per 1M tokens; without it cached tokens bill at the input price. */
  cachedInput?: number;
  /** Output price per 1M tokens. */
  output: number;
}

/** The workload being priced. */
export interface LlmUsage {
  inputTokens: number;
  outputTokens: number;
  requestsPerDay: number;
  cached: boolean;
}

/** A workload shortcut shown in the segmented control. */
export interface LlmUsagePreset {
  id: string;
  label: string;
  usage: LlmUsage;
}

/** Monthly dollars by part, plus the per-request figure. */
export interface LlmCost {
  input: number;
  cachedInput: number;
  output: number;
  total: number;
  perRequest: number;
}

export interface LlmCostCalculatorProps {
  /** Models to compare; an empty array shows the empty state. */
  models?: LlmModelPrice[];
  /** Controlled workload; pair with onUsageChange. */
  usage?: LlmUsage;
  /** Starting workload when uncontrolled (the RAG preset). */
  defaultUsage?: LlmUsage;
  onUsageChange?: (usage: LlmUsage) => void;
  /** Controlled id of the selected model; pair with onSelectedChange. */
  selected?: string;
  /** Starting selection when uncontrolled (the second model). */
  defaultSelected?: string;
  onSelectedChange?: (id: string, model: LlmModelPrice) => void;
  /** Workload shortcuts, or false to hide the row. */
  presets?: LlmUsagePreset[] | false;
  /** Share of input billed at the cached rate while Cached input is on, 0 to 1. */
  cacheHitRate?: number;
  daysPerMonth?: number;
  /** Placeholder rows with the list geometry; controls disabled. */
  loading?: boolean;
  /** Reason shown in the "Prices did not load" state in place of the list. */
  error?: string;
  onRetry?: () => void;
  title?: string;
  description?: string;
  note?: string;
  className?: string;
}
