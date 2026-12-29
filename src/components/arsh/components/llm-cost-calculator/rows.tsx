import { forwardRef } from "react";
import type { KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CircleAlert, RotateCcw } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { formatMonthly } from "./cost";
import { CountUp } from "./rolling";
import type { LlmCost, LlmModelPrice } from "./types";

export interface RankedModel {
  model: LlmModelPrice;
  cost: LlmCost;
  rank: number;
}

const ROW_GRID =
  "grid grid-cols-[16px_minmax(0,160px)_1fr_88px] items-center gap-x-3 px-2 " +
  "@max-[520px]:grid-cols-[16px_minmax(0,1fr)_auto] @max-[520px]:grid-rows-[auto_auto] " +
  "@max-[520px]:gap-y-[6px] @max-[520px]:py-2";

export const ModelRow = forwardRef<
  HTMLButtonElement,
  {
    ranked: RankedModel;
    total: number;
    share: number;
    selected: boolean;
    rowHeight: number;
    onSelect: () => void;
    onKeyDown: (event: KeyboardEvent) => void;
  }
>(function ModelRow({ ranked, total, share, selected, rowHeight, onSelect, onKeyDown }, ref) {
  const reduced = useReducedMotion();
  const { model, cost, rank } = ranked;
  return (
    <motion.button
      ref={ref}
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={`${model.name}, ${model.provider}, rank ${rank + 1} of ${total}, ${formatMonthly(cost.total)} per month`}
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      initial={false}
      animate={{ y: rank * rowHeight }}
      transition={pickTransition(
        reduced,
        { type: "spring", stiffness: 420, damping: 42, mass: 1 },
        motionTokens.reduced.instant,
      )}
      style={{ height: rowHeight }}
      className={`absolute inset-x-0 top-0 w-full cursor-pointer rounded-[14px] text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${ROW_GRID} ${
        selected
          ? "bg-[color-mix(in_oklab,var(--accent)_7%,transparent)]"
          : "hover:bg-foreground/[0.03]"
      }`}
    >
      <span className="flex size-4 items-center justify-center" aria-hidden="true">
        {model.mark}
      </span>
      <span className="truncate text-[13px] font-medium">
        <bdi>{model.name}</bdi>
      </span>
      <span
        aria-hidden="true"
        className="relative h-1.5 overflow-hidden rounded-full bg-foreground/[0.06] @max-[520px]:col-span-full @max-[520px]:row-start-2"
      >
        <motion.span
          initial={false}
          animate={{ width: `${Math.max(share * 100, share > 0 ? 1.5 : 0)}%` }}
          transition={pickTransition(
            reduced,
            { type: "spring", stiffness: 420, damping: 42, mass: 1 },
            motionTokens.reduced.instant,
          )}
          className={`absolute inset-y-0 start-0 rounded-full ${
            selected ? "bg-[var(--llm-accent)]" : "bg-foreground/25"
          }`}
        />
      </span>
      <CountUp
        value={cost.total}
        format={formatMonthly}
        className={`text-end text-[13px] tabular-nums @max-[520px]:col-start-3 @max-[520px]:row-start-1 ${
          selected ? "font-medium text-foreground" : "text-secondary"
        }`}
      />
    </motion.button>
  );
});

const SKELETON_NAME_WIDTHS = [104, 128, 116, 120, 92, 132, 112, 104];

export function LoadingRows({ count, rowHeight }: { count: number; rowHeight: number }) {
  return (
    <div aria-hidden="true" className="motion-safe:animate-pulse">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} style={{ height: rowHeight }} className={ROW_GRID}>
          <span className="size-4 rounded-full bg-foreground/10" />
          <span
            className="h-2.5 rounded-full bg-foreground/10"
            style={{ width: SKELETON_NAME_WIDTHS[index % SKELETON_NAME_WIDTHS.length] }}
          />
          <span className="h-1.5 rounded-full bg-foreground/[0.06] @max-[520px]:col-span-full @max-[520px]:row-start-2" />
          <span className="h-2.5 w-14 justify-self-end rounded-full bg-foreground/10 @max-[520px]:col-start-3 @max-[520px]:row-start-1" />
        </div>
      ))}
    </div>
  );
}

export function ListMessage({
  kind,
  reason,
  onRetry,
}: {
  kind: "error" | "empty";
  reason?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1.5 text-center">
      {kind === "error" ? (
        <>
          <p className="flex items-center gap-1.5 text-[13px] font-medium">
            <CircleAlert size={15} className="text-tone-rose" aria-hidden="true" />
            Prices did not load
          </p>
          {reason && <p className="text-xs text-muted">{reason}</p>}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border px-3.5 text-[13px] font-medium transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <RotateCcw size={14} aria-hidden="true" />
              Try again
            </button>
          )}
        </>
      ) : (
        <>
          <p className="text-[13px] font-medium">No models to compare</p>
          <p className="text-xs text-muted">
            Add models with input and output prices to rank them.
          </p>
        </>
      )}
    </div>
  );
}
