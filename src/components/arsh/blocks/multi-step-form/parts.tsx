import { motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";

export const SUCCESS_INK =
  "text-[oklch(from_var(--success)_calc(l*1.04)_calc(c*1.35)_calc(h-12))]";
export const ACCENT_INK =
  "text-[color:var(--accent)] dark:text-[color:color-mix(in_oklab,var(--accent)_82%,white)]";
const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--surface)]";

export function CheckMark({ size, reduced }: { size: number; reduced: boolean | null }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <motion.path
        d="M4 12.5 9.5 18 20 6.5"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={pickTransition(reduced, { duration: 0.32, ease: motionTokens.ease.enter })}
      />
    </svg>
  );
}

export function Progress({
  titles, current, done, countLabel, progressLabel, reduced,
}: {
  titles: string[];
  current: number;
  done: boolean;
  countLabel: string;
  progressLabel: string;
  reduced: boolean | null;
}) {
  return (
    <nav
      aria-label={progressLabel}
      className="flex items-center justify-between gap-4 border-b border-border px-[18px] py-4 @max-[419px]:flex-col @max-[419px]:items-start @max-[419px]:gap-2 @max-[419px]:px-4 @max-[419px]:py-3"
    >
      <span className="order-2 shrink-0 text-xs leading-[17.4px] tracking-[-0.07px] text-muted @max-[419px]:order-1">
        <bdi dir="ltr">
          {countLabel.split(/(\d+)/).map((part, i) =>
            /^\d+$/.test(part) && i === 1 ? (
              <span key={i} className="relative inline-block h-[17.4px] w-[8px] overflow-hidden align-bottom">
                <motion.span
                  key={part}
                  className="absolute inset-0"
                  initial={reduced ? false : { y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={pickTransition(reduced, motionTokens.spring.responsive)}
                >
                  {part}
                </motion.span>
              </span>
            ) : (
              <span key={i}>{part}</span>
            ),
          )}
        </bdi>
      </span>
      <ol className="order-1 flex min-w-0 items-center gap-4 overflow-x-auto @max-[419px]:order-2 @max-[419px]:w-full @max-[419px]:gap-3">
        {titles.map((title, i) => {
          const complete = done || i < current;
          const isCurrent = !done && i === current;
          return (
            <li
              key={title + i}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-2 text-xs leading-[17.4px] tracking-[-0.07px]",
                isCurrent ? cn("font-medium", ACCENT_INK) : complete ? "text-secondary" : "text-muted",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border",
                  isCurrent
                    ? "border-[color:var(--accent)] bg-[color:var(--accent)] text-white dark:border-[color:color-mix(in_oklab,var(--accent)_82%,white)] dark:bg-[color:color-mix(in_oklab,var(--accent)_82%,white)]"
                    : complete
                      ? cn("border-transparent", SUCCESS_INK)
                      : "border-border-strong/70 text-muted",
                )}
              >
                {complete ? <CheckMark size={11} reduced={reduced} /> : <span>{i + 1}</span>}
              </span>
              <span className="whitespace-nowrap"><bdi>{title}</bdi></span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function BackButton({
  label, disabled, onClick,
}: { label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-8 cursor-pointer items-center justify-center gap-2 rounded-[13px] border px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap transition-colors duration-150",
        disabled
          ? "cursor-default border-[color:color-mix(in_oklab,var(--border)_55%,transparent)] bg-surface-muted text-muted dark:bg-surface-muted"
          : "border-[color:color-mix(in_oklab,var(--border)_55%,transparent)] bg-surface text-foreground hover:bg-surface-muted",
        FOCUS,
      )}
    >
      <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
      <bdi>{label}</bdi>
    </button>
  );
}

export function SubmitButton({ label, reduced }: { label: string; reduced: boolean | null }) {
  return (
    <motion.button
      type="submit"
      layout={!reduced}
      transition={pickTransition(reduced, motionTokens.spring.responsive)}
      className={cn(
        "flex h-8 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-[13px] border border-[color:var(--accent)] bg-[color:var(--accent)] px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-white transition-colors duration-150 hover:border-[color:var(--accent-strong)] hover:bg-[color:var(--accent-strong)]",
        "dark:border-[color:color-mix(in_oklab,var(--accent)_82%,white)] dark:bg-[color:color-mix(in_oklab,var(--accent)_82%,white)] dark:hover:border-[color:var(--accent)] dark:hover:bg-[color:var(--accent)]",
        FOCUS,
      )}
    >
      <bdi>{label}</bdi>
      <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
    </motion.button>
  );
}
