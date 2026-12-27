"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { styles } from "./agent-status.classes";
import { PanelControls } from "./agent-status-controls";
import { StepList, StepProgress } from "./agent-status-steps";
import { emptyStepsText, fillTemplate } from "./labels";
import { motionTokens } from "./motion";
import type { AgentStatusLabels, AgentStatusState, AgentStep } from "./types";

export interface PanelContentProps {
  status: AgentStatusState;
  steps: AgentStep[];
  maxSteps: number;
  progress?: { value: number; total: number };
  since: (start?: number | Date) => number;
  agentName: string;
  labels: AgentStatusLabels;
  reduced: boolean;
  compact: boolean;
  onPause?: () => void;
  onResume?: () => void;
  onStop?: () => void;
  onApprove?: () => void;
  onDeny?: () => void;
  onRetry?: () => void;
  onOpenRun?: () => void;
  openConfirmed: boolean;
  onOpenRunClick: () => void;
  onLeave: () => void;
}

export interface AgentStatusPanelProps extends PanelContentProps {
  panelId: string;
  onHeightChange: (height: number) => void;
}

export function AgentStatusPanel({
  panelId,
  onHeightChange,
  status,
  steps,
  maxSteps,
  progress,
  since,
  agentName,
  labels,
  reduced,
  compact,
  onPause,
  onResume,
  onStop,
  onApprove,
  onDeny,
  onRetry,
  onOpenRun,
  openConfirmed,
  onOpenRunClick,
  onLeave,
}: AgentStatusPanelProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const hasRun = steps.some(step => step.status !== "pending");
  const liveProgress = status === "working" || status === "paused" ? progress : undefined;

  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const measure = () => onHeightChange(body.offsetHeight);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(body);
    return () => observer.disconnect();
  }, [onHeightChange]);

  return (
    <motion.div
      ref={bodyRef}
      id={panelId}
      role="region"
      aria-label={fillTemplate(labels.panelRegion, { agent: agentName })}
      className={styles.body}
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: {
          duration: reduced ? 0 : 0.2,
          delay: reduced ? 0 : 0.08,
          ease: [...motionTokens.ease.standard],
        },
      }}
      exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.1 } }}
    >
      {hasRun ? (
        <>
          <StepProgress
            steps={steps}
            progress={progress}
            agentName={agentName}
            labels={labels}
          />
          <StepList
            steps={steps}
            maxSteps={maxSteps}
            status={status}
            progress={liveProgress}
            since={since}
            reduced={reduced}
            labels={labels}
          />
        </>
      ) : (
        <p className={styles.empty}>{emptyStepsText(status, agentName, labels)}</p>
      )}
      <PanelControls
        status={status}
        labels={labels}
        reduced={reduced}
        compact={compact}
        hasRunSteps={hasRun}
        onPause={onPause}
        onResume={onResume}
        onStop={onStop}
        onApprove={onApprove}
        onDeny={onDeny}
        onRetry={onRetry}
        onOpenRun={onOpenRun}
        openConfirmed={openConfirmed}
        onOpenRunClick={onOpenRunClick}
        onLeave={onLeave}
      />
    </motion.div>
  );
}
