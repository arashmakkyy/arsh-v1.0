"use client";

import { AnimatePresence } from "motion/react";
import {
  ArrowUpRight,
  Check,
  Pause,
  Play,
  RotateCcw,
  Square,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "./cn";
import { styles } from "./agent-status.classes";
import { ActionButton, FooterSlot } from "./agent-status-action-button";
import type { AgentStatusLabels, AgentStatusState } from "./types";

interface FooterAction {
  id: string;
  label: string;
  Icon: LucideIcon;
  accent?: boolean;
  run: () => void;
}

function resolveFooterActions(
  status: AgentStatusState,
  labels: AgentStatusLabels,
  handlers: Pick<PanelControlsProps, "onPause" | "onResume" | "onApprove" | "onDeny" | "onRetry" | "onStop">,
): { primary?: FooterAction; secondary?: FooterAction } {
  const { onPause, onResume, onApprove, onDeny, onRetry, onStop } = handlers;
  let primary: FooterAction | undefined;
  let secondary: FooterAction | undefined;
  if (status === "working" && onPause) {
    primary = { id: "pause", label: labels.pause, Icon: Pause, run: onPause };
  } else if (status === "paused" && onResume) {
    primary = { id: "resume", label: labels.resume, Icon: Play, accent: true, run: onResume };
  } else if (status === "needs-input" && onApprove) {
    primary = { id: "approve", label: labels.approve, Icon: Check, accent: true, run: onApprove };
  } else if (status === "failed" && onRetry) {
    primary = { id: "retry", label: labels.retry, Icon: RotateCcw, accent: true, run: onRetry };
  }
  if ((status === "working" || status === "paused") && onStop) {
    secondary = { id: "stop", label: labels.stop, Icon: Square, run: onStop };
  } else if (status === "needs-input" && onDeny) {
    secondary = { id: "deny", label: labels.deny, Icon: X, run: onDeny };
  }
  return { primary, secondary };
}

export interface PanelControlsProps {
  status: AgentStatusState;
  labels: AgentStatusLabels;
  reduced: boolean;
  hasRunSteps: boolean;
  onPause?: () => void;
  onResume?: () => void;
  onStop?: () => void;
  onApprove?: () => void;
  onDeny?: () => void;
  onRetry?: () => void;
  onOpenRun?: () => void;
  openConfirmed: boolean;
  onOpenRunClick: () => void;
  compact: boolean;
  onLeave: () => void;
}

export function PanelControls({
  status,
  labels,
  reduced,
  hasRunSteps,
  onOpenRun,
  openConfirmed,
  onOpenRunClick,
  compact,
  onLeave,
  ...handlers
}: PanelControlsProps) {
  const { primary, secondary } = resolveFooterActions(status, labels, handlers);
  const showOpen = Boolean(onOpenRun && hasRunSteps);
  if (!primary && !secondary && !showOpen) return null;
  const openLabel = openConfirmed ? labels.opened : labels.openRun;

  return (
    <div className={styles.footer}>
      <AnimatePresence mode="popLayout" initial={false}>
        {primary ? (
          <FooterSlot key="primary" reduced={reduced} onLeave={onLeave}>
            <ActionButton
              footer
              variant={primary.accent ? "accent" : "secondary"}
              icon={<primary.Icon className={styles.icon} strokeWidth={1.75} aria-hidden="true" />}
              phase={primary.id}
              reduced={reduced}
              onClick={primary.run}
            >
              {primary.label}
            </ActionButton>
          </FooterSlot>
        ) : null}
        {secondary ? (
          <FooterSlot key="secondary" reduced={reduced} onLeave={onLeave}>
            <ActionButton
              footer
              variant="secondary"
              icon={<secondary.Icon className={styles.icon} strokeWidth={1.75} aria-hidden="true" />}
              phase={secondary.id}
              reduced={reduced}
              onClick={secondary.run}
            >
              {secondary.label}
            </ActionButton>
          </FooterSlot>
        ) : null}
      </AnimatePresence>
      {showOpen && onOpenRun ? (
        <ActionButton
          footer
          compact={compact}
          variant="ghost"
          icon={
            openConfirmed ? (
              <Check className={styles.icon} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <ArrowUpRight className={styles.icon} strokeWidth={1.75} aria-hidden="true" />
            )
          }
          phase={openConfirmed ? "opened" : "open"}
          iconPosition={openConfirmed ? "start" : "end"}
          ariaLabel={openLabel}
          reduced={reduced}
          className={cn(styles.open, compact && styles.openIcon)}
          onClick={onOpenRunClick}
        >
          {openLabel}
        </ActionButton>
      ) : null}
    </div>
  );
}
