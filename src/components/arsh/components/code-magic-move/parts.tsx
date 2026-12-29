"use client";

import { ChevronLeft, ChevronRight, FileCode2, Pause, Play } from "lucide-react";
import { motion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import type { CodeMagicMoveStep } from "./types";

export const BTN =
  "grid size-8 flex-none place-items-center rounded-[13px] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-[var(--cmm-accent)] disabled:pointer-events-none disabled:opacity-50";

export function Header({
  filename,
  counts,
  playing,
  onTogglePlay,
}: {
  filename: string;
  counts: { added: number; removed: number };
  playing: boolean;
  onTogglePlay: () => void;
}) {
  return (
    <header className="flex h-[52px] items-center gap-2 bg-[var(--surface-raised)] py-2 ps-4 pe-2">
      <FileCode2 size={16} className="flex-none text-[var(--text-muted)]" aria-hidden />
      <span className="min-w-0 flex-1 truncate font-medium">{filename}</span>
      <span
        dir="ltr"
        className="flex gap-1.5 font-[family-name:var(--font-mono)] text-xs transition-opacity duration-300"
        style={{ opacity: counts.added + counts.removed === 0 ? 0 : 1 }}
        aria-hidden
      >
        <span className="[color:oklch(52%_.165_150)] dark:[color:oklch(78%_.175_150)]">+{counts.added}</span>
        <span className="[color:oklch(54%_.21_25)] dark:[color:oklch(72%_.18_23)]">−{counts.removed}</span>
      </span>
      <button
        type="button"
        className={BTN}
        aria-label={playing ? "Pause walkthrough" : "Play walkthrough"}
        onClick={onTogglePlay}
      >
        {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
      </button>
    </header>
  );
}

export function Footer({
  steps,
  index,
  reduced,
  filling,
  interval,
  goTo,
}: {
  steps: CodeMagicMoveStep[];
  index: number;
  reduced: boolean;
  filling: boolean;
  interval: number;
  goTo: (i: number) => void;
}) {
  const step = steps[index]!;
  return (
    <footer className="flex min-h-16 items-center gap-3 border-t border-[var(--border-subtle)] py-2 ps-4 pe-2 @max-[520px]:flex-col @max-[520px]:items-stretch @max-[520px]:gap-1 @max-[520px]:pb-1 @max-[520px]:ps-3 @max-[520px]:pt-3">
      <motion.div
        key={index}
        initial={reduced ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: motionTokens.ease.standard }}
        className="min-w-0 flex-1"
      >
        <span className="font-medium">{step.title}</span>
        {step.description && <span className="text-[var(--text-secondary)]"> — {step.description}</span>}
      </motion.div>
      <div className="flex items-center @max-[520px]:w-full @max-[520px]:justify-between">
        <button type="button" className={BTN} aria-label="Previous step" disabled={index === 0} onClick={() => goTo(index - 1)}>
          <ChevronLeft size={16} className="rtl:-scale-x-100" aria-hidden />
        </button>
        <div role="group" aria-label="Steps" className="flex items-center">
          {steps.map((s, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Step ${i + 1}: ${s.title}`}
              aria-current={i === index ? "step" : undefined}
              className={`grid h-11 place-items-center rounded focus-visible:outline-2 focus-visible:outline-[var(--cmm-accent)] ${i === index ? "w-8" : "w-5"}`}
              onClick={() => goTo(i)}
            >
              <span
                className="relative block h-1.5 overflow-hidden rounded-full"
                style={{
                  width: i === index ? 24 : 6,
                  background:
                    i === index
                      ? "color-mix(in oklab, var(--cmm-accent) 22%, transparent)"
                      : "var(--control-track)",
                  transition: "width .35s cubic-bezier(.22,1,.36,1)",
                }}
              >
                {i === index && (
                  <motion.span
                    key={`${index}-${filling}`}
                    className="absolute inset-y-0 start-0 rounded-full"
                    style={{ background: "var(--cmm-accent)" }}
                    initial={{ width: filling ? "0%" : "100%" }}
                    animate={{ width: "100%" }}
                    transition={filling ? { duration: interval, ease: "linear" } : { duration: 0 }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className={BTN}
          aria-label="Next step"
          disabled={index === steps.length - 1}
          onClick={() => goTo(index + 1)}
        >
          <ChevronRight size={16} className="rtl:-scale-x-100" aria-hidden />
        </button>
      </div>
    </footer>
  );
}
