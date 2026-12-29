import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { memo } from "react";
import { cn } from "./cn";
import { ChangeDiff } from "./diff";
import { StepMarkIcon } from "./marks";
import { motionTokens, pickTransition } from "./motion";
import { DrawnCheck, formatStepTime, Shimmer } from "./parts";
import type { AgentRunLabels, AgentStep, ProposedChange } from "./types";

export const stepLabel = (step: AgentStep, labels: AgentRunLabels) => {
  if (step.status === "waiting" && step.change)
    return { verb: labels.review, target: step.doneTarget };
  if (step.status === "sent-back")
    return { verb: labels.sentBack, target: step.note };
  if (step.status === "done") return { verb: step.doneVerb, target: step.doneTarget };
  return { verb: step.verb, target: step.target };
};

export const StepRow = memo(function StepRow({
  step,
  labels,
  open,
  onToggle,
  onApprove,
  onReject,
  rowRef,
}: {
  step: AgentStep;
  labels: AgentRunLabels;
  open: boolean;
  onToggle: (id: string) => void;
  onApprove?: (change: ProposedChange) => void;
  onReject?: (change: ProposedChange, reason: string) => void;
  rowRef?: (el: HTMLButtonElement | null) => void;
}) {
  const reduced = useReducedMotion();
  const { verb, target } = stepLabel(step, labels);
  const live = step.status === "running";
  const waiting = step.status === "waiting";
  const expandable = Boolean(step.io || step.text || step.change);
  const bodyId = `step-body-${step.id}`;
  const showBody = waiting || open;

  return (
    <div>
      <button
        ref={rowRef}
        type="button"
        aria-expanded={expandable ? showBody : undefined}
        aria-controls={expandable ? bodyId : undefined}
        onClick={() => expandable && !waiting && onToggle(step.id)}
        className={cn(
          "flex h-9 w-full items-center gap-2.5 rounded-[10px] px-4 text-start outline-none transition-colors",
          expandable && !waiting && "hover:bg-surface-muted",
          "focus-visible:ring-2 focus-visible:ring-accent/60",
        )}
      >
        {step.icon ?? <StepMarkIcon mark={step.mark} />}
        <span className="flex min-w-0 flex-1 items-baseline text-[13px] leading-[19px]">
          <bdi dir="ltr" className="flex min-w-0 items-baseline gap-1.5">
            <span
              className={cn(
                "shrink-0 whitespace-nowrap",
                live || waiting ? "text-foreground" : "text-secondary",
                step.status === "done" && step.change && "font-medium text-[var(--tone-green)]",
              )}
            >
              {live ? <Shimmer>{verb}</Shimmer> : verb}
            </span>
            {target && (
              <span
                className={cn(
                  "min-w-0 truncate",
                  live || waiting ? "text-foreground" : "text-secondary",
                )}
              >
                {target}
              </span>
            )}
            {live && step.progress && (
              <span className="shrink-0 text-xs text-muted tabular-nums">
                {step.progress.value}/{step.progress.total}
              </span>
            )}
          </bdi>
        </span>
        {step.status === "done" && (
          <>
            <span className="hidden shrink-0 text-xs text-muted tabular-nums min-[520px]:inline" dir="ltr">
              {formatStepTime(step.durationMs)}
            </span>
            <DrawnCheck />
          </>
        )}
        {expandable && !waiting && (
          <ChevronDown
            aria-hidden
            className={cn(
              "size-3.5 shrink-0 text-muted transition-transform duration-200",
              showBody && "rotate-180",
            )}
          />
        )}
      </button>
      <AnimatePresence initial={false}>
        {expandable && showBody && (
          <motion.div
            id={bodyId}
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? undefined : { height: 0, opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="overflow-hidden"
          >
            <div className="pt-0.5 pb-3 ps-4 pe-3 min-[520px]:ps-[42px]">
              {step.change ? (
                <>
                  <ChangeDiff
                    change={step.change}
                    labels={labels}
                    waiting={waiting}
                    onApprove={onApprove}
                    onReject={onReject}
                  />
                  {step.status === "sent-back" && step.note && (
                    <p className="mt-2.5 text-[13px] leading-5 text-secondary" dir="auto">
                      {labels.sentBack}: {step.note}
                    </p>
                  )}
                  {step.status === "done" && (
                    <p className="mt-2.5 text-[13px] leading-5 text-secondary" dir="auto">
                      {labels.approvedByYou}
                    </p>
                  )}
                </>
              ) : step.io ? (
                <div
                  dir="ltr"
                  className="overflow-x-auto rounded-lg bg-surface-muted px-3 py-2.5 font-mono text-xs leading-5"
                >
                  <p className="whitespace-pre text-foreground">{step.io.input}</p>
                  <p className="whitespace-pre text-secondary">{step.io.output}</p>
                </div>
              ) : (
                <p className="text-[13px] leading-5 text-secondary" dir="auto">
                  {step.text}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
