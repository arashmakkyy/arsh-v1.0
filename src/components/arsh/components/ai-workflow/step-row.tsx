import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { LoaderCircle } from "lucide-react";
import { pickTransition } from "../../lib/motion-tokens";
import { AppMark, CheckGlyph, CircleAlertGlyph, RotateGlyph, XGlyph } from "./marks";
import { OutputPreview } from "./output";
import { appName, formatDuration, type AiWorkflowLabels, type StepStatus, type WorkflowStep } from "./types";

interface Props {
  step: WorkflowStep;
  status: StepStatus;
  labels: AiWorkflowLabels;
  editable: boolean;
  isLast: boolean;
  connectorActive: boolean;
  railFilled: boolean;
  onRemove?: () => void;
  onRetry?: () => void;
  children?: ReactNode;
}

function kindLabel(step: WorkflowStep, labels: AiWorkflowLabels): string {
  return step.kind === "branch" ? labels.branch
    : step.kind === "ai" ? labels.aiStep
    : step.kind === "trigger" ? labels.trigger : labels.action;
}

export function StepRow({ step, status, labels, editable, isLast, connectorActive, railFilled, onRemove, onRetry, children }: Props) {
  const reduced = useReducedMotion();
  const running = status.state === "running";
  const srStatus = status.state === "done" && status.durationMs != null
    ? labels.doneIn(formatDuration(status.durationMs))
    : status.state === "failed" ? labels.failed
    : status.state === "skipped" ? labels.skipped
    : running ? labels.running : kindLabel(step, labels);
  const detail = running && step.activity ? step.activity : step.detail;
  return (
    <li className="relative ps-[9px] pe-2">
      {!isLast ? (
        <span aria-hidden className="absolute start-[16px] top-[38px] bottom-[-10px] w-px bg-border">
          <span
            className="absolute inset-x-0 top-0 bg-accent transition-[height] duration-240"
            style={{ height: railFilled ? "100%" : connectorActive ? "100%" : "0%" }}
          />
          {connectorActive && !reduced ? (
            <motion.span
              className="absolute -start-[2px] size-[5px] rounded-full bg-accent"
              initial={{ top: 0, opacity: 0 }}
              animate={{ top: "100%", opacity: 1 }}
              transition={{ duration: 0.24, ease: "linear" }}
            />
          ) : null}
        </span>
      ) : null}
      <div className="group flex min-h-12 items-start gap-2.5 py-1.5 max-[480px]:min-h-11">
        <span className="mt-[7px] flex w-4 shrink-0 justify-center text-foreground">
          <AppMark app={step.app} />
        </span>
        <div className="min-w-0 flex-1 pt-[5px]">
          <div className="flex min-w-0 items-baseline gap-2 max-[480px]:flex-col max-[480px]:gap-0">
            <p className="truncate text-[13px] font-medium leading-5 text-foreground">
              {step.title}
              <span className="sr-only">, {appName(step.app)}, {srStatus}</span>
            </p>
            <AnimatePresence mode="wait" initial={false}>
              {detail ? (
                <motion.p
                  key={detail}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={pickTransition(reduced, { duration: 0.14 })}
                  className={`truncate text-[12px] leading-5 ${running ? "animate-pulse text-muted" : "text-muted"}`}
                >
                  <bdi>{detail}</bdi>
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>
          <AnimatePresence initial={false}>
            {status.state === "done" && status.output && status.output.type !== "route" ? (
              <motion.div
                key="output"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={pickTransition(reduced, { type: "spring", visualDuration: 0.22, bounce: 0 })}
                className="-me-[82px] overflow-hidden max-[480px]:-me-[74px]"
              >
                <div className="pb-1 pt-1.5">
                  <OutputPreview output={status.output} labels={labels} />
                </div>
              </motion.div>
            ) : null}
            {status.state === "failed" ? (
              <motion.div
                key="error"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={pickTransition(reduced, { type: "spring", visualDuration: 0.22, bounce: 0 })}
                className="-me-[82px] overflow-hidden max-[480px]:-me-[74px]"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 pt-[3px] text-[12px] leading-[18px] text-secondary"><bdi>{status.error}</bdi></p>
                  {onRetry ? (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="inline-flex h-8 shrink-0 items-center gap-2 rounded-[13px] border border-border bg-surface px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus"
                    >
                      <RotateGlyph size={14} />
                      {labels.retry}
                    </button>
                  ) : null}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
          {children}
        </div>
        <div className="relative flex shrink-0 items-start pt-[5px]">
          <span className="flex h-5 w-[72px] items-center justify-end gap-1 text-[12px] leading-5 text-muted max-[480px]:w-16">
            {running ? (
              <>
                <LoaderCircle aria-hidden size={13} strokeWidth={1.5} className="animate-spin text-accent" />
                {labels.running}
              </>
            ) : status.state === "done" && status.durationMs != null ? (
              <>
                <CheckGlyph size={14} className="shrink-0 text-success" />
                {formatDuration(status.durationMs)}
              </>
            ) : status.state === "failed" ? (
              <><CircleAlertGlyph size={14} className="shrink-0 text-danger" /><span className="text-danger">{labels.failed}</span></>
            ) : status.state === "skipped" ? (
              labels.skipped
            ) : (
              kindLabel(step, labels)
            )}
          </span>
          {editable && step.kind !== "trigger" && onRemove ? (
            <button
              type="button"
              aria-label={labels.removeStep(step.title)}
              onClick={onRemove}
              className="absolute -end-1 -top-1 flex size-8 items-center justify-center rounded-[13px] text-muted opacity-0 transition hover:bg-surface-muted hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-focus group-hover:opacity-100 [@media(hover:none)]:opacity-100"
            >
              <XGlyph size={14} />
            </button>
          ) : null}
        </div>
      </div>
    </li>
  );
}

