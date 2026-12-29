import { Square, TextCursorInput } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode, RefObject } from "react";
import { ChangeCard, DottedSparkle, ErrorCard } from "./change-card";
import { cn } from "./cn";
import type { SidePanelLabels } from "./labels";
import { MUTED } from "./page-view";
import type { PageBlock, Turn } from "./types";

function AnswerText({ turn }: { turn: Turn }) {
  const reduced = useReducedMotion();
  return (
    <div className="text-[13px] leading-[1.55] whitespace-pre-wrap text-foreground">
      {turn.chunks.map((chunk, i) => (
        <motion.span
          key={i}
          initial={{ opacity: reduced ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduced ? 0 : 0.15 }}
        >
          {chunk}
        </motion.span>
      ))}
    </div>
  );
}

export function TurnView({
  turn,
  mark,
  labels,
  model,
  before,
  applyRef,
  onApply,
  onDiscard,
  onRetry,
}: {
  turn: Turn;
  mark: ReactNode;
  labels: SidePanelLabels;
  model: string;
  before: PageBlock | undefined;
  applyRef?: RefObject<HTMLButtonElement | null>;
  onApply: () => void;
  onDiscard: () => void;
  onRetry: () => void;
}) {
  return (
    <li className="flex flex-col gap-2.5">
      <div className="flex flex-col items-end gap-1.5">
        {turn.selectionLabel ? (
          <span className="flex h-6 items-center gap-[5px] rounded-full border border-accent/30 bg-[color-mix(in_oklab,var(--accent)_10%,transparent)] px-[9px] text-[12px] leading-4 font-medium text-accent">
            <TextCursorInput aria-hidden className="size-3" />
            {labels.selectionChip(turn.selectionLabel)}
          </span>
        ) : null}
        <p className="max-w-[85%] rounded-lg bg-surface-muted px-3 py-[7px] text-[13px] leading-[1.45] text-foreground">
          {turn.prompt}
        </p>
      </div>
      <div className="flex flex-col gap-2.5">
        {turn.status === "reading" ? (
          <p
            className={cn(
              "flex h-5 animate-pulse items-center gap-[7px] text-[13px] leading-[1.55]",
              MUTED,
            )}
          >
            <DottedSparkle className="text-[color-mix(in_oklab,var(--accent)_55%,var(--background))]" />
            {labels.readingPage}
          </p>
        ) : (
          <div aria-hidden className="flex h-5 items-center">
            <span className="flex size-3.5 items-center justify-center">
              {mark}
            </span>
          </div>
        )}
        {turn.chunks.length ? <AnswerText turn={turn} /> : null}
        {turn.status === "stopped" ? (
          <p
            className={cn(
              "flex items-center gap-1.5 text-[12px] leading-[1.45]",
              MUTED,
            )}
          >
            <Square aria-hidden className="size-3" />
            {labels.stopped}
          </p>
        ) : null}
        {turn.status === "error" ? (
          <ErrorCard
            detail={turn.errorDetail ?? ""}
            model={model}
            labels={labels}
            onRetry={onRetry}
          />
        ) : null}
        {turn.change && turn.status === "done" ? (
          <ChangeCard
            turn={turn}
            before={before}
            labels={labels}
            applyRef={applyRef}
            onApply={onApply}
            onDiscard={onDiscard}
          />
        ) : null}
      </div>
    </li>
  );
}

