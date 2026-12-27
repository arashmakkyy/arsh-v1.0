"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Undo2 } from "lucide-react";
import Button from "../button";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { ui } from "./labels";

const ENTER_EASE: [number, number, number, number] = [...motionTokens.ease.enter];
const EXIT_EASE: [number, number, number, number] = [...motionTokens.ease.exit];
const ACTION =
  "shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]";

export interface ReviewBarProps {
  visible: boolean;
  count: number;
  agentName: string;
  reduced: boolean;
  onUndo: () => void;
  onAccept: () => void;
}

/** Floating review bar: rises 8px and fades in over 200ms. */
export function ReviewBar({ visible, count, agentName, reduced, onUndo, onAccept }: ReviewBarProps) {
  const enter = pickTransition(
    reduced,
    { duration: 0.2, ease: ENTER_EASE },
    motionTokens.reduced.instant,
  );
  const exit = pickTransition(
    reduced,
    { duration: 0.12, ease: EXIT_EASE },
    motionTokens.reduced.instant,
  );

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="review-bar"
          className="pointer-events-none absolute inset-x-0 bottom-3 z-30 flex justify-center px-3"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: enter }}
          exit={reduced ? { opacity: 0, transition: exit } : { opacity: 0, y: 6, transition: exit }}
        >
          <div className="pointer-events-auto flex max-w-full items-center gap-0.5 rounded-panel border border-border bg-surface-raised/95 p-1.5 shadow-floating backdrop-blur-sm">
            <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap ps-2 pe-1 text-xs font-medium leading-none text-foreground">
              <span>{ui.changes(count)}</span>
              <span
                aria-hidden="true"
                className="inline-flex items-center gap-1.5 text-muted [@container(max-width:480px)]:hidden"
              >
                <span>&middot;</span>
                <span>{ui.by(agentName)}</span>
              </span>
            </span>
            <span aria-hidden="true" className="mx-0.5 h-5 w-px flex-none bg-border" />
            <Button variant="ghost" size="sm" type="button" className={ACTION} onClick={onUndo}>
              <Undo2 size={13} aria-hidden="true" />
              {ui.undo}
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="button"
              aria-label={ui.accept}
              className={ACTION}
              onClick={onAccept}
            >
              <Check size={14} aria-hidden="true" />
              <span className="[@container(max-width:380px)]:hidden">{ui.accept}</span>
              <span className="hidden [@container(max-width:380px)]:inline">{ui.acceptShort}</span>
            </Button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
