"use client";

import { AnimatePresence, motion } from "motion/react";
import { RotateCcw, SkipForward } from "lucide-react";
import { cn } from "./cn";
import { TextShimmer } from "../text-shimmer";
import { ModelMark, StepStatus, SubstepIcon } from "./agent-plan-icons";
import { lineVariants, rowSpring, rowVariants } from "./agent-plan-motion";
import { styles } from "./agent-plan.classes";
import { formatDuration, stepState } from "./helpers";
import type { AgentPlanLabels } from "./labels";
import type {
  AgentPlanModel,
  AgentPlanStatus,
  InternalAgentPlanStep,
} from "./types";

export interface RunStepProps {
  step: InternalAgentPlanStep;
  labels: Required<AgentPlanLabels>;
  model: AgentPlanModel;
  status: AgentPlanStatus;
  reduced: boolean;
  onAction: (type: "retry" | "skip", step: InternalAgentPlanStep) => void;
}

export function RunStep({ step, labels, model, status, reduced, onAction }: RunStepProps) {
  const state = stepState(step);
  const paused = status === "paused";
  const title = step.title.trim() || labels.untitledStep;
  const isActive = state === "active";
  const isDone = state === "done";
  const isFailed = state === "failed";
  const isSkipped = state === "skipped";
  const showSubsteps = (isActive || isFailed) && Boolean(step.substeps?.length);
  const reason = step.error?.trim() || labels.failedFallback;

  return (
    <motion.li
      layout="position"
      data-plan-step={step.id}
      className={cn(styles.rowBase, styles.runRow)}
      variants={rowVariants(reduced)}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={rowSpring(reduced)}
    >
      {step.wash && !reduced ? (
        <motion.span
          className={styles.wash}
          aria-hidden="true"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 1.8, ease: "easeOut" }}
        />
      ) : null}

      <StepStatus state={state} paused={paused} reduced={reduced} />

      <div className={styles.runMain}>
        <span className={styles.srOnly}>{labels.state[state]} </span>
        {isActive ? (
          <div className={cn(styles.runTitle, styles.runTitleDefault)}>
            <TextShimmer
              as="span"
              active={status === "running"}
              className="block text-sm font-medium leading-5 tracking-body text-foreground"
            >
              {step.title}
            </TextShimmer>
          </div>
        ) : (
          <div
            className={cn(
              styles.runTitle,
              isDone ? styles.runTitleDone : styles.runTitleDefault,
            )}
          >
            {step.title}
          </div>
        )}

        {step.note ? (
          <div className={styles.note}>
            <ModelMark model={model} size={16} />
            <span className={styles.noteText}>{step.note}</span>
          </div>
        ) : null}

        <AnimatePresence initial={false}>
          {showSubsteps ? (
            <motion.div
              key="substeps"
              className="overflow-hidden"
              variants={lineVariants(reduced)}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={rowSpring(reduced)}
            >
              <div className={styles.substeps}>
                <AnimatePresence initial={false}>
                  {step.substeps?.map((line, index) => (
                    <motion.div
                      key={`${line}-${index}`}
                      className={styles.substepLine}
                      variants={lineVariants(reduced)}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      transition={rowSpring(reduced)}
                    >
                      <span className={styles.substepIcon}>
                        <SubstepIcon line={line} />
                      </span>
                      <span className="min-w-0">{line}</span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {isFailed ? (
            <motion.div
              key="error"
              className="overflow-hidden"
              variants={lineVariants(reduced)}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={rowSpring(reduced)}
            >
              <div className={styles.errorBlock}>
                <p className={styles.errorText}>
                  <span className={styles.errorWord}>{labels.state.failed}</span>
                  <span aria-hidden="true">·</span>
                  <span>{reason}</span>
                </p>
                <div className={styles.errorActions}>
                  <button
                    type="button"
                    className={styles.smallButton}
                    aria-label={labels.retryLabel(title)}
                    onClick={() => onAction("retry", step)}
                  >
                    <RotateCcw
                      size={13}
                      strokeWidth={1.75}
                      className="rtl:-scale-x-100"
                      aria-hidden="true"
                    />
                    {labels.retry}
                  </button>
                  <button
                    type="button"
                    className={styles.smallButton}
                    aria-label={labels.skipLabel(title)}
                    onClick={() => onAction("skip", step)}
                  >
                    <SkipForward
                      size={13}
                      strokeWidth={1.75}
                      className="rtl:-scale-x-100"
                      aria-hidden="true"
                    />
                    {labels.skip}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className={styles.trail}>
        {isDone && step.duration !== undefined ? (
          <span>{formatDuration(step.duration)}</span>
        ) : null}
        {isSkipped ? <span className={styles.skippedLabel}>{labels.state.skipped}</span> : null}
      </div>
    </motion.li>
  );
}
