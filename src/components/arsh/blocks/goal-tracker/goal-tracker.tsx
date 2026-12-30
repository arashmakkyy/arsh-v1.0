import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CheckInForm } from "./check-in";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { SecondaryButton } from "./parts";
import { KeyResultRow, ObjectiveRow } from "./rows";
import type { GoalQuarter, GoalTrackerProps } from "./types";
import { useGoalTracker } from "./use-goal-tracker";

export function GoalTracker(props: GoalTrackerProps) {
  const { title = "Company goals", className } = props;
  const {
    quarters, quarter, quarterIndex, direction, expandedId, setExpandedId,
    open, setOpen, lastKr, delta, announcement, panelMinHeight, panelRef,
    rootRef, krButtons, overall, selectQuarter, openCheckIn, closeCheckIn, saveCheckIn,
  } = useGoalTracker(props);
  const reduced = useReducedMotion();

  if (!quarter) return null;
  const prev = quarters[quarterIndex - 1];
  const next = quarters[quarterIndex + 1];
  const readOnly = quarter.status !== "active";

  const stepperButton = (target: GoalQuarter | undefined, dir: -1 | 1) => (
    <button
      type="button"
      disabled={!target}
      aria-label={
        target
          ? `${dir < 0 ? "Previous" : "Next"} quarter, ${target.label}`
          : dir < 0
            ? "Previous quarter"
            : "Next quarter"
      }
      onClick={() => selectQuarter(quarterIndex + dir)}
      className="grid h-8 w-8 shrink-0 place-items-center rounded-[12px] border border-transparent text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:text-muted"
    >
      {dir < 0 ? (
        <ChevronLeft size={16} strokeWidth={1.5} />
      ) : (
        <ChevronRight size={16} strokeWidth={1.5} />
      )}
    </button>
  );

  return (
    <div ref={rootRef} className={cn("@container w-full max-w-[640px]", className)}>
      <section
        aria-label={title}
        className="relative overflow-hidden rounded-[20px] border border-border bg-surface text-[13px] leading-5 tracking-[-0.15px] text-foreground @max-[480px]:rounded-none @max-[480px]:border-0 @max-[480px]:bg-transparent"
      >
        <header className="flex items-center gap-4 border-b border-border-subtle py-4 pe-4 ps-5 @max-[480px]:gap-2 @max-[480px]:px-4">
          <div className="grid min-w-0 gap-0.5">
            <h3 className="truncate font-[family-name:var(--font-display)] text-sm leading-[15.4px] font-medium tracking-[-0.07px]">
              <bdi dir="auto">{title}</bdi>
            </h3>
            <p className="flex h-[18px] items-center text-xs leading-[18px] whitespace-nowrap text-muted">
              <motion.span
                key={quarter.id}
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={pickTransition(reduced, { duration: 0.22, ease: motionTokens.ease.enter })}
                className="flex items-center"
              >
                {quarter.meta ? <bdi dir="auto">{quarter.meta}</bdi> : null}
                {overall !== null ? (
                  <>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <bdi dir="ltr">{overall}% overall</bdi>
                  </>
                ) : null}
              </motion.span>
            </p>
          </div>
          <div role="group" aria-label="Quarter" className="ms-auto flex shrink-0 items-center gap-0.5">
            {stepperButton(prev, -1)}
            <span className="w-16 text-center whitespace-nowrap">
              <motion.span
                key={quarter.id}
                initial={reduced ? false : { opacity: 0, x: direction * 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={pickTransition(reduced, { duration: 0.22, ease: motionTokens.ease.enter })}
                className="block"
              >
                <bdi dir="ltr">{quarter.label}</bdi>
              </motion.span>
            </span>
            {stepperButton(next, 1)}
          </div>
        </header>

        <div ref={panelRef} className="relative" style={{ minHeight: panelMinHeight }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={quarter.id}
              initial={reduced ? { opacity: 0 } : { opacity: 0, x: direction * 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, x: direction * -8 }}
              transition={pickTransition(reduced, { duration: 0.22, ease: motionTokens.ease.enter })}
            >
              {quarter.objectives.length === 0 ? (
                <div
                  className="grid place-content-center gap-1 px-6 py-8 text-center"
                  style={{ minHeight: panelMinHeight }}
                >
                  <p className="font-medium">
                    <bdi dir="auto">No goals for {quarter.label} yet</bdi>
                  </p>
                  <p className="mx-auto max-w-[272px] text-xs leading-[18px] text-balance text-muted">
                    <bdi dir="auto">
                      {quarter.footnote
                        ? `${quarter.footnote}. Unfinished key results can carry over.`
                        : "Unfinished key results can carry over."}
                    </bdi>
                  </p>
                </div>
              ) : (
                <ul className="grid gap-[9px] p-2 @max-[480px]:p-1.5">
                  {quarter.objectives.map((objective) => {
                    const expanded = expandedId === objective.id;
                    const formKrId = lastKr[objective.id] ?? objective.keyResults[0]?.id;
                    const formKr = objective.keyResults.find((k) => k.id === formKrId);
                    const formActive = open?.objectiveId === objective.id;
                    return (
                      <ObjectiveRow
                        key={objective.id}
                        objective={objective}
                        expanded={expanded}
                        controlsId={`goal-body-${objective.id}`}
                        onToggle={() => {
                          if (expanded) setOpen(null);
                          setExpandedId(expanded ? null : objective.id);
                        }}
                      >
                        <div
                          id={`goal-body-${objective.id}`}
                          className={cn(
                            "grid transition-[grid-template-rows] duration-240 ease-out",
                            expanded ? "[grid-template-rows:1fr]" : "[grid-template-rows:0fr]",
                          )}
                        >
                          <div className="min-h-0 overflow-hidden" inert={!expanded}>
                            <div className="grid pb-1 [&>*]:[grid-area:1/1]">
                              <motion.ul
                                animate={{ opacity: formActive ? 0 : 1 }}
                                transition={pickTransition(reduced, { duration: formActive ? 0.1 : 0.16 })}
                                className="grid"
                                inert={formActive}
                                aria-hidden={formActive || undefined}
                              >
                                {objective.keyResults.map((kr) => (
                                  <KeyResultRow
                                    key={kr.id}
                                    kr={kr}
                                    readOnly={readOnly}
                                    disabled={formActive || !expanded}
                                    delta={delta?.keyResultId === kr.id ? delta.points : undefined}
                                    onOpen={() => openCheckIn(objective.id, kr.id)}
                                    buttonRef={(el) => {
                                      if (el) krButtons.current.set(kr.id, el);
                                      else krButtons.current.delete(kr.id);
                                    }}
                                  />
                                ))}
                              </motion.ul>
                              {formKr ? (
                                <motion.div
                                  animate={{ opacity: formActive ? 1 : 0 }}
                                  transition={pickTransition(reduced, { duration: formActive ? 0.16 : 0.1 })}
                                  inert={!formActive}
                                  aria-hidden={!formActive || undefined}
                                >
                                  <CheckInForm
                                    kr={formKr}
                                    active={formActive}
                                    preset={formActive ? open?.preset : undefined}
                                    onCancel={() => closeCheckIn()}
                                    onSave={(draft) => saveCheckIn(objective.id, formKr.id, draft)}
                                  />
                                </motion.div>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </ObjectiveRow>
                    );
                  })}
                </ul>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <footer className="flex min-h-[57px] items-center gap-3 border-t border-border-subtle py-3 pe-4 ps-5 @max-[480px]:border-t-0 @max-[480px]:px-4">
          <span className="min-w-0 flex-1 truncate text-xs leading-5 text-muted">
            {quarter.footnote ? <bdi dir="auto">{quarter.footnote}</bdi> : null}
          </span>
          {!readOnly ? (
            <SecondaryButton
              disabled={open !== null}
              onClick={() => {
                const objective =
                  quarter.objectives.find((o) => o.id === expandedId) ?? quarter.objectives[0];
                const kr = objective?.keyResults[0];
                if (objective && kr) openCheckIn(objective.id, kr.id);
              }}
            >
              Check in
            </SecondaryButton>
          ) : null}
        </footer>
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </section>
    </div>
  );
}
