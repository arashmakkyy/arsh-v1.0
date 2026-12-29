"use client";

import { useState, type ReactNode } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check, Copy, LoaderCircle, Pause, Play, RotateCcw, ThumbsDown, ThumbsUp, Volume2, X,
} from "lucide-react";
import type { SpeechPlayerLabels, SpeechStatus } from "./types";

export const ACCENT_BG =
  "bg-accent dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]";
export const GHOST =
  "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[13px] text-[13px] leading-[18.85px] font-medium text-secondary transition-colors duration-150 hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function Tip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          sideOffset={6}
          className="z-50 rounded-[10px] border border-border bg-surface px-2 py-1 text-xs text-foreground shadow-[var(--shadow-raised)]"
        >
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function DefaultActions({
  text, labels, onReadAloud, onAnnounce, readRef, extra, replyId,
}: {
  text: string;
  extra?: ReactNode;
  replyId?: string;
  labels: SpeechPlayerLabels;
  onReadAloud: () => void;
  onAnnounce: (msg: string) => void;
  readRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<"good" | "bad" | null>(null);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard unavailable */ }
    setCopied(true);
    onAnnounce(labels.copied ?? "Copied.");
    window.setTimeout(() => setCopied(false), 1600);
  };
  const rate = (kind: "good" | "bad") => {
    setFeedback(kind);
    onAnnounce(
      kind === "good" ? "Good response recorded. Simulated." : "Bad response recorded. Simulated.",
    );
  };
  return (
    <div className="flex items-center gap-0.5">
      <button
        ref={readRef}
        type="button"
        aria-describedby={replyId}
        onClick={onReadAloud}
        className={`${GHOST} w-[118px] justify-start px-3`}
      >
        <Volume2 size={16} aria-hidden />
        <span>{labels.readAloud ?? "Read aloud"}</span>
      </button>
      {extra !== undefined ? extra : (<>
      <Tip label={labels.copyReply ?? "Copy reply"}>
        <button type="button" aria-label={labels.copyReply ?? "Copy reply"} onClick={copy}
          className={`${GHOST} w-8 rounded-[10px]`}>
          {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
        </button>
      </Tip>
      <Tip label={labels.goodResponse ?? "Good response"}>
        <button type="button" aria-label={labels.goodResponse ?? "Good response"}
          aria-pressed={feedback === "good"} onClick={() => rate("good")} className={`${GHOST} w-8`}>
          <ThumbsUp size={16} aria-hidden fill={feedback === "good" ? "currentColor" : "none"} />
        </button>
      </Tip>
      <Tip label={labels.badResponse ?? "Bad response"}>
        <button type="button" aria-label={labels.badResponse ?? "Bad response"}
          aria-pressed={feedback === "bad"} onClick={() => rate("bad")} className={`${GHOST} w-8`}>
          <ThumbsDown size={16} aria-hidden fill={feedback === "bad" ? "currentColor" : "none"} />
        </button>
      </Tip>
      </>)}
    </div>
  );
}

export function PlayButton({
  status, labels, onToggle, buttonRef,
}: {
  status: SpeechStatus;
  labels: SpeechPlayerLabels;
  onToggle: () => void;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const reduced = useReducedMotion();
  const label =
    status === "playing" ? labels.pause ?? "Pause"
    : status === "finished" ? labels.playAgain ?? "Play again"
    : status === "failed" ? labels.retry ?? "Retry"
    : status === "preparing" ? labels.preparingAudio ?? "Preparing audio"
    : labels.play ?? "Play";
  const icon =
    status === "playing" ? <Pause size={16} aria-hidden />
    : status === "finished" || status === "failed" ? <RotateCcw size={16} aria-hidden />
    : status === "preparing" ? <LoaderCircle size={16} aria-hidden className={reduced ? "" : "animate-spin"} />
    : <Play size={16} aria-hidden className="ms-px" />;
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={label}
      aria-disabled={status === "preparing"}
      onClick={onToggle}
      className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[13px] text-control-thumb transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${ACCENT_BG}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={status}
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
          transition={{ duration: 0.14 }}
          className="grid place-items-center"
        >
          {icon}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export function StopButton({
  labels, onStop,
}: {
  labels: SpeechPlayerLabels;
  onStop: () => void;
}) {
  return (
    <Tip label={labels.stopReading ?? "Stop reading"}>
      <button type="button" aria-label={labels.stopReading ?? "Stop reading"} onClick={onStop}
        className={`${GHOST} w-8`}>
        <X size={16} aria-hidden />
      </button>
    </Tip>
  );
}
