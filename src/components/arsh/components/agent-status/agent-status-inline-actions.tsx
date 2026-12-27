"use client";

import { useEffect, useRef } from "react";
import { motion, useIsPresent } from "motion/react";
import { Check, RotateCcw, X } from "lucide-react";
import { styles } from "./agent-status.classes";
import { ActionButton } from "./agent-status-action-button";
import { motionTokens } from "./motion";
import type { AgentStatusLabels, AgentStatusState } from "./types";

export function inlineActionMode(input: {
  status: AgentStatusState;
  canApprove: boolean;
  canDeny: boolean;
  canRetry: boolean;
}): "approval" | "retry" | null {
  if (input.status === "needs-input" && (input.canApprove || input.canDeny)) return "approval";
  if (input.status === "failed" && input.canRetry) return "retry";
  return null;
}

export interface InlineActionsProps {
  status: AgentStatusState;
  compact: boolean;
  canApprove: boolean;
  canDeny: boolean;
  canRetry: boolean;
  labels: AgentStatusLabels;
  reduced: boolean;
  onApprove?: () => void;
  onDeny?: () => void;
  onRetry?: () => void;
  onLeave?: () => void;
  measuring?: boolean;
}

export function InlineActions({
  status,
  compact,
  canApprove,
  canDeny,
  canRetry,
  labels,
  reduced,
  onApprove,
  onDeny,
  onRetry,
  onLeave,
  measuring = false,
}: InlineActionsProps) {
  const mode = inlineActionMode({ status, canApprove, canDeny, canRetry });
  const ref = useRef<HTMLSpanElement>(null);
  const isPresent = useIsPresent();
  useEffect(() => {
    if (!isPresent && ref.current?.contains(document.activeElement)) onLeave?.();
  }, [isPresent, onLeave]);
  if (!mode) return null;
  const tabIndex = measuring ? -1 : undefined;

  const content = (
    <>
      {mode === "approval" && canDeny ? (
        <ActionButton
          variant="secondary"
          compact={compact}
          icon={compact ? <X className={styles.icon} strokeWidth={1.75} aria-hidden="true" /> : null}
          phase="deny"
          ariaLabel={labels.deny}
          tabIndex={tabIndex}
          reduced={reduced}
          onClick={onDeny}
        >
          {labels.deny}
        </ActionButton>
      ) : null}
      {mode === "approval" && canApprove ? (
        <ActionButton
          variant="accent"
          compact={compact}
          icon={compact ? <Check className={styles.icon} strokeWidth={1.75} aria-hidden="true" /> : null}
          phase="approve"
          ariaLabel={labels.approve}
          tabIndex={tabIndex}
          reduced={reduced}
          onClick={onApprove}
        >
          {labels.approve}
        </ActionButton>
      ) : null}
      {mode === "retry" ? (
        <ActionButton
          variant="accent"
          compact={compact}
          icon={<RotateCcw className={styles.icon} strokeWidth={1.75} aria-hidden="true" />}
          phase="retry"
          ariaLabel={labels.retry}
          tabIndex={tabIndex}
          reduced={reduced}
          onClick={onRetry}
        >
          {labels.retry}
        </ActionButton>
      ) : null}
    </>
  );

  if (measuring) {
    return (
      <span ref={ref} className={styles.actions}>
        {content}
      </span>
    );
  }

  return (
    <motion.span
      ref={ref}
      className={styles.actions}
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: {
          duration: reduced ? 0 : motionTokens.duration.fast,
          delay: reduced ? 0 : 0.06,
          ease: [...motionTokens.ease.standard],
        },
      }}
      exit={{
        opacity: 0,
        transition: {
          duration: reduced ? 0 : 0.1,
          ease: [...motionTokens.ease.standard],
        },
      }}
    >
      {content}
    </motion.span>
  );
}
