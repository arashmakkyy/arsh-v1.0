"use client";

import { AnimatePresence, motion } from "motion/react";
import { ModelMark } from "./agent-plan-icons";
import { planFade, planSpring } from "./agent-plan-motion";
import { styles } from "./agent-plan.classes";
import { RollingNumber } from "./rolling-number";
import type { AgentPlanLabels } from "./labels";
import type { AgentPlanModel, AgentPlanStatus } from "./types";

export interface AgentPlanHeaderProps {
  model: AgentPlanModel;
  goal: string;
  status: AgentPlanStatus;
  total: number;
  done: number;
  labels: Required<AgentPlanLabels>;
  reduced: boolean;
}

export function AgentPlanHeader({
  model,
  goal,
  status,
  total,
  done,
  labels,
  reduced,
}: AgentPlanHeaderProps) {
  const draft = status === "draft";
  const label = draft ? labels.planWithCount(total) : labels.plan;
  const ratio = total > 0 ? Math.min(1, done / total) : 0;
  const swapTransition = reduced ? { duration: 0 } : planFade;

  return (
    <header className={styles.header}>
      <div className={styles.headerRow}>
        <div className={styles.headerLeft}>
          <ModelMark model={model} size={16} />
          <span className={styles.swap}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={label}
                className={`${styles.swapChild} ${styles.headerLabel}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={swapTransition}
              >
                {label}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>

        <div className={styles.headerRight}>
          <AnimatePresence mode="popLayout" initial={false}>
            {draft ? (
              <motion.span
                key="model"
                className={styles.modelName}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={swapTransition}
              >
                {model.name}
              </motion.span>
            ) : (
              <motion.span
                key="count"
                className="inline-flex items-baseline gap-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={swapTransition}
              >
                <span className={styles.srOnly}>{labels.progressCount(done, total)}</span>
                <span aria-hidden="true" className="inline-flex items-baseline gap-1">
                  <RollingNumber value={done} max={total} />
                  <span>{labels.progressOf(total)}</span>
                </span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      <p className={styles.goal}>{goal}</p>

      {!draft ? (
        <div className={styles.progressWrap}>
          <div
            role="progressbar"
            aria-label={labels.progressLabel}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={done}
            aria-valuetext={labels.progressValue(done, total)}
            className={styles.progressTrack}
          >
            <motion.div
              className={styles.progressFill}
              initial={reduced ? false : { width: "0%" }}
              animate={{ width: `${ratio * 100}%` }}
              transition={reduced ? { duration: 0 } : planSpring}
            />
          </div>
        </div>
      ) : null}
    </header>
  );
}
