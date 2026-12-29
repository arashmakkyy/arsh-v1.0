import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CircleAlert } from "lucide-react";
import { motionTokens, pickTransition } from "./motion";
import { DriverRow, ThinkingLine } from "./parts";
import type { Insight, InsightFollowUp, InsightLabels, InsightMeta } from "./types";
import type { Phase, Word } from "./use-insight";

export interface PanelWord extends Word {
  visible: boolean;
  key: number;
}

export function InsightPanel({
  phase,
  panelId,
  answer,
  words,
  activeDriver,
  readDrivers,
  activeFollowUp,
  followUps,
  thinkingLabel,
  labels,
  source,
  model,
  lowerIsBetter,
  onFollowUp,
  onRetry,
}: {
  phase: Phase;
  panelId: string;
  answer: Insight;
  words: PanelWord[];
  activeDriver?: string;
  readDrivers: Set<string>;
  activeFollowUp: string | null;
  followUps: InsightFollowUp[];
  thinkingLabel: string;
  labels?: InsightLabels;
  source: InsightMeta | null;
  model: InsightMeta | null;
  lowerIsBetter?: boolean;
  onFollowUp: (followUp: InsightFollowUp) => void;
  onRetry: () => void;
}) {
  const reduced = useReducedMotion();
  const open = phase !== "closed";
  const busy = phase === "thinking" || phase === "streaming";
  const maxShare = Math.max(...answer.drivers.map((d) => Math.abs(d.delta)), 1);
  const driverState = (id: string) =>
    phase === "thinking"
      ? ("skeleton" as const)
      : activeDriver === id
        ? ("active" as const)
        : readDrivers.has(id)
          ? ("read" as const)
          : ("unread" as const);
  return (
<AnimatePresence initial={false}>
  {open && (
    <motion.div
      key="panel"
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={pickTransition(reduced, {
        ...motionTokens.spring.smooth,
        duration: undefined,
      })}
      className="-mx-1 overflow-hidden px-1"
    >
      <div
        id={panelId}
        className="mt-4 border-t border-border-subtle pt-4 pb-0.5 @max-[460px]:pb-0"
      >
        {phase === "error" ? (
          <div className="flex items-center gap-2">
            <CircleAlert size={14} aria-hidden="true" className="shrink-0 text-danger" />
            <span className="min-w-0 flex-1 text-secondary">
              {labels?.error ?? "The explanation could not be loaded."}
            </span>
            <button
              type="button"
              onClick={onRetry}
              className="h-8 shrink-0 cursor-pointer rounded-full border border-border bg-surface px-3 text-[13px] text-secondary transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              {labels?.retry ?? "Retry"}
            </button>
          </div>
        ) : (
          <>
            <div className="relative min-h-11">
              <p
                aria-hidden="true"
                className="invisible text-[13px] leading-[22px]"
              >
                {answer.segments.map((s) => s.text).join("")}
              </p>
              <div className="absolute inset-0">
                {phase === "thinking" ? (
                  <ThinkingLine label={thinkingLabel} />
                ) : (
                  <p dir="auto" className="text-[13px] leading-[22px]">
                    {words.map((word) => (
                      <motion.span
                        key={word.key}
                        initial={false}
                        animate={{ opacity: word.visible ? 1 : 0 }}
                        transition={{ duration: reduced ? 0 : 0.14 }}
                        className={
                          word.driver && word.driver === activeDriver
                            ? "underline decoration-accent decoration-1 underline-offset-4"
                            : undefined
                        }
                      >
                        {word.text}
                      </motion.span>
                    ))}
                  </p>
                )}
              </div>
            </div>
            <ol className="mt-3">
              {answer.drivers.map((driver, i) => (
                <DriverRow
                  key={driver.id}
                  driver={driver}
                  index={i}
                  share={Math.abs(driver.delta) / maxShare}
                  state={driverState(driver.id)}
                  lowerIsBetter={lowerIsBetter}
                />
              ))}
            </ol>
          </>
        )}

        {followUps.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {followUps.map((followUp) => {
              const pressed = activeFollowUp === followUp.id;
              return (
                <button
                  key={followUp.id}
                  type="button"
                  aria-pressed={pressed}
                  disabled={busy}
                  onClick={() => onFollowUp(followUp)}
                  className={`flex h-8 cursor-pointer items-center rounded-full border px-3 text-[13px] whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none disabled:cursor-default disabled:opacity-50 ${
                    pressed
                      ? "border-[color-mix(in_oklab,var(--accent)_45%,var(--border))] bg-[color-mix(in_oklab,var(--accent)_12%,var(--surface))] text-accent dark:text-[oklch(from_var(--accent)_max(l,0.68)_c_h)]"
                      : "border-border bg-surface text-secondary hover:bg-surface-muted"
                  }`}
                >
                  <bdi>{followUp.label}</bdi>
                </button>
              );
            })}
          </div>
        )}

        {(source || model) && (
          <div className="mt-4 flex items-center justify-between gap-3 text-xs leading-4 text-muted">
            {source ? (
              <span className="flex min-w-0 items-center gap-1.5">
                {source.icon}
                <span className="truncate">
                  <bdi>{source.label}</bdi>
                </span>
              </span>
            ) : (
              <span />
            )}
            {model && (
              <span className="flex shrink-0 items-center gap-1.5">
                {model.icon}
                <bdi>{model.label}</bdi>
              </span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  )}
</AnimatePresence>
  );
}
