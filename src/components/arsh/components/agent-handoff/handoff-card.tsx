"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  LoaderCircle,
  RotateCw,
  ShieldCheck,
  UserRoundX,
  X,
} from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { cn } from "./cn";
import { DEFAULT_LABELS, FALLBACK_AGENT } from "./defaults";
import { Avatar } from "./marks";
import type { HandoffAgent, HandoffStage, HandoffSummary } from "./types";

type CardStage = Exclude<HandoffStage, "assistant">;

export interface HandoffCardProps {
  stage: CardStage;
  summary?: HandoffSummary;
  agent?: HandoffAgent;
  providerName: string;
  replyEstimate: string;
  reduced: boolean;
  onCancelTransfer?: () => void;
  onRetry?: () => void;
}

function CardHeading({
  stage,
  agent,
  providerName,
  replyEstimate,
}: {
  stage: CardStage;
  agent?: HandoffAgent;
  providerName: string;
  replyEstimate: string;
}) {
  if (stage === "connected" || stage === "resolved") {
    const person = agent ?? FALLBACK_AGENT;
    return (
      <div className="flex min-w-0 items-center gap-2.5">
        <Avatar
          name={person.name}
          src={person.avatar}
          className="size-8 text-[10px]"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold leading-tight text-foreground">
            {person.name}
          </p>
          <p className="mt-1 truncate text-xs leading-none text-muted">
            {DEFAULT_LABELS.agentMeta(person.role, providerName)}
          </p>
        </div>
      </div>
    );
  }

  if (stage === "unavailable") {
    return (
      <div className="flex min-w-0 items-start gap-2.5">
        <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-warning/10 text-warning">
          <UserRoundX size={14} strokeWidth={2} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-tight text-foreground">
            {DEFAULT_LABELS.status.unavailable}
          </p>
          <p className="mt-1 text-xs leading-4 text-muted">
            {DEFAULT_LABELS.unavailableNote(providerName)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 items-start gap-2.5">
      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-accent-subtle text-accent">
        <LoaderCircle
          size={14}
          strokeWidth={2.2}
          aria-hidden="true"
          className="arsh-handoff-loop arsh-handoff-spin"
        />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold leading-tight text-foreground">
          {DEFAULT_LABELS.transferTitle}
        </p>
        <p className="mt-1 text-xs leading-4 text-muted">
          {DEFAULT_LABELS.transferMeta(providerName, replyEstimate)}
        </p>
      </div>
    </div>
  );
}

export function HandoffCard({
  stage,
  summary,
  agent,
  providerName,
  replyEstimate,
  reduced,
  onCancelTransfer,
  onRetry,
}: HandoffCardProps) {
  const [open, setOpen] = useState(true);
  const summaryId = useId();
  const enter = pickTransition(reduced, {
    duration: motionTokens.duration.standard,
    ease: [...motionTokens.ease.enter] as [number, number, number, number],
  });
  const collapse = pickTransition(
    reduced,
    { type: "spring", visualDuration: 0.24, bounce: 0 },
    { duration: 0.12, ease: [...motionTokens.ease.standard] as [number, number, number, number] },
  );

  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={enter}
      className="overflow-hidden rounded-panel border border-border bg-surface-muted shadow-resting"
    >
      <div className="flex items-start justify-between gap-3 p-3.5 [@container(max-width:400px)]:gap-2.5 [@container(max-width:400px)]:p-3">
        <div className="min-w-0 flex-1">
          <CardHeading
            stage={stage}
            agent={agent}
            providerName={providerName}
            replyEstimate={replyEstimate}
          />
        </div>

        {stage === "transferring" && onCancelTransfer ? (
          <button
            type="button"
            onClick={onCancelTransfer}
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-control border border-border bg-surface px-2.5 text-xs font-medium text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface-muted motion-reduce:transition-none"
          >
            <X size={12} strokeWidth={2.2} aria-hidden="true" />
            {DEFAULT_LABELS.cancel}
          </button>
        ) : null}

        {stage === "unavailable" && onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-control bg-accent px-2.5 text-xs font-medium text-accent-foreground transition-[background-color,transform] hover:bg-accent-strong active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface-muted motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <RotateCw size={12} strokeWidth={2.2} aria-hidden="true" />
            {DEFAULT_LABELS.retry}
          </button>
        ) : null}
      </div>

      {summary ? (
        <div className="border-t border-border-subtle">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={summaryId}
            onClick={() => setOpen((value) => !value)}
            className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-start text-xs font-medium text-secondary transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset motion-reduce:transition-none [@container(max-width:400px)]:px-3"
          >
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <ShieldCheck
                size={13}
                strokeWidth={2}
                aria-hidden="true"
                className="shrink-0 text-accent"
              />
              <span className="truncate">{DEFAULT_LABELS.summaryToggle}</span>
            </span>
            <ChevronDown
              size={14}
              strokeWidth={2}
              aria-hidden="true"
              className={cn(
                "shrink-0 transition-transform duration-200 motion-reduce:transition-none",
                open ? "rotate-180" : "rotate-0",
              )}
            />
          </button>

          <AnimatePresence initial={false}>
            {open ? (
              <motion.div
                id={summaryId}
                key="summary"
                initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={collapse}
                className="overflow-hidden"
              >
                <div className="border-t border-border-subtle px-3.5 pb-3.5 pt-3 [@container(max-width:400px)]:px-3 [@container(max-width:400px)]:pb-3">
                  <p className="text-xs leading-[1.55] text-secondary">{summary.issue}</p>
                  {summary.fields && summary.fields.length > 0 ? (
                    <dl className="mt-2.5 grid grid-cols-1 gap-2 [@container(min-width:420px)]:grid-cols-2">
                      {summary.fields.map((field, index) => (
                        <div
                          key={`${field.label}-${index}`}
                          className="min-w-0 rounded-control border border-border-subtle bg-surface px-2.5 py-2"
                        >
                          <dt className="text-[10px] font-medium uppercase tracking-wide text-muted">
                            {field.label}
                          </dt>
                          <dd className="mt-0.5 text-xs font-medium leading-snug text-foreground [overflow-wrap:anywhere]">
                            {field.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      ) : null}
    </motion.div>
  );
}
