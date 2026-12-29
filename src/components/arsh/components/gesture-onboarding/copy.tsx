import type { KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowLeft, Check, Hand, MousePointerClick } from "lucide-react";
import type { GestureKind, GestureStep } from "./types";

const ICONS: Record<GestureKind, typeof ArrowLeft> = {
  swipe: ArrowLeft,
  hold: Hand,
  "double-tap": MousePointerClick,
  pull: ArrowDown,
};

export interface CopyBlock {
  key: string;
  title: string;
  description?: string;
  prompt: string;
  success: string;
  isDone: boolean;
}

export interface CopyColumnProps {
  steps: GestureStep[];
  copyBlocks: CopyBlock[];
  index: number;
  total: number;
  done: ReadonlySet<string>;
  summary: boolean;
  reduced: boolean;
  stepsLabel: string;
  primaryLabel: string;
  primaryFilled: boolean;
  onGoTo: (index: number) => void;
  onTabKey: (e: KeyboardEvent<HTMLButtonElement>, i: number) => void;
  onPrimary: () => void;
}

export function CopyColumn({
  steps,
  copyBlocks,
  index,
  total,
  done,
  summary,
  reduced,
  stepsLabel,
  primaryLabel,
  primaryFilled,
  onGoTo,
  onTabKey,
  onPrimary,
}: CopyColumnProps) {
  const goTo = onGoTo;
  const tabKey = onTabKey;
  const primary = onPrimary;
  return (
<div className="flex min-w-0 flex-1 flex-col gap-4 px-3 pb-2 pt-4 @min-[600px]:gap-6 @min-[600px]:pb-3 @min-[600px]:pe-5 @min-[600px]:ps-6 @min-[600px]:pt-7">
  <div className="relative min-h-[93px]">
    {copyBlocks.map((b, i) => (
      <motion.div
        key={b.key}
        aria-hidden={i !== index}
        className="absolute inset-x-0 top-0 flex flex-col gap-1.5"
        style={{ pointerEvents: i === index ? "auto" : "none" }}
        animate={{ x: (i - index) * 28, opacity: i === index ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 32 }}
      >
        <h3 className="font-display text-sm font-medium leading-[1.1] text-foreground">
          <bdi>{b.title}</bdi>
        </h3>
        {b.description ? (
          <p className="text-[13px] leading-[1.45] text-secondary">
            <bdi>{b.description}</bdi>
          </p>
        ) : null}
        <p className="relative mt-1 min-h-5 text-[13px] leading-5">
          <AnimatePresence initial={false} mode="wait">
            {b.isDone ? (
              <motion.span
                key="done"
                className="flex items-center gap-1.5 text-foreground"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: reduced ? 0 : 0.22 }}
              >
                <Check
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="size-4 flex-none"
                  style={{ color: "oklch(from var(--tone-green) calc(min(l + 0.02, 0.58)) calc(min(c * 1.375, 0.165)) 150)" }}
                />
                <bdi>{b.success}</bdi>
              </motion.span>
            ) : (
              <motion.span
                key="prompt"
                className="block"
                style={{ color: "var(--go-accent-ink)" }}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: reduced ? 0 : 0.22 }}
              >
                <bdi>{b.prompt}</bdi>
              </motion.span>
            )}
          </AnimatePresence>
        </p>
      </motion.div>
    ))}
  </div>

  <div className="mt-auto flex items-end gap-1.5 @min-[600px]:flex-col @min-[600px]:items-stretch @min-[600px]:gap-5">
    <div
      role="tablist"
      aria-label={stepsLabel}
      className="flex flex-row gap-0 @min-[600px]:flex-col @min-[600px]:gap-0.5"
    >
      {steps.map((s, i) => {
        const Icon = ICONS[s.gesture];
        const isDone = done.has(s.id);
        const isActive = i === index;
        return (
          <button
            key={s.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            aria-label={isDone ? `${s.label}, done` : s.label}
            tabIndex={isActive || (summary && i === total - 1) ? 0 : -1}
            onClick={() => goTo(i)}
            onKeyDown={(e) => tabKey(e, i)}
            className={`flex h-11 w-11 items-center justify-center rounded-[14px] px-1 text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent @min-[600px]:w-full @min-[600px]:justify-start @min-[600px]:gap-3 @min-[600px]:rounded-[10px] @min-[600px]:px-2.5 ${
              isActive ? "@min-[600px]:bg-[color-mix(in_oklab,var(--go-accent)_9%,transparent)]" : ""
            }`}
            style={isActive ? { color: "var(--go-accent-ink)" } : undefined}
          >
            <span
              aria-hidden="true"
              className="block h-2 rounded-full transition-all @min-[600px]:hidden"
              style={{
                width: isActive ? 22 : 8,
                background: isActive ? "var(--go-accent)" : "var(--border-strong)",
                opacity: isActive ? 1 : 0.55,
              }}
            />
            <span className="hidden w-7 flex-none items-center justify-center @min-[600px]:flex">
              {isDone ? (
                <Check aria-hidden="true" strokeWidth={1.5} className="size-4" />
              ) : (
                <Icon aria-hidden="true" strokeWidth={1.5} className="size-4 rtl:-scale-x-100" />
              )}
            </span>
            <span
              className={`sr-only @min-[600px]:not-sr-only ${
                isActive ? "" : isDone ? "text-foreground" : "text-secondary"
              }`}
            >
              <bdi>{s.label}</bdi>
            </span>
          </button>
        );
      })}
    </div>
    <div className="ms-auto flex @min-[600px]:ms-0 @min-[600px]:justify-end">
      <button
        type="button"
        onClick={primary}
        className={`flex h-[38px] w-32 min-w-[104px] items-center justify-center gap-2 rounded-[14px] px-4 text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent @min-[600px]:w-auto ${
          primaryFilled
            ? "text-control-thumb"
            : "border border-border bg-surface text-foreground hover:bg-surface-muted"
        }`}
        style={
          primaryFilled
            ? { background: "var(--go-accent)", border: "1px solid var(--go-accent)" }
            : undefined
        }
      >
        <bdi>{primaryLabel}</bdi>
      </button>
    </div>
  </div>
</div>
  );
}
