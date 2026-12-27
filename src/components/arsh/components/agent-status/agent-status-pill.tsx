"use client";

import type { ReactNode, RefObject } from "react";
import { AnimatePresence, motion } from "motion/react";
import { styles } from "./agent-status.classes";
import { AgentLabel } from "./agent-status-label";
import { AgentStatusOrb } from "./agent-status-ring";
import { motionTokens } from "./motion";
import type { AgentStatusLabels, AgentStatusState, StatusDisplay } from "./types";

export interface PillContentProps {
  status: AgentStatusState;
  mark?: ReactNode;
  view: StatusDisplay;
  labels: AgentStatusLabels;
  timerText?: string;
  timerVisible: boolean;
  reduced: boolean;
}

export function PillContent({
  status,
  mark,
  view,
  labels,
  timerText,
  timerVisible,
  reduced,
}: PillContentProps) {
  return (
    <>
      <AgentStatusOrb status={status} mark={mark} reduced={reduced} />
      <AgentLabel view={view} labels={labels} reduced={reduced} />
      <AnimatePresence mode="popLayout" initial={false}>
        {timerVisible && timerText ? (
          <motion.span
            key="timer"
            className={styles.timer}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.1 } }}
            transition={{
              duration: reduced ? 0 : motionTokens.duration.fast,
              ease: [...motionTokens.ease.standard],
            }}
          >
            {timerText}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </>
  );
}

export interface PillButtonProps extends PillContentProps {
  pillRef: RefObject<HTMLButtonElement | null>;
  panelId: string;
  pillLabel: string;
  expanded: boolean;
  hasActions: boolean;
  onToggle: () => void;
}

export function PillButton({
  pillRef,
  panelId,
  pillLabel,
  expanded,
  hasActions,
  onToggle,
  ...content
}: PillButtonProps) {
  return (
    <button
      ref={pillRef}
      type="button"
      className={styles.head}
      data-actions={hasActions ? "" : undefined}
      aria-expanded={expanded}
      aria-controls={expanded ? panelId : undefined}
      aria-label={pillLabel}
      onClick={onToggle}
    >
      <PillContent {...content} />
    </button>
  );
}
