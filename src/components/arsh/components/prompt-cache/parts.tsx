"use client";
import type { Ref, RefObject } from "react";
import { formatMoney, segmentColor, sqrtWidths } from "./engine";
import type { PromptCacheLabels, PromptCacheModel, PromptCacheSegment } from "./types";
export const MESSAGE_COLOR = "color-mix(in oklab, var(--foreground) 72%, var(--surface))";
export const cachedFill = (color: string) =>
  `light-dark(color-mix(in oklab, ${color} 26%, var(--surface)), color-mix(in oklab, ${color} 38%, var(--surface)))`;
export const cachedEdge = (color: string) =>
  `inset 0 0 0 1px color-mix(in oklab, ${color} 65%, transparent)`;
export type SegmentState = "pending" | "processed" | "cached" | "sweeping" | "hit-sweep";
/** One prompt bar: prefix segments plus the new message, square-root scaled. */
export function PromptBar({
  segments,
  messageTokens,
  states,
  sweep,
  breakIndex,
  barRef,
}: {
  segments: PromptCacheSegment[];
  messageTokens: number;
  states: SegmentState[];
  /** 0..1 processing sweep across the whole bar. */
  sweep: number;
  breakIndex: number | null;
  barRef?: Ref<HTMLDivElement>;
}) {
  const widths = sqrtWidths([...segments.map((segment) => segment.tokens), messageTokens]);
  let cursor = 0;
  const cells = widths.map((width, index) => {
    const start = cursor;
    cursor += width;
    return { width, start, index };
  });
  return (
    <div ref={barRef} aria-hidden="true" className="relative flex h-2.5 gap-[2px]">
      {cells.map(({ width, start, index }) => {
        const isMessage = index === segments.length;
        const color = isMessage ? MESSAGE_COLOR : segmentColor(segments[index]!, index);
        const state = isMessage ? states[states.length - 1]! : states[index]!;
        const local = Math.max(0, Math.min(1, (sweep * 100 - start) / width));
        return (
          <span
            key={index}
            className="relative h-full overflow-hidden rounded-[3px] bg-surface-muted"
            style={{ width: `calc(${width}% - 2px)` }}
          >
            {state === "processed" && (
              <span className="absolute inset-0" style={{ background: color }} />
            )}
            {state === "cached" && (
              <span
                className="absolute inset-0 rounded-[3px]"
                style={{ background: cachedFill(color), boxShadow: cachedEdge(color) }}
              />
            )}
            {state === "sweeping" && local > 0 && (
              <span
                className="absolute inset-y-0 start-0"
                style={{ width: `${local * 100}%`, background: color }}
              />
            )}
            {state === "hit-sweep" && (
              <>
                <span
                  className="absolute inset-0 rounded-[3px]"
                  style={{ background: cachedFill(color), boxShadow: cachedEdge(color) }}
                />
                {local > 0 && local < 1 && (
                  <span
                    className="absolute inset-y-0 w-1/2"
                    style={{
                      insetInlineStart: `${local * 100 - 25}%`,
                      background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
                      opacity: 0.55,
                    }}
                  />
                )}
              </>
            )}
          </span>
        );
      })}
      {breakIndex !== null && (
        <span
          className="absolute -top-[6px] h-[22px] w-[2.5px] rounded-full bg-warning"
          style={{
            insetInlineStart: `calc(${cells[breakIndex]!.start}% - 2px)`,
          }}
        />
      )}
    </div>
  );
}
export function CacheBox({
  segments,
  cachedCount,
  status,
  showCountdown,
  tokensText,
  model,
  labels,
  ringRef,
  countdownRef,
  boxBarRef,
  reading,
}: {
  segments: PromptCacheSegment[];
  cachedCount: number;
  status: string;
  showCountdown: boolean;
  tokensText: string;
  model: PromptCacheModel;
  labels: PromptCacheLabels;
  ringRef: RefObject<SVGCircleElement | null>;
  countdownRef: RefObject<HTMLSpanElement | null>;
  boxBarRef: RefObject<HTMLDivElement | null>;
  reading: boolean;
}) {
  const widths = sqrtWidths(segments.map((segment) => segment.tokens));
  const prices: [string, number][] = [
    [labels.input, model.inputPrice],
    [labels.cacheWrite, model.cacheWritePrice],
    [labels.cacheRead, model.cacheReadPrice],
  ];
  return (
    <div className="w-48 shrink-0 rounded-xl border border-border p-4 @max-[660px]:w-full">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="relative size-9 shrink-0">
          <svg viewBox="0 0 36 36" className="size-9 -rotate-90 rtl:rotate-90 rtl:-scale-x-100">
            <circle cx="18" cy="18" r="15" fill="none" strokeWidth="3" className="stroke-border" />
            <circle
              ref={ringRef}
              cx="18"
              cy="18"
              r="15"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              className="stroke-accent dark:stroke-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
            />
          </svg>
        </span>
        <span className="min-w-0">
          <span className="block text-[13px] leading-[18.8px] font-medium">{labels.cache}</span>
          <span className="block text-[13px] leading-[18.8px] text-secondary">
            <bdi dir="ltr">{status}</bdi>
            {showCountdown && (
              <>
                {" "}
                <bdi dir="ltr">
                  <span ref={countdownRef} className="tabular-nums" />
                </bdi>
              </>
            )}
          </span>
        </span>
      </div>
      <div ref={boxBarRef} aria-hidden="true" className="mt-4 flex h-2.5 gap-[2px]">
        {segments.map((segment, index) => {
          const color = segmentColor(segment, index);
          const cached = index < cachedCount;
          return (
            <span
              key={segment.id}
              className="relative h-full overflow-hidden rounded-[3px] bg-surface-muted"
              style={{ width: `calc(${widths[index]}% - 2px)` }}
            >
              {cached && (
                <span
                  className="absolute inset-0 rounded-[3px]"
                  style={{ background: cachedFill(color), boxShadow: cachedEdge(color) }}
                />
              )}
              {cached && reading && (
                <span
                  className="absolute inset-0 animate-pulse"
                  style={{ background: color, opacity: 0.35 }}
                />
              )}
            </span>
          );
        })}
      </div>
      <p className="mt-3 text-xs leading-[17.4px] text-secondary">
        <bdi dir="ltr">{tokensText} {labels.tokensCached}</bdi>
      </p>
      <div className="mt-3 border-t border-border-subtle pt-3">
        <dl className="grid gap-1 @max-[660px]:grid-cols-3 @max-[660px]:gap-3">
          {prices.map(([label, price]) => (
            <div
              key={label}
              className="flex items-baseline justify-between gap-2 @max-[660px]:flex-col @max-[660px]:items-start @max-[660px]:gap-0"
            >
              <dt className="text-xs leading-[17.4px] font-medium text-secondary">{label}</dt>
              <dd className="text-xs leading-[17.4px] tabular-nums">
                <bdi dir="ltr">{formatMoney(price, 2)}</bdi>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-1 text-xs leading-[17.4px] text-muted">{labels.perMillion}</p>
      </div>
    </div>
  );
}
