"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Pause, Play, Plus, RotateCcw, Sparkles } from "lucide-react";
import { cn } from "./cn";
import { planFade, rowSpring } from "./agent-plan-motion";
import { styles } from "./agent-plan.classes";
import { formatDuration } from "./helpers";
import { StreamingText } from "./streaming-text";
import type { AgentPlanLabels } from "./labels";
import type { AgentPlanStatus } from "./types";

export interface AgentPlanFooterProps {
  status: AgentPlanStatus;
  totalTime: number;
  summaryText: string;
  labels: Required<AgentPlanLabels>;
  reduced: boolean;
  streamingSuggestion: boolean;
  canApprove: boolean;
  showStartOver: boolean;
  onAdd: () => void;
  onKeepPlanning: () => void;
  onApprove: () => void;
  onPauseToggle: () => void;
  onStartOver: () => void;
}

function FadingLabel({ text, reduced }: { text: string; reduced: boolean }) {
  return (
    <span className={styles.swap}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          className={styles.swapChild}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduced ? { duration: 0 } : planFade}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function AgentPlanFooter({
  status,
  totalTime,
  summaryText,
  labels,
  reduced,
  streamingSuggestion,
  canApprove,
  showStartOver,
  onAdd,
  onKeepPlanning,
  onApprove,
  onPauseToggle,
  onStartOver,
}: AgentPlanFooterProps) {
  const draft = status === "draft";
  const paused = status === "paused";
  const finished = status === "done";
  const group = draft ? "draft" : finished ? "done" : "active";
  const approveDisabled = !canApprove || streamingSuggestion;

  return (
    <footer className={cn(styles.footer, "overflow-hidden")}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={group}
          initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
          animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={rowSpring(reduced)}
        >
          {draft ? (
            <div className={styles.draftActions}>
              <button
                type="button"
                data-plan-add=""
                className={cn(styles.button, styles.buttonSecondary, styles.buttonSecondaryHover)}
                onClick={onAdd}
              >
                <Plus size={14} strokeWidth={1.9} aria-hidden="true" />
                {labels.addStep}
              </button>
              <button
                type="button"
                data-plan-keep=""
                className={cn(styles.button, styles.buttonSecondary, styles.buttonSecondaryHover)}
                aria-disabled={streamingSuggestion || undefined}
                onClick={() => {
                  if (!streamingSuggestion) onKeepPlanning();
                }}
              >
                <Sparkles size={14} strokeWidth={1.75} aria-hidden="true" />
                <FadingLabel
                  text={streamingSuggestion ? labels.planning : labels.keepPlanning}
                  reduced={reduced}
                />
              </button>
              <button
                type="button"
                data-plan-approve=""
                className={cn(styles.button, styles.buttonPrimary, styles.buttonPrimaryHover)}
                aria-disabled={approveDisabled || undefined}
                onClick={() => {
                  if (!approveDisabled) onApprove();
                }}
              >
                <Check size={14} strokeWidth={2} aria-hidden="true" />
                {labels.approvePlan}
              </button>
            </div>
          ) : finished ? (
            <div className={styles.footerRow}>
              <div className={styles.doneSummary}>
                <p className={styles.doneMeta}>{labels.doneIn(formatDuration(totalTime))}</p>
                {summaryText ? (
                  <p className={styles.doneSummaryText}>
                    <StreamingText text={summaryText} reduced={reduced} label={summaryText} />
                  </p>
                ) : null}
              </div>
              {showStartOver ? (
                <button
                  type="button"
                  data-plan-restart=""
                  className={cn(styles.button, styles.buttonSecondary, styles.buttonSecondaryHover)}
                  onClick={onStartOver}
                >
                  <RotateCcw
                    size={13}
                    strokeWidth={1.8}
                    className="rtl:-scale-x-100"
                    aria-hidden="true"
                  />
                  {labels.startOver}
                </button>
              ) : null}
            </div>
          ) : (
            <div className={styles.footerRow}>
              <span className={styles.footerNote} aria-hidden="true">
                {paused ? labels.pausedNote : labels.workingNote}
              </span>
              <button
                type="button"
                data-plan-pause=""
                className={cn(styles.button, styles.buttonSecondary, styles.buttonSecondaryHover)}
                onClick={onPauseToggle}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={paused ? "resume" : "pause"}
                    className="grid place-items-center"
                    initial={{ opacity: 0, scale: reduced ? 1 : 0.75 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: reduced ? 1 : 0.75 }}
                    transition={reduced ? { duration: 0 } : planFade}
                    aria-hidden="true"
                  >
                    {paused ? (
                      <Play size={13} strokeWidth={1.9} className="rtl:rotate-180" />
                    ) : (
                      <Pause size={13} strokeWidth={1.9} />
                    )}
                  </motion.span>
                </AnimatePresence>
                <FadingLabel text={paused ? labels.resume : labels.pause} reduced={reduced} />
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </footer>
  );
}
