"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { AnswerView } from "./answer-view";
import type { AiCommandLabels, AiCommandModel, AiCommandSource } from "./types";
import type { AskState } from "./use-answer";

export type CommandViewKey = "search" | "prompt" | "answer";

export interface CommandViewProps {
  viewKey: CommandViewKey;
  reduced: boolean;
  emptyText: string;
  ask: AskState;
  model: AiCommandModel;
  labels: AiCommandLabels;
  thinkingLabel: string;
  activeSourceId: string | null;
  onHighlightSource: (id: string | null) => void;
  onSelectSource: (source: AiCommandSource) => void;
  onCopy: () => void;
  /** The active listbox, shared between search, suggested questions, and answer next steps. */
  options: ReactNode;
}

const enterTransition = {
  duration: 0.16,
  ease: [...motionTokens.ease.enter] as [number, number, number, number],
};

/** Overlapping views inside one fixed-height scroll area, fading and rising 2px on change. */
export function CommandView({
  viewKey,
  reduced,
  emptyText,
  ask,
  model,
  labels,
  thinkingLabel,
  activeSourceId,
  onHighlightSource,
  onSelectSource,
  onCopy,
  options,
}: CommandViewProps) {
  return (
    <div className="relative h-[var(--aic-height)] shrink-0">
      <AnimatePresence initial={false}>
        <motion.div
          key={viewKey}
          data-view={viewKey}
          data-ai-command-scroll=""
          className="absolute inset-0 overflow-x-hidden overflow-y-auto overscroll-contain p-2 [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin]"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={
            reduced
              ? { opacity: 0, transition: { duration: 0.06 } }
              : { opacity: 0, transition: { duration: 0.1, ease: [...motionTokens.ease.standard] } }
          }
          transition={pickTransition(reduced, enterTransition, { duration: 0.12 })}
        >
          {viewKey === "answer" ? (
            <AnswerView
              ask={ask}
              model={model}
              labels={labels}
              thinkingLabel={thinkingLabel}
              reduced={reduced}
              activeSourceId={activeSourceId}
              onHighlightSource={onHighlightSource}
              onSelectSource={onSelectSource}
              onCopy={onCopy}
              options={options}
            />
          ) : options ? (
            options
          ) : (
            <div className="flex h-full items-center justify-center px-6 text-center text-[13px] text-muted">
              {emptyText}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
