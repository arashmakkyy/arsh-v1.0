"use client";

import type { RefObject } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUp, Mic, Pause, Play, Square, Trash2 } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { formatTime, formatTimer } from "./engine";
import { ACCENT_BG, Bars } from "./parts";
import type { VoiceRecorderLabels } from "./types";

export type Phase = "idle" | "recording" | "review";

export function Composer({
  phase,
  elapsed,
  take,
  previewPlaying,
  previewHead,
  labels,
  canvasRef,
  micRef,
  stopRef,
  sendRef,
  onRecord,
  onDiscard,
  onStop,
  onSend,
  onTogglePreview,
  onScrubPreview,
}: {
  phase: Phase;
  elapsed: number;
  take: { duration: number; peaks: number[] } | null;
  previewPlaying: boolean;
  previewHead: number;
  labels: VoiceRecorderLabels;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  micRef: RefObject<HTMLButtonElement | null>;
  stopRef: RefObject<HTMLButtonElement | null>;
  sendRef: RefObject<HTMLButtonElement | null>;
  onRecord: () => void;
  onDiscard: () => void;
  onStop: () => void;
  onSend: () => void;
  onTogglePreview: () => void;
  onScrubPreview: (ratio: number) => void;
}) {
  const reduced = useReducedMotion();
  const ghost =
    "flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  const primary =
    "flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  const fade = pickTransition(reduced, {
    duration: motionTokens.duration.fast,
    ease: motionTokens.ease.enter,
  });

  return (
    <div className="flex items-center gap-2 border-t border-border pt-3">
      {phase === "idle" && (
        <>
          <span className="min-w-0 flex-1 truncate text-[13px] text-secondary">{labels.hint}</span>
          <motion.button
            ref={micRef}
            type="button"
            aria-label={labels.record}
            onClick={onRecord}
            whileTap={reduced ? undefined : { scale: 0.94 }}
            className={primary}
            style={{ background: ACCENT_BG }}
          >
            <Mic size={20} />
          </motion.button>
        </>
      )}

      {phase !== "idle" && (
        <>
          <motion.button
            type="button"
            aria-label={labels.discard}
            onClick={onDiscard}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={fade}
            className={ghost}
          >
            <Trash2 size={16} />
          </motion.button>

          {phase === "recording" ? (
            <div
              className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-full ps-4 pe-3.5"
              style={{ background: "color-mix(in oklab, var(--accent) 10%, var(--surface))" }}
            >
              <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-tone-rose" />
              <span dir="ltr" aria-hidden="true" className="shrink-0 text-[13px] tabular-nums">
                {formatTimer(elapsed)}
              </span>
              <canvas ref={canvasRef} aria-hidden="true" className="h-7 min-w-0 flex-1 text-foreground" />
            </div>
          ) : (
            take && (
              <div className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-full bg-surface-muted ps-2 pe-3.5">
                <button
                  type="button"
                  aria-label={previewPlaying ? labels.pausePreview : labels.playPreview}
                  onClick={onTogglePreview}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-secondary transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {previewPlaying ? (
                    <Pause size={14} />
                  ) : (
                    <Play size={14} className="ms-px" />
                  )}
                </button>
                <Bars
                  peaks={take.peaks}
                  height={24}
                  flex
                  progress={previewHead / take.duration}
                  onScrub={onScrubPreview}
                />
                <span dir="ltr" aria-hidden="true" className="shrink-0 text-[13px] tabular-nums">
                  {formatTime(previewPlaying || previewHead > 0 ? previewHead : take.duration)}
                </span>
              </div>
            )
          )}

          {phase === "recording" ? (
            <motion.button
              ref={stopRef}
              type="button"
              aria-label={labels.stop(formatTime(elapsed))}
              onClick={onStop}
              whileTap={reduced ? undefined : { scale: 0.94 }}
              className={primary}
              style={{ background: ACCENT_BG }}
            >
              <Square size={11} fill="currentColor" />
            </motion.button>
          ) : (
            <motion.button
              ref={sendRef}
              type="button"
              aria-label={labels.send}
              onClick={onSend}
              whileTap={reduced ? undefined : { scale: 0.94 }}
              className={primary}
              style={{ background: ACCENT_BG }}
            >
              <ArrowUp size={20} />
            </motion.button>
          )}
        </>
      )}
    </div>
  );
}
