"use client";

import { AnimatePresence, motion } from "motion/react";
import { cn } from "./cn";
import { styles } from "./agent-status.classes";
import { countProgress } from "./labels";
import { motionTokens } from "./motion";
import type { AgentStatusLabels, StatusDisplay } from "./types";

function toneClass(tone: StatusDisplay["tone"]): string | undefined {
  if (tone === "quiet") return styles.toneQuiet;
  if (tone === "live") return styles.toneLive;
  return undefined;
}

function LabelContent({ view, labels }: { view: StatusDisplay; labels: AgentStatusLabels }) {
  const Icon = view.icon;
  const count = countProgress(view.progress, labels);
  return (
    <>
      {Icon ? <Icon className={styles.labelIcon} size={16} strokeWidth={1.75} aria-hidden="true" /> : null}
      <span className={styles.labelText}>
        {view.text}
        {count !== undefined ? <span className={styles.count}> {count}</span> : null}
      </span>
    </>
  );
}

export function AgentLabel({
  view,
  labels,
  reduced,
}: {
  view: StatusDisplay;
  labels: AgentStatusLabels;
  reduced: boolean;
}) {
  return (
    <span className={styles.labelSlot}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={view.key}
          className={cn(styles.labelUnit, toneClass(view.tone))}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={
            reduced
              ? { opacity: 0, transition: { duration: 0 } }
              : {
                  opacity: 0,
                  y: -12,
                  transition: {
                    duration: motionTokens.duration.fast,
                    ease: [...motionTokens.ease.standard],
                  },
                }
          }
          transition={
            reduced
              ? { duration: motionTokens.duration.instant }
              : { duration: 0.18, ease: [...motionTokens.ease.standard] }
          }
        >
          <LabelContent view={view} labels={labels} />
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function AgentLabelStatic({
  view,
  labels,
  className,
}: {
  view: StatusDisplay;
  labels: AgentStatusLabels;
  className?: string;
}) {
  return (
    <span className={cn(styles.labelSlot, className)}>
      <span className={cn(styles.labelUnit, toneClass(view.tone))}>
        <LabelContent view={view} labels={labels} />
      </span>
    </span>
  );
}
