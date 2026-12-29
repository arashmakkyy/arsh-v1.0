import type { LlmCost, LlmModelPrice, LlmUsage, LlmUsagePreset } from "./types";

export const INPUT_STOPS = [
  250, 500, 1_000, 2_000, 4_000, 8_000, 16_000, 32_000, 64_000, 128_000, 200_000,
];
export const OUTPUT_STOPS = [100, 250, 500, 1_000, 2_000, 4_000, 8_000, 16_000];
export const REQUEST_STOPS = [
  100, 250, 500, 1_000, 2_500, 5_000, 10_000, 25_000, 50_000, 100_000, 250_000, 500_000,
  1_000_000,
];

export const llmCostPresets: LlmUsagePreset[] = [
  {
    id: "chat",
    label: "Chat",
    usage: { inputTokens: 2_000, outputTokens: 500, requestsPerDay: 10_000, cached: false },
  },
  {
    id: "rag",
    label: "RAG",
    usage: { inputTokens: 16_000, outputTokens: 500, requestsPerDay: 5_000, cached: true },
  },
  {
    id: "agent",
    label: "Agent",
    usage: { inputTokens: 64_000, outputTokens: 2_000, requestsPerDay: 2_500, cached: true },
  },
  {
    id: "batch",
    label: "Batch",
    usage: { inputTokens: 8_000, outputTokens: 250, requestsPerDay: 50_000, cached: false },
  },
];

export const DEFAULT_USAGE: LlmUsage = { ...llmCostPresets[1]!.usage };

/**
 * The arithmetic behind the panel, exported for server code, tests and
 * invoices so an estimate stored with a plan matches what was shown.
 */
export function computeLlmCost(
  model: LlmModelPrice,
  usage: LlmUsage,
  options?: { cacheHitRate?: number; daysPerMonth?: number },
): LlmCost {
  const cacheHitRate = Math.min(1, Math.max(0, options?.cacheHitRate ?? 0.6));
  const daysPerMonth = options?.daysPerMonth ?? 30;
  const requests = usage.requestsPerDay * daysPerMonth;
  const inputMillions = (usage.inputTokens * requests) / 1_000_000;
  const cachedShare = usage.cached ? cacheHitRate : 0;
  const input = inputMillions * (1 - cachedShare) * model.input;
  const cachedInput = inputMillions * cachedShare * (model.cachedInput ?? model.input);
  const output = ((usage.outputTokens * requests) / 1_000_000) * model.output;
  const total = input + cachedInput + output;
  return {
    input,
    cachedInput,
    output,
    total,
    perRequest: requests > 0 ? total / requests : 0,
  };
}

export function sameUsage(a: LlmUsage, b: LlmUsage): boolean {
  return (
    a.inputTokens === b.inputTokens &&
    a.outputTokens === b.outputTokens &&
    a.requestsPerDay === b.requestsPerDay &&
    a.cached === b.cached
  );
}

/** Index of the slider stop nearest a value (log distance, stops are geometric). */
export function nearestStop(stops: number[], value: number): number {
  let best = 0;
  let bestDistance = Infinity;
  stops.forEach((stop, index) => {
    const distance = Math.abs(Math.log(Math.max(1, value)) - Math.log(stop));
    if (distance < bestDistance) {
      bestDistance = distance;
      best = index;
    }
  });
  return best;
}

const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatCount(value: number): string {
  return whole.format(value);
}

/** Headline total: every digit, except the empty/error zero keeps its cents. */
export function formatTotal(value: number): string {
  return value === 0 ? "$0.00" : `$${whole.format(Math.round(value))}`;
}

/** Row cost: compact above $100,000 so the column never overflows. */
export function formatMonthly(value: number): string {
  if (value >= 1_000_000) return `$${trimZero(value / 1_000_000)}M`;
  if (value >= 100_000) return `$${trimZero(value / 1_000)}K`;
  return `$${whole.format(Math.round(value))}`;
}

function trimZero(value: number): string {
  return value.toFixed(1).replace(/\.0$/, "");
}

/** Footer breakdown part. */
export function formatPart(value: number): string {
  return value === 0 ? "$0.00" : `$${whole.format(Math.round(value))}`;
}

export function formatPerRequest(value: number): string {
  if (value >= 1) return `$${value.toFixed(2)}`;
  if (value >= 0.01) return `$${value.toFixed(3)}`;
  return `$${value.toFixed(4)}`;
}

/** Per-1M list price: cents, with a third decimal under ten cents. */
export function formatPrice(value: number): string {
  return `$${value.toFixed(value < 0.1 ? 3 : 2)}`;
}
