import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, RotateCw } from "lucide-react";
import { cn } from "./cn";
import { motionTokens } from "./motion";
import { ACCENT_BG, ACCENT_TEXT } from "./balance";
import { formatCredits } from "./rolling";
import { rovingKey } from "./controls";
import type { CreditTopupLabels } from "./types";

export function AutoTopup({
  enabled,
  threshold,
  thresholds,
  labels,
  onToggle,
  onThreshold,
}: {
  enabled: boolean;
  threshold: number;
  thresholds: number[];
  labels: CreditTopupLabels;
  onToggle: (enabled: boolean) => void;
  onThreshold: (threshold: number) => void;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduced = useReducedMotion();
  return (
    <>
      <div className="flex h-[38px] items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-[13px] leading-[18.2px] font-medium text-foreground">
            <RotateCw size={16} strokeWidth={1.5} className="shrink-0 text-secondary" aria-hidden="true" />
            {labels.autoTopup}
          </p>
          <p className="text-xs leading-[16.8px] text-muted">{labels.autoTopupNote}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label={labels.autoTopup}
          onClick={() => onToggle(!enabled)}
          className="flex h-[38px] w-[42px] shrink-0 items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span
            className={cn(
              "flex h-6 w-[42px] items-center rounded-full transition-colors duration-200",
              enabled ? ACCENT_BG : "bg-[var(--control-track)]",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "ms-[3px] size-[18px] rounded-full bg-[var(--control-thumb)] shadow-[0_0_0_0.5px_color-mix(in_oklab,var(--foreground)_7%,transparent),0_1px_2px_color-mix(in_oklab,var(--foreground)_14%,transparent),0_2px_6px_color-mix(in_oklab,var(--foreground)_6%,transparent)] transition-transform duration-200",
                enabled && "translate-x-[18px] rtl:-translate-x-[18px]",
              )}
            />
          </span>
        </button>
      </div>
      <div className="flex h-9 items-center justify-between gap-3">
        <span
          className={cn(
            "inline-flex items-center gap-2 text-xs leading-[16.8px] text-muted transition-opacity duration-200",
            !enabled && "opacity-60",
          )}
        >
          <ArrowDown size={16} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
          {labels.refillBelow}
        </span>
        <div
          role="radiogroup"
          aria-label={labels.refillBelow}
          className="flex rounded-[14px] border border-border bg-surface-muted p-[2px]"
        >
          {thresholds.map((value, i) => {
            const selected = threshold === value;
            return (
              <button
                key={value}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => onThreshold(value)}
                onKeyDown={(e) =>
                  rovingKey(e, i, thresholds.length, (j) => onThreshold(thresholds[j] ?? value), refs.current)
                }
                className={cn(
                  "relative h-[26px] w-12 rounded-[11px] text-xs leading-[16.8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  selected ? ACCENT_TEXT : "text-secondary",
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="credit-threshold-pill"
                    aria-hidden="true"
                    transition={reduced ? { duration: 0 } : { duration: 0.24, ease: motionTokens.ease.standard }}
                    className="absolute inset-0 rounded-[11px] bg-[color-mix(in_oklab,var(--accent)_7%,transparent)]"
                  />
                )}
                <span dir="ltr" className="relative">
                  {formatCredits(value)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
