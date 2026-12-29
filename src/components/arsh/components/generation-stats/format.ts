import type { GenerationPricing, GenerationUsage } from "./types";

export const fmtInt = (n: number) => Math.round(n).toLocaleString("en-US");
export const fmtMs = (ms: number) =>
  ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(2)}s`;
export const fmtCost = (usd: number) =>
  usd >= 1 ? `$${usd.toFixed(2)}` : `$${usd.toFixed(4)}`;
export const fmtRate = (perM: number) => `$${perM.toFixed(2)}/M`;

export function costOf(usage: GenerationUsage, pricing?: GenerationPricing) {
  if (usage.costUsd != null) return usage.costUsd;
  if (!pricing) return undefined;
  const input = usage.inputTokens ?? 0;
  const cached = Math.min(usage.cachedTokens ?? 0, input);
  const uncached = Math.max(0, input - cached);
  return (
    (uncached * pricing.input +
      cached * (pricing.cachedInput ?? pricing.input) +
      ((usage.outputTokens ?? 0) + (usage.reasoningTokens ?? 0)) * pricing.output) /
    1_000_000
  );
}

export function speedOf(
  usage: GenerationUsage,
  elapsedMs: number | undefined,
) {
  if (usage.tokensPerSecond != null) return usage.tokensPerSecond;
  const out = usage.outputTokens ?? 0;
  const total = usage.durationMs ?? elapsedMs;
  if (!out || total == null) return undefined;
  const gen = total - (usage.ttftMs ?? 0);
  return gen > 0 ? (out / gen) * 1000 : undefined;
}
