"use client";
import { PencilLine, Split, Zap } from "lucide-react";
import { formatClock, formatMoney, formatTokens } from "./engine";
import { PromptBar, type SegmentState } from "./parts";
import { RollingValue } from "./controls";
import { FLIGHT_FROM } from "./use-story";
import type { DEFAULT_LABELS, PromptCacheResult, PromptCacheSegment } from "./types";

export function RequestRow({
  index, segments, messageTokens, result, previous, pending, progress, labels, barRef,
}: {
  index: number;
  segments: PromptCacheSegment[];
  messageTokens: number;
  result?: PromptCacheResult;
  previous?: PromptCacheResult;
  pending: PromptCacheResult | null;
  progress: number;
  labels: typeof DEFAULT_LABELS;
  barRef: (node: HTMLDivElement | null) => void;
}) {
  const outcome = result ?? pending;
  const breakIndex = outcome?.kind === "partial"
    ? segments.findIndex((segment) => segment.id === outcome.breakAt) : null;
  const states: SegmentState[] = segments.map((_, segmentIndex) => {
    if (result) {
      if (result.kind === "hit") return "cached";
      if (result.kind === "partial" && breakIndex !== null && segmentIndex < breakIndex) return "cached";
      return "processed";
    }
    if (pending) {
      if (pending.kind === "hit") return "hit-sweep";
      if (pending.kind === "partial" && breakIndex !== null && segmentIndex < breakIndex) return "hit-sweep";
      return "sweeping";
    }
    return "pending";
  });
  states.push(result ? "processed" : pending ? "sweeping" : "pending");
  const status = result ? (
    <span className="flex items-center gap-1.5 text-secondary">
      {result.kind === "write" && <PencilLine className="size-3.5 text-(--pc-accent)" strokeWidth={1.5} />}
      {result.kind === "hit" && <Zap className="size-3.5 text-success" strokeWidth={1.5} />}
      {result.kind === "partial" && <Split className="size-3.5 text-warning" strokeWidth={1.5} />}
      {result.kind === "write" ? labels.cacheWriteStatus
        : result.kind === "hit" ? labels.cacheHitStatus : labels.partialHitStatus}
    </span>
  ) : pending ? (
    <span className="text-secondary">{pending.kind === "hit" ? labels.reading : labels.processing}</span>
  ) : null;
  const description = result
    ? `${labels.request} ${index + 1} at ${formatClock(result.time)}${result.message ? `, "${result.message}"` : ""}: ${
        result.kind === "write" ? "cache write" : result.kind === "hit" ? "cache hit" : `partial hit, changed at the ${segments[breakIndex ?? 0]?.label.toLowerCase()}`
      }. ${formatTokens(result.cachedTokens)} tokens read from the cache, ${formatTokens(result.processedTokens)} processed. Input cost ${formatMoney(result.cost)}, first token in ${result.firstToken.toFixed(2)}s.`
    : `${labels.request} ${index + 1}: not sent yet.`;
  const metric = "text-[13px] leading-[18.8px] tabular-nums";
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_59px_56px_59px] gap-x-3 @max-[480px]:grid-cols-3">
      <span className="sr-only">{description}</span>
      <div aria-hidden="true" className="min-w-0 @max-[480px]:col-span-3">
        <div className="flex h-5 items-baseline gap-2">
          <span className={`text-[13px] leading-[18.8px] font-medium ${outcome ? "" : "text-muted"}`}>
            {labels.request} {index + 1}
          </span>
          {outcome && (
            <bdi dir="ltr" className="text-[13px] leading-[18.8px] text-muted tabular-nums">
              {formatClock(outcome.time)}
            </bdi>
          )}
          <span className="ms-auto text-[13px] leading-[18.8px]">{status}</span>
        </div>
        <div className="mt-1.5">
          <PromptBar
            segments={segments}
            messageTokens={messageTokens}
            states={states}
            sweep={pending ? Math.min(1, progress / FLIGHT_FROM) : 1}
            breakIndex={result?.kind === "partial" || (pending?.kind === "partial" && progress > 0.15) ? breakIndex : null}
            barRef={barRef}
          />
        </div>
      </div>
      <span aria-hidden="true" className={`${metric} self-center text-end @max-[480px]:mt-1.5 @max-[480px]:self-auto @max-[480px]:text-start`}>
        <RollingValue value={result?.processedTokens ?? null} from={previous?.processedTokens} format={formatTokens} className={result ? "" : "text-muted"} />
      </span>
      <span aria-hidden="true" className={`${metric} self-center text-end @max-[480px]:mt-1.5 @max-[480px]:self-auto @max-[480px]:text-start`}>
        <RollingValue value={result?.cost ?? null} from={previous?.cost} format={(v) => formatMoney(v)} className={result ? "" : "text-muted"} />
      </span>
      <span aria-hidden="true" className={`${metric} self-center text-end @max-[480px]:mt-1.5 @max-[480px]:self-auto @max-[480px]:text-start`}>
        <RollingValue value={result?.firstToken ?? null} from={previous?.firstToken} format={(v) => `${v.toFixed(2)}s`} className={result ? "" : "text-muted"} />
      </span>
    </li>
  );
}
