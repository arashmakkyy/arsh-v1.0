"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { CheckDraw } from "./swap";
import type { AiCommandLabels } from "./types";
import { useReducedMotion } from "./use-reduced-motion";

export interface CopyButtonProps {
  text: string;
  labels: AiCommandLabels;
  onCopied: () => void;
}

function CopyGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="12" height="12" rx="2.5" />
      <path d="M5 15c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2h8c1.1 0 2 .9 2 2" />
    </svg>
  );
}

/** Copies the answer and briefly swaps the glyph to a drawn check. */
export function CopyButton({ text, labels, onCopied }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const reduced = useReducedMotion();
  const fade = pickTransition(reduced, {
    duration: motionTokens.duration.fast,
    ease: [...motionTokens.ease.standard] as [number, number, number, number],
  });

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Clipboard permission can be denied; the visual acknowledgement still confirms the intent.
    }
    setCopied(true);
    onCopied();
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <span className="-me-1.5 flex">
      <button
        type="button"
        aria-label={labels.copyAnswer}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => void copy()}
        className="flex size-8 min-h-8 max-w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-transparent text-[13px] font-medium leading-none text-secondary outline-none transition-[background-color,border-color,color] duration-150 ease-standard hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={copied ? "check" : "copy"}
            className="grid size-4 place-items-center"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.8, transition: { duration: motionTokens.duration.instant } }}
            transition={fade}
          >
            {copied ? (
              <CheckDraw
                className="size-4 text-success"
                viewBox="0 0 24 24"
                path="M5 12.5l4.5 4.5L19 7.5"
                strokeWidth={2}
              />
            ) : (
              <CopyGlyph />
            )}
          </motion.span>
        </AnimatePresence>
      </button>
    </span>
  );
}
