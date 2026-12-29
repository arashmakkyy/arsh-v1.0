import { useId, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { usePull } from "./use-pull";
import { Indicator, RefreshGlyph } from "./parts";

export interface StretchRefreshLabels {
  pull: string;
  release: string;
  refreshing: string;
}

export const DEFAULT_LABELS: StretchRefreshLabels = {
  pull: "Pull to refresh",
  release: "Release to refresh",
  refreshing: "Refreshing",
};

export interface StretchRefreshProps<T> {
  title: string;
  subtitle?: string;
  items: readonly T[];
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  onRefresh: () => Promise<string | void>;
  threshold?: number;
  doneLabel?: string;
  errorLabel?: string;
  refreshLabel?: string;
  labels?: Partial<StretchRefreshLabels>;
  className?: string;
}

function Row({
  pull,
  index,
  reduced,
  children,
}: {
  pull: MotionValue<number>;
  index: number;
  reduced: boolean;
  children: ReactNode;
}) {
  const y = useTransform(pull, (v) => (reduced ? 0 : v * 0.05 * index));
  return (
    <motion.li
      layout={!reduced}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className="list-none"
    >
      <motion.div style={{ y }}>{children}</motion.div>
    </motion.li>
  );
}

/**
 * A feed that refreshes when pulled down past its top edge. The sheet
 * rubber-bands while rows spread apart, a line in the gap stretches to show
 * when to let go, then runs while the work happens.
 */
export function StretchRefresh<T>({
  title,
  subtitle,
  items,
  getKey,
  renderItem,
  onRefresh,
  threshold = 72,
  doneLabel = "Up to date",
  errorLabel = "Couldn’t refresh",
  refreshLabel = "Refresh",
  labels: labelOverrides,
  className = "",
}: StretchRefreshProps<T>) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduced = useReducedMotion() ?? false;
  const titleId = useId();
  const { pull, phase, armed, result, announcement, viewportRef, refresh } = usePull({
    threshold,
    reduced,
    onRefresh,
    doneLabel,
    errorLabel,
    refreshingLabel: labels.refreshing,
  });
  const sheetY = useTransform(pull, (v) => (reduced ? 0 : v));
  const sheetRadius = useTransform(pull, (v) => (reduced ? 0 : Math.min(24, v)));
  const busy = phase === "refreshing";

  return (
    <div className="h-full min-h-0 w-full">
      <section
        className={`flex h-full min-h-0 flex-col overflow-hidden rounded-3xl border border-border bg-surface text-foreground max-[480px]:rounded-none max-[480px]:border-0 ${className}`}
      >
        <header className="flex items-start justify-between gap-3 border-b border-border-subtle bg-surface px-[18px] pb-3 pt-4">
          <div className="min-w-0">
            <h3 id={titleId} className="text-[14px] font-medium leading-[15.4px] tracking-[-0.07px]">
              <bdi>{title}</bdi>
            </h3>
            {subtitle ? (
              <p className="relative h-[17.4px] overflow-hidden text-[12px] leading-[17.4px] tracking-[-0.07px] text-muted">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={subtitle}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={pickTransition(reduced, { duration: 0.28, ease: motionTokens.ease.enter })}
                    className="block"
                  >
                    <bdi>{subtitle}</bdi>
                  </motion.span>
                </AnimatePresence>
              </p>
            ) : null}
          </div>
          <button
            type="button"
            aria-label={refreshLabel}
            aria-disabled={busy || undefined}
            onClick={() => {
              if (!busy) refresh();
            }}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[13px] border border-border-subtle bg-surface text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              busy ? "cursor-default opacity-70" : "cursor-pointer"
            }`}
          >
            <RefreshGlyph phase={phase} reduced={reduced} />
          </button>
        </header>

        <div className="relative min-h-0 flex-1 overflow-hidden bg-surface-muted">
          <Indicator
            pull={pull}
            threshold={threshold}
            phase={phase}
            armed={armed}
            result={result}
            labels={labels}
            reduced={reduced}
          />
          <motion.div
            ref={viewportRef}
            role="region"
            aria-labelledby={titleId}
            tabIndex={0}
            style={{ y: sheetY, borderTopLeftRadius: sheetRadius, borderTopRightRadius: sheetRadius }}
            className={`relative z-10 h-full overflow-y-auto ${phase === "pulling" ? "select-none" : ""}  overscroll-contain bg-surface shadow-[inset_0_1px_0_var(--border-subtle),0_-10px_24px_-6px_rgb(0_0_0/0.1)] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent`}
          >
            <ul aria-busy={busy || undefined} className="m-0 p-0 pb-3 pt-1">
              <AnimatePresence initial={false}>
                {items.map((item, i) => (
                  <Row key={getKey(item)} pull={pull} index={i} reduced={reduced}>
                    {renderItem(item)}
                  </Row>
                ))}
              </AnimatePresence>
            </ul>
          </motion.div>
        </div>
        <p role="status" className="sr-only">
          {announcement}
        </p>
      </section>
    </div>
  );
}
