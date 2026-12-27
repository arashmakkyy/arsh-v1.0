"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  CircleAlert,
  Inbox,
  RotateCcw,
  Sparkles,
  Square,
  SquarePen,
  Undo2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { TextShimmer } from "../text-shimmer";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { ActionButton } from "./action-button";
import { AgentMark } from "./agent-mark";
import { cn } from "./cn";
import { statusLabel, ui } from "./labels";
import type { AgentCursorPhase, AgentEdit, DocBlock } from "./types";

const TERMINAL_ICONS: Partial<Record<AgentCursorPhase, LucideIcon>> = {
  idle: Sparkles,
  review: SquarePen,
  accepted: Check,
  reverted: Undo2,
  stopped: Square,
  empty: Inbox,
  error: CircleAlert,
};

const ENTER_EASE: [number, number, number, number] = [...motionTokens.ease.enter];
const EXIT_EASE: [number, number, number, number] = [...motionTokens.ease.exit];

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export interface AgentCursorHeaderProps {
  phase: AgentCursorPhase;
  agentName: string;
  agentMark?: ReactNode;
  collaborator: { name: string; avatar?: string } | null;
  editCount: number;
  edit?: AgentEdit | null;
  blockType?: DocBlock["type"];
  section?: string;
  autoPlay: boolean;
  reduced: boolean;
  onStop: () => void;
  onStart: () => void;
}

interface HeaderAction {
  key: string;
  variant: "ghost" | "accent";
  label: string;
  icon: ReactNode;
  onClick: () => void;
}

export function AgentCursorHeader({
  phase,
  agentName,
  agentMark,
  collaborator,
  editCount,
  edit,
  blockType,
  section,
  autoPlay,
  reduced,
  onStop,
  onStart,
}: AgentCursorHeaderProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const running = phase === "thinking" || phase === "editing";
  const canRepeat = phase === "accepted" || phase === "reverted" || phase === "stopped" || phase === "empty";
  const label = statusLabel(phase, { agentName, editCount, edit, blockType, section });
  const Icon = running ? undefined : TERMINAL_ICONS[phase];
  const iconTone = phase === "accepted" ? "text-success" : phase === "error" ? "text-danger" : "text-muted";
  const showImage = Boolean(collaborator?.avatar) && failedSrc !== collaborator?.avatar;
  const statusKey = running ? `active:${label}` : phase;

  const enter = pickTransition(reduced, { duration: 0.16, ease: ENTER_EASE }, motionTokens.reduced.instant);
  const exit = pickTransition(reduced, { duration: 0.1, ease: EXIT_EASE }, motionTokens.reduced.instant);

  let action: HeaderAction | null = null;
  if (running) {
    action = {
      key: "stop",
      variant: "ghost",
      label: ui.stop,
      icon: <Square size={14} strokeWidth={1.6} aria-hidden="true" />,
      onClick: onStop,
    };
  } else if (phase === "error") {
    action = {
      key: "retry",
      variant: "ghost",
      label: ui.retry,
      icon: <RotateCcw size={14} strokeWidth={1.6} aria-hidden="true" />,
      onClick: onStart,
    };
  } else if (phase === "idle" && !autoPlay) {
    action = {
      key: "ask",
      variant: "accent",
      label: ui.ask,
      icon: <Sparkles size={14} strokeWidth={1.6} aria-hidden="true" />,
      onClick: onStart,
    };
  } else if (canRepeat) {
    action = {
      key: "again",
      variant: "ghost",
      label: ui.runAgain,
      icon: <RotateCcw size={14} strokeWidth={1.6} aria-hidden="true" />,
      onClick: onStart,
    };
  }

  return (
    <header className="arsh-agent-cursor-header relative z-[1] flex h-14 items-center gap-3 border-b border-border-subtle ps-4 pe-3 [@container(max-width:320px)]:gap-1.5 [@container(max-width:320px)]:ps-2 [@container(max-width:320px)]:pe-2">
      <div className="arsh-agent-cursor-stack flex flex-none items-center">
        <span
          data-working={running ? "true" : "false"}
          role="img"
          aria-label={agentName}
          className="arsh-agent-cursor-agent-avatar relative z-[1] grid size-7 flex-none place-items-center rounded-full bg-surface-muted text-[var(--arsh-agent-color)] shadow-[0_0_0_2px_var(--surface)] [&_svg]:size-4"
        >
          {agentMark ?? <AgentMark />}
        </span>
        {collaborator ? (
          <span
            role="img"
            aria-label={collaborator.name}
            className="arsh-agent-cursor-stack-avatar relative grid size-7 flex-none place-items-center overflow-hidden rounded-full border border-border bg-surface-muted ms-[-6px] shadow-[0_0_0_2px_var(--surface)]"
          >
            {showImage ? (
              <img
                src={collaborator.avatar}
                alt=""
                draggable={false}
                className="absolute inset-0 size-full object-cover"
                onError={() => setFailedSrc(collaborator.avatar ?? null)}
              />
            ) : (
              <span className="text-[11px] font-medium leading-none text-secondary">{initials(collaborator.name)}</span>
            )}
          </span>
        ) : null}
      </div>

      <div
        aria-hidden="true"
        className="arsh-agent-cursor-status relative flex h-5 min-w-0 flex-1 items-center text-xs leading-5 text-secondary"
      >
        <span className="arsh-agent-cursor-status-track relative inline-grid max-w-full overflow-hidden">
          <AnimatePresence initial={false}>
            <motion.span
              key={statusKey}
              className="arsh-agent-cursor-status-inner col-start-1 row-start-1 inline-flex min-w-0 max-w-full items-center gap-1.5 whitespace-nowrap"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0, transition: enter }}
              exit={reduced ? { opacity: 0, transition: exit } : { opacity: 0, y: -4, transition: exit }}
            >
              {Icon ? (
                <span className={cn("arsh-agent-cursor-status-icon inline-flex flex-none", iconTone)}>
                  <Icon size={14} strokeWidth={1.6} aria-hidden="true" />
                </span>
              ) : null}
              <span className="arsh-agent-cursor-status-label min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">
                {running ? <TextShimmer active>{label}</TextShimmer> : label}
              </span>
            </motion.span>
          </AnimatePresence>
        </span>
      </div>

      <div className="arsh-agent-cursor-action flex flex-none justify-end">
        <AnimatePresence initial={false} mode="popLayout">
          {action ? (
            <motion.span
              key={action.key}
              className="inline-flex"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0, transition: enter }}
              exit={reduced ? { opacity: 0, transition: exit } : { opacity: 0, y: -4, transition: exit }}
            >
              <ActionButton variant={action.variant} onClick={action.onClick}>
                {action.icon}
                {action.label}
              </ActionButton>
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
