import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { AnimatedText, Bullet } from "./bullet";
import {
  formatAmount,
  formatVarianceAmount,
  formatVarianceShare,
  varianceKind,
} from "./format";
import { motionTokens } from "./motion";
import type { BudgetVarianceLabels } from "./types";

export const GRID =
  "grid grid-cols-[minmax(0,1fr)_auto_16px] gap-x-3 @min-[760px]:grid-cols-[minmax(0,1fr)_minmax(0,2.18fr)_84px_84px_112px_16px] @min-[760px]:gap-x-5 @min-[760px]:items-center";

const ACCENT_TEXT =
  "text-accent dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.14,0.72)))_c_h)]";
const OVER_TEXT = "text-[oklch(from_var(--danger)_l_calc(c*1.15)_calc(h+15))]";
const UNDER_TEXT = "text-[oklch(from_var(--success)_l_calc(c*1.3)_calc(h-12))]";

const ORBS: [string, string][] = [
  ["var(--tone-violet)", "var(--tone-orchid)"],
  ["var(--tone-rose)", "var(--tone-teal)"],
  ["var(--tone-sky)", "var(--tone-violet)"],
  ["var(--tone-teal)", "var(--tone-green)"],
  ["var(--tone-orchid)", "var(--tone-sky)"],
];

export function OwnerAvatar({ avatar, index }: { avatar?: string; index: number }) {
  const [a, b] = ORBS[index % ORBS.length] ?? ORBS[0]!;
  return (
    <span aria-hidden="true" className="relative size-6 shrink-0 overflow-hidden rounded-full border border-border bg-surface-muted">
      {avatar ? (
        <img src={avatar} alt="" className="size-full object-cover" />
      ) : (
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle at 32% 26%, color-mix(in oklab, white 62%, transparent) 0%, transparent 46%), radial-gradient(circle at 78% 84%, color-mix(in oklab, ${b} 72%, transparent) 0%, transparent 62%), linear-gradient(140deg, color-mix(in oklab, ${a} 52%, white), color-mix(in oklab, ${b} 68%, white))`,
            boxShadow: "inset 0 0 0 1px color-mix(in oklab, white 34%, transparent), inset -3px -4px 7px color-mix(in oklab, black 20%, transparent)",
          }}
        />
      )}
    </span>
  );
}

export interface RowFigures {
  actual: number;
  budget: number;
}

export function VarianceBlock({
  figures,
  currency,
  threshold,
  labels,
  size,
}: {
  figures: RowFigures;
  currency: string;
  threshold: number;
  labels: BudgetVarianceLabels;
  size: "total" | "department" | "line";
}) {
  const kind = varianceKind(figures.actual, figures.budget, threshold);
  const diff = figures.actual - figures.budget;
  const share = figures.budget === 0 ? 0 : ((figures.actual - figures.budget) / figures.budget) * 100;
  const tight = size === "department";
  return (
    <span className="col-start-2 row-start-1 flex flex-col items-end text-end tabular-nums @min-[760px]:col-auto @min-[760px]:row-auto" dir="ltr">
      <AnimatedText
        value={diff}
        format={(v) => formatVarianceAmount(v, currency)}
        className={`${size === "total" ? "text-sm" : "text-[13px]"} ${tight ? "leading-[1.1]" : "leading-[1.45]"} ${
          kind === "over" ? OVER_TEXT : kind === "under" ? UNDER_TEXT : "text-secondary"
        }`}
      />
      <AnimatedText
        value={share}
        format={(v) =>
          formatVarianceShare(figures.budget + (v / 100) * figures.budget, figures.budget, kind, labels)
        }
        className={`text-xs text-muted ${tight ? "leading-[1.1]" : "leading-[1.45]"}`}
      />
    </span>
  );
}

export function AmountCells({
  figures,
  currency,
  size,
}: {
  figures: RowFigures;
  currency: string;
  size: "total" | "department" | "line";
}) {
  const tight = size === "department";
  const lh = tight ? "leading-[1.1]" : "leading-[1.45]";
  return (
    <>
      <span className={`hidden tabular-nums @min-[760px]:block ${lh} ${size === "total" ? "text-sm" : "text-[13px]"}`} dir="ltr">
        <AnimatedText value={figures.actual} format={(v) => formatAmount(v, currency)} />
      </span>
      <span className={`hidden text-secondary tabular-nums @min-[760px]:block ${lh} text-[13px]`} dir="ltr">
        <AnimatedText value={figures.budget} format={(v) => formatAmount(v, currency)} />
      </span>
    </>
  );
}

export function OfLine({
  figures,
  currency,
  labels,
  tight,
}: {
  figures: RowFigures;
  currency: string;
  labels: BudgetVarianceLabels;
  tight?: boolean;
}) {
  return (
    <span
      className={`block text-xs text-muted tabular-nums ${tight ? "leading-[1.1]" : "leading-[1.45]"}`}
      dir="ltr"
    >
      <AnimatedText value={figures.actual} format={(v) => formatAmount(v, currency)} /> {labels.of}{" "}
      <AnimatedText value={figures.budget} format={(v) => formatAmount(v, currency)} />
    </span>
  );
}

export function ChartCell({
  figures,
  scale,
  ranges,
  size,
}: {
  figures: RowFigures;
  scale: number;
  ranges: [number, number];
  size: "total" | "department" | "line";
}) {
  return (
    <span className="col-span-full row-start-2 block @min-[760px]:col-span-1 @min-[760px]:row-auto">
      <Bullet
        ratio={figures.budget === 0 ? 0 : figures.actual / figures.budget}
        scale={scale}
        ranges={ranges}
        size={size}
      />
    </span>
  );
}

export function Chevron({ open }: { open: boolean }) {
  return (
    <motion.span
      aria-hidden="true"
      animate={{ rotate: open ? 180 : 0 }}
      transition={motionTokens.spring.smooth}
      className={`col-start-3 row-start-1 block size-4 @min-[760px]:col-auto @min-[760px]:row-auto ${open ? ACCENT_TEXT : "text-muted"}`}
    >
      <ChevronDown size={16} />
    </motion.span>
  );
}

export { ACCENT_TEXT, OVER_TEXT };
