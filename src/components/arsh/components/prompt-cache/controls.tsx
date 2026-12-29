"use client";
import { useEffect, useRef, type ReactNode } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { animate, useReducedMotion } from "motion/react";
import { formatMoney, type Summary } from "./engine";
import type { PromptCacheLabels } from "./types";
export function RollingValue({
  value,
  from,
  format,
  className,
}: {
  value: number | null;
  from?: number;
  format: (value: number) => string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(from ?? value ?? 0);
  const reduced = useReducedMotion();
  useEffect(() => {
    const node = ref.current;
    if (!node || value === null) return;
    const from = shown.current;
    if (reduced || from === value) {
      shown.current = value;
      node.textContent = format(value);
      return;
    }
    const controls = animate(from, value, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        shown.current = latest;
        node.textContent = format(latest);
      },
      onComplete: () => {
        shown.current = value;
        node.textContent = format(value);
      },
    });
    return () => controls.stop();
  }, [value, format, reduced]);
  if (value === null) return <span className={className}>–</span>;
  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
}
export function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className="grid size-8 place-items-center rounded-[13px] border border-border bg-surface text-foreground transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          {children}
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          sideOffset={6}
          className="z-50 rounded-md bg-foreground px-2 py-1 text-xs text-background shadow-floating"
        >
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function SummaryStats({ summary, labels }: { summary: Summary; labels: PromptCacheLabels }) {
  const saved = summary.savedPercent;
  return (
          <div className="grid grid-cols-2 gap-5">
            <div className="w-48 @max-[480px]:w-auto">
              <RollingValue
                value={saved === null ? null : Math.abs(Math.round(saved))}
                format={(value) => `${Math.round(value)}%`}
                className={`block text-lg leading-[21.6px] font-medium tabular-nums ${saved === null ? "text-muted" : ""}`}
              />
              <p className="text-[13px] leading-[18.8px] text-secondary">
                {saved !== null && saved < 0 ? labels.higherInputCost : labels.lowerInputCost}
              </p>
              <p className="text-xs leading-[17.4px] text-muted">
                {saved === null ? labels.noRequestsYet : (
                  <bdi dir="ltr">{formatMoney(summary.cost)} vs {formatMoney(summary.uncachedCost)} {labels.uncached}</bdi>
                )}
              </p>
            </div>
            <div className="w-48 @max-[480px]:w-auto">
              <RollingValue
                value={summary.speedup}
                format={(value) => `${value.toFixed(1)}x`}
                className={`block text-lg leading-[21.6px] font-medium tabular-nums ${summary.speedup === null ? "text-muted" : ""}`}
              />
              <p className="text-[13px] leading-[18.8px] text-secondary">{labels.fasterFirstToken}</p>
              <p className="text-xs leading-[17.4px] text-muted">
                {summary.speedup === null ? labels.noCacheHitsYet : (
                  <bdi dir="ltr">
                    {summary.hitFirstToken!.toFixed(2)}s vs {summary.hitUncachedFirstToken!.toFixed(2)}s {labels.onCacheHits}
                  </bdi>
                )}
              </p>
            </div>
          </div>  );
}
