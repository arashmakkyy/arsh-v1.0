"use client";

import { AnimatePresence, motion } from "motion/react";
import { cn } from "./cn";
import { styles } from "./agent-status.classes";
import {
  fillTemplate,
  finishedStepCount,
  panelProgressText,
} from "./labels";
import { motionTokens } from "./motion";
import type { AgentStatusLabels, AgentStatusState, AgentStep } from "./types";

export function StepProgress({
  steps,
  progress,
  agentName,
  labels,
}: {
  steps: AgentStep[];
  progress?: { value: number; total: number };
  agentName: string;
  labels: AgentStatusLabels;
}) {
  if (steps.length === 0) return null;
  const finished = finishedStepCount(steps);

  return (
    <div className={styles.progress}>
      <div className={styles.meta}>
        <span className={styles.agentName}>{agentName}</span>
        <span>{panelProgressText(steps, labels)}</span>
      </div>
      <div
        className={styles.segments}
        role="progressbar"
        aria-label={labels.progressAriaLabel}
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={finished}
        aria-valuetext={fillTemplate(labels.progressAriaValue, {
          finished,
          total: steps.length,
        })}
      >
        {steps.map(step => {
          const complete =
            step.status === "done" || step.status === "failed" || step.status === "skipped";
          const ratio =
            complete
              ? 1
              : step.status === "active" && progress && progress.total > 0
                ? progress.value / progress.total
                : 0;
          return (
            <span key={step.id} className={styles.segment} data-status={step.status}>
              <span
                className={styles.segmentFill}
                style={{ transform: `scaleX(${ratio})` }}
              />
            </span>
          );
        })}
      </div>
    </div>
  );
}

function StepRow({
  step,
  status,
  progress,
  since,
  reduced,
  labels,
}: {
  step: AgentStep;
  status: AgentStatusState;
  progress?: { value: number; total: number };
  since: (start?: number | Date) => number;
  reduced: boolean;
  labels: AgentStatusLabels;
}) {
  const Icon = step.icon;
  const live = step.status === "active" || step.status === "waiting";
  const duration = live ? since(step.startedAt) : step.durationMs;
  const time =
    duration === undefined || (!live && duration <= 0)
      ? ""
      : labels.formatStepTime(duration, live);
  const showCount = step.status === "active" && progress && progress.total > 0;
  const count = showCount
    ? fillTemplate(labels.progressCount, {
        value: progress.value,
        total: progress.total,
      })
    : undefined;
  const running = status === "working";

  return (
    <motion.li
      layout="position"
      className={styles.step}
      data-status={step.status}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: motionTokens.duration.instant } }}
      transition={{
        layout: reduced ? { duration: 0 } : motionTokens.spring.smooth,
        opacity: { duration: reduced ? 0 : 0.18, ease: [...motionTokens.ease.standard] },
      }}
    >
      <span className={styles.stepIcon}>
        {Icon ? (
          <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
        ) : null}
      </span>
      <span className={styles.stepText}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={step.label}
            className={cn(
              styles.stepLabel,
              running && step.status === "active" && "arsh-agent-status-shimmer",
            )}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: motionTokens.duration.instant } }}
            transition={{
              duration: reduced ? 0 : 0.16,
              ease: [...motionTokens.ease.standard],
            }}
          >
            {step.label}
            {count ? <span className={styles.count}> {count}</span> : null}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className={styles.stepTime}>{time}</span>
    </motion.li>
  );
}

export function StepList({
  steps,
  maxSteps,
  status,
  progress,
  since,
  reduced,
  labels,
}: {
  steps: AgentStep[];
  maxSteps: number;
  status: AgentStatusState;
  progress?: { value: number; total: number };
  since: (start?: number | Date) => number;
  reduced: boolean;
  labels: AgentStatusLabels;
}) {
  const limit = Math.max(0, Math.floor(maxSteps));
  const visible = limit === 0
    ? []
    : steps.filter(step => step.status !== "pending").slice(-limit);
  if (visible.length === 0) return null;

  return (
    <ol className={styles.steps}>
      <AnimatePresence mode="popLayout" initial={false}>
        {visible.map(step => (
          <StepRow
            key={step.id}
            step={step}
            status={status}
            progress={progress}
            since={since}
            reduced={reduced}
            labels={labels}
          />
        ))}
      </AnimatePresence>
    </ol>
  );
}
