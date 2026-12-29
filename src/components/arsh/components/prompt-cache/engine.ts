import type {
  PromptCacheModel,
  PromptCacheRequest,
  PromptCacheResult,
  PromptCacheSegment,
} from "./types";

export const DEFAULT_SEGMENTS: PromptCacheSegment[] = [
  { id: "tools", label: "Tools", tokens: 3_800 },
  { id: "system", label: "System prompt", tokens: 2_400 },
  { id: "documents", label: "Documents", tokens: 36_200 },
  { id: "conversation", label: "Conversation", tokens: 6_000 },
];

export const DEFAULT_REQUESTS: PromptCacheRequest[] = [
  { message: "Which refunds are still pending this week?", tokens: 180 },
  { message: "Draft a reply to Northwind about their late refund", tokens: 240, gap: 42 },
  { message: "Summarize ticket 48213 and the attached invoice", tokens: 410, gap: 35 },
  { message: "Which customers asked about SSO in October?", tokens: 150, gap: 51 },
];

export const DEFAULT_MODEL: PromptCacheModel = {
  name: "Claude Sonnet 5.5",
  inputPrice: 2,
  cacheWritePrice: 2.5,
  cacheReadPrice: 0.2,
};

export const SERIES_COLORS = [
  "var(--series-1)",
  "var(--series-2)",
  "var(--series-3)",
  "var(--series-4)",
  "var(--tone-orchid)",
  "var(--tone-rose)",
];

export function segmentColor(segment: PromptCacheSegment, index: number): string {
  return segment.color ?? SERIES_COLORS[index % SERIES_COLORS.length]!;
}

/** Square-root widths so a short message stays visible beside long documents. */
export function sqrtWidths(tokenCounts: number[]): number[] {
  const roots = tokenCounts.map((tokens) => Math.sqrt(Math.max(0, tokens)));
  const total = roots.reduce((sum, root) => sum + root, 0) || 1;
  return roots.map((root) => (root / total) * 100);
}

export function formatTokens(tokens: number): string {
  if (tokens < 1000) return `${Math.round(tokens)}`;
  const kilo = tokens / 1000;
  return `${kilo >= 100 ? Math.round(kilo) : kilo.toFixed(1).replace(/\.0$/, "")}K`;
}

export function formatMoney(value: number, digits = 4): string {
  return `$${value.toFixed(digits)}`;
}

export function formatClock(seconds: number): string {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export function formatDuration(seconds: number): string {
  if (seconds % 60 === 0) {
    const minutes = seconds / 60;
    return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  }
  return `${seconds} seconds`;
}

export interface OutcomeInput {
  index: number;
  time: number;
  segments: PromptCacheSegment[];
  request: PromptCacheRequest;
  model: PromptCacheModel;
  cacheAlive: boolean;
  changedSegmentId: string | null;
  firstToken: (tokens: { processed: number; cached: number }) => number;
}

export function computeOutcome(input: OutcomeInput): PromptCacheResult {
  const { segments, request, model } = input;
  const prefixTokens = segments.reduce((sum, segment) => sum + segment.tokens, 0);
  const breakIndex =
    input.cacheAlive && input.changedSegmentId
      ? segments.findIndex((segment) => segment.id === input.changedSegmentId)
      : -1;
  const changed = breakIndex > 0;
  const cachedTokens = !input.cacheAlive
    ? 0
    : changed
      ? segments.slice(0, breakIndex).reduce((sum, segment) => sum + segment.tokens, 0)
      : prefixTokens;
  const writtenTokens = prefixTokens - cachedTokens;
  const processedTokens = writtenTokens + request.tokens;
  const perMillion = (tokens: number, price: number) => (tokens * price) / 1_000_000;
  const cost =
    perMillion(cachedTokens, model.cacheReadPrice) +
    perMillion(writtenTokens, model.cacheWritePrice) +
    perMillion(request.tokens, model.inputPrice);
  const uncachedCost = perMillion(prefixTokens + request.tokens, model.inputPrice);
  return {
    index: input.index,
    time: input.time,
    kind: cachedTokens === 0 ? "write" : changed ? "partial" : "hit",
    breakAt: changed ? segments[breakIndex]!.id : null,
    cachedTokens,
    writtenTokens,
    processedTokens,
    cost,
    uncachedCost,
    firstToken: input.firstToken({ processed: processedTokens, cached: cachedTokens }),
    uncachedFirstToken: input.firstToken({ processed: prefixTokens + request.tokens, cached: 0 }),
    changed,
    cold: !input.cacheAlive,
    message: request.message,
  };
}

export interface Summary {
  cost: number;
  uncachedCost: number;
  /** Signed percent: positive means cheaper than uncached. */
  savedPercent: number | null;
  speedup: number | null;
  hitFirstToken: number | null;
  hitUncachedFirstToken: number | null;
}

export function summarize(results: PromptCacheResult[]): Summary {
  const cost = results.reduce((sum, result) => sum + result.cost, 0);
  const uncachedCost = results.reduce((sum, result) => sum + result.uncachedCost, 0);
  const hits = results.filter((result) => result.kind === "hit");
  const hitFirstToken = hits.length
    ? hits.reduce((sum, result) => sum + result.firstToken, 0) / hits.length
    : null;
  const hitUncachedFirstToken = hits.length
    ? hits.reduce((sum, result) => sum + result.uncachedFirstToken, 0) / hits.length
    : null;
  return {
    cost,
    uncachedCost,
    savedPercent: results.length ? (1 - cost / uncachedCost) * 100 : null,
    speedup:
      hitFirstToken && hitUncachedFirstToken ? hitUncachedFirstToken / hitFirstToken : null,
    hitFirstToken,
    hitUncachedFirstToken,
  };
}

export function runningCaption(
  result: PromptCacheResult,
  segments: PromptCacheSegment[],
  prefixTokens: number,
): string {
  const label = `Request ${result.index + 1}`;
  if (result.kind === "write") {
    return `${label} processes all ${formatTokens(prefixTokens + (result.processedTokens - prefixTokens))} tokens and caches the prefix.`;
  }
  if (result.kind === "partial") {
    const segment = segments.find((item) => item.id === result.breakAt);
    return `${label} matches the cache only up to the ${segment?.label.toLowerCase() ?? "changed segment"}.`;
  }
  return `${label} reads the prefix from the cache.`;
}

export function resultCaption(
  result: PromptCacheResult,
  segments: PromptCacheSegment[],
  ttl: number,
): string {
  if (result.kind === "write") {
    return `Cached the prefix for ${formatDuration(ttl)} at 1.25x the input price.`;
  }
  if (result.kind === "partial") {
    const segment = segments.find((item) => item.id === result.breakAt);
    return `Reused ${formatTokens(result.cachedTokens)} tokens and reprocessed ${formatTokens(result.writtenTokens)} from the ${segment?.label.toLowerCase() ?? "changed segment"} onward.`;
  }
  return `Read ${formatTokens(result.cachedTokens)} tokens at 0.1x the price and processed ${result.processedTokens} new tokens.`;
}
