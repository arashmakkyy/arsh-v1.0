"use client";

import { AnimatePresence, motion } from "motion/react";
import { CircleCheck, LoaderCircle, UserRound, UserRoundX } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { cn } from "./cn";
import { DEFAULT_LABELS, statusLabel } from "./defaults";
import { Avatar, ClaudeMark } from "./marks";
import type { HandoffAgent, HandoffAssistant, HandoffStage } from "./types";

const BADGE_BASE =
  "inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-pill border px-2.5 text-xs font-medium leading-none";

const BADGE_TONE: Record<HandoffStage, string> = {
  assistant: "border-border bg-surface-muted/70 text-secondary",
  transferring: "border-accent/25 bg-accent-subtle text-foreground",
  connected: "border-success/25 bg-success/10 text-success",
  resolved: "border-success/25 bg-success/10 text-success",
  unavailable: "border-warning/25 bg-warning/10 text-warning",
};

function BadgeBody({
  stage,
  assistant,
  agent,
}: {
  stage: HandoffStage;
  assistant?: HandoffAssistant;
  agent?: HandoffAgent;
}) {
  switch (stage) {
    case "assistant":
      return (
        <>
          <span
            aria-hidden="true"
            className="inline-grid size-3.5 shrink-0 place-items-center"
          >
            {assistant?.mark ?? <ClaudeMark />}
          </span>
          <span>{DEFAULT_LABELS.assistantRole}</span>
        </>
      );
    case "transferring":
      return (
        <>
          <LoaderCircle
            size={13}
            strokeWidth={2.2}
            aria-hidden="true"
            className="arsh-handoff-loop arsh-handoff-spin shrink-0"
          />
          <span>{DEFAULT_LABELS.status.transferring}</span>
        </>
      );
    case "connected":
      return (
        <>
          {agent ? (
            <Avatar
              name={agent.name}
              src={agent.avatar}
              className="size-[18px] border-0 text-[8px]"
            />
          ) : (
            <UserRound size={13} strokeWidth={2.2} aria-hidden="true" className="shrink-0" />
          )}
          <span>{statusLabel("connected", agent?.name)}</span>
        </>
      );
    case "resolved":
      return (
        <>
          {agent ? (
            <Avatar
              name={agent.name}
              src={agent.avatar}
              className="size-[18px] border-0 text-[8px]"
            />
          ) : null}
          <CircleCheck size={13} strokeWidth={2.2} aria-hidden="true" className="shrink-0" />
          <span>{DEFAULT_LABELS.status.resolved}</span>
        </>
      );
    case "unavailable":
      return (
        <>
          <UserRoundX size={13} strokeWidth={2.2} aria-hidden="true" className="shrink-0" />
          <span>{DEFAULT_LABELS.status.unavailable}</span>
        </>
      );
  }
}

export interface StatusBadgeProps {
  stage: HandoffStage;
  assistant?: HandoffAssistant;
  agent?: HandoffAgent;
  reduced: boolean;
}

export function StatusBadge({
  stage,
  assistant,
  agent,
  reduced,
}: StatusBadgeProps) {
  const enter = pickTransition(reduced, {
    duration: 0.16,
    ease: [...motionTokens.ease.enter] as [number, number, number, number],
  });
  const exit = pickTransition(
    reduced,
    {
      duration: 0.1,
      ease: [...motionTokens.ease.exit] as [number, number, number, number],
    },
    { duration: 0.08 },
  );

  return (
    <span className="relative inline-grid shrink-0 justify-items-end">
      <AnimatePresence initial={false}>
        <motion.span
          key={stage}
          className={cn("col-start-1 row-start-1", BADGE_BASE, BADGE_TONE[stage])}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0, transition: enter }}
          exit={
            reduced
              ? { opacity: 0, transition: exit }
              : { opacity: 0, y: -2, transition: exit }
          }
        >
          <BadgeBody stage={stage} assistant={assistant} agent={agent} />
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
