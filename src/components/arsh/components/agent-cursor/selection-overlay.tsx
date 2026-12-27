"use client";

import { AnimatePresence, motion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { tint } from "./helpers";
import type { LineRect } from "./geometry";

export interface SelectionSpec {
  key: string;
  lines: LineRect[];
}

export interface SelectionOverlayProps {
  selection: SelectionSpec | null;
  color: string;
  rtl: boolean;
  reduced: boolean;
  speed: number;
}

/** Selection fills line by line in step with the drag: 420ms lead plus 140ms per line. */
export function SelectionOverlay({ selection, color, rtl, reduced, speed }: SelectionOverlayProps) {
  const lineSeconds = 0.14 / speed;
  const leadMs = 420 / speed;
  const stepMs = 140 / speed;

  return (
    <AnimatePresence>
      {selection && selection.lines.length > 0 ? (
        <motion.div
          key={selection.key}
          className="pointer-events-none absolute inset-0"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: reduced ? 0 : motionTokens.duration.fast } }}
          aria-hidden="true"
        >
          {selection.lines.map((line, index) => {
            const delay = (leadMs + index * stepMs) / 1000;
            return (
              <motion.span
                key={index}
                className="arsh-agent-cursor-selection absolute rounded-[3px]"
                style={{
                  insetInlineStart: line.x0,
                  top: line.y,
                  width: Math.max(0, line.x1 - line.x0),
                  height: line.height,
                  backgroundColor: tint(color, 24),
                  transformOrigin: rtl ? "100% 50%" : "0% 50%",
                }}
                initial={reduced ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : {
                        scaleX: { duration: lineSeconds, delay, ease: [...motionTokens.ease.inOut] },
                        opacity: { duration: 0.12, delay },
                      }
                }
              />
            );
          })}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
