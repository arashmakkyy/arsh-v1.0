"use client";

import { Check, Plus, X } from "lucide-react";
import { motion } from "motion/react";
import { trim, type PlannedRound } from "./engine";

/** Rolling digit wheel; decorative, the spoken value sits beside it. */
export function RollingNumber({
  value,
  suffix,
  spoken,
  reduced,
}: {
  value: string | null;
  suffix?: string;
  spoken: string;
  reduced: boolean;
}) {
  return (
    <span dir="ltr" className="relative inline-flex h-[1.2em] items-start overflow-hidden tabular-nums">
      <span className="sr-only">{spoken}</span>
      <span
        aria-hidden="true"
        className="inline-flex transition-opacity duration-200"
        style={{ opacity: value ? 1 : 0 }}
      >
        {(value ?? "0.0").split("").map((char, i) =>
          /\d/.test(char) ? (
            <span key={i} className="relative inline-block w-[0.62em] overflow-hidden">
              <span
                className="flex flex-col"
                style={{
                  transform: `translateY(-${Number(char) * 1.2}em)`,
                  transition: reduced ? "none" : "transform 0.45s cubic-bezier(0.22,1,0.36,1)",
                }}
              >
                {Array.from({ length: 10 }, (_, d) => (
                  <span key={d} className="h-[1.2em] leading-[1.2em]">{d}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={i}>{char}</span>
          ),
        )}
        {suffix ? <span className="text-(--text-secondary)">{suffix}</span> : null}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 text-(--text-muted) transition-opacity duration-200"
        style={{ opacity: value ? 0 : 1 }}
      >
        –
      </span>
    </span>
  );
}

export function OutputLine({
  answer,
  writers,
  landed,
  reduced,
}: {
  answer: string[];
  writers: ("draft" | "target")[];
  landed: number;
  reduced: boolean;
}) {
  return (
    <p
      dir="ltr"
      aria-label={answer.slice(0, landed).join("").trim()}
      className="text-start text-[13px] leading-[1.8] text-(--foreground)"
    >
      {answer.map((token, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          initial={false}
          animate={
            i < landed
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: reduced ? 0 : -5 }
          }
          transition={{
            duration: reduced ? 0.12 : 0.32,
            delay: reduced ? 0 : Math.max(0, (i - (landed - 6))) * 0.02,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="whitespace-pre-wrap"
        >
          {token.startsWith(" ") ? " " : null}
          <span
            style={{
              boxShadow: `inset 0 -2px 0 ${writers[i] === "draft" ? "var(--sd-draft)" : "var(--sd-target)"}`,
            }}
          >
            {token.trimStart()}
          </span>
        </motion.span>
      ))}
    </p>
  );
}

export type Phase = "draft" | "verify" | "land" | "done" | "idle";

export function Columns({
  round,
  phase,
  progress,
  reduced,
}: {
  round: PlannedRound;
  phase: Phase;
  /** 0..1 within the current phase. */
  progress: number;
  reduced: boolean;
}) {
  const columns = round.draft.length + (round.accepted === round.draft.length ? 1 : 0);
  const sweep = phase === "verify" ? progress * columns : phase === "draft" || phase === "idle" ? 0 : columns;
  const shownChips =
    phase === "draft" ? Math.ceil(progress * round.draft.length) : round.draft.length;
  return (
    <div aria-hidden="true" className="flex flex-wrap gap-2">
      {Array.from({ length: columns }, (_, i) => {
        const isExtra = i >= round.draft.length;
        const verdict = isExtra ? "extra" : i < round.accepted ? "hit" : i === round.accepted ? "miss" : "drop";
        const revealed = sweep > i + 0.55;
        const fill = Math.max(0, Math.min(1, sweep - i));
        return (
          <div key={i} className="flex min-w-9 flex-col gap-2">
            {isExtra ? (
              <div className="h-8" />
            ) : (
              <motion.div
                initial={false}
                animate={{
                  opacity: i < shownChips ? (phase === "land" || phase === "done" ? (verdict === "drop" ? 0.3 : 0.55) : verdict === "drop" && revealed ? 0.35 : 1) : 0,
                  x: i < shownChips || reduced ? 0 : -4,
                }}
                transition={{ duration: reduced ? 0.1 : 0.22 }}
                className="flex h-8 items-center justify-center rounded-[10px] border border-dashed px-2.5 text-[13px] whitespace-nowrap text-(--foreground)"
                style={{
                  borderColor: "color-mix(in oklab, var(--sd-draft) 55%, transparent)",
                  background: "color-mix(in oklab, var(--sd-draft) 7%, var(--surface))",
                }}
              >
                <span dir="ltr" className={verdict === "miss" && revealed ? "line-through decoration-(--danger) decoration-2" : undefined}>
                  {trim(round.draft[i]!)}
                </span>
              </motion.div>
            )}
            <div className="relative flex h-8 items-center justify-center overflow-hidden rounded-[10px] bg-(--surface-muted) px-2.5 text-[13px] whitespace-nowrap">
              <span
                className="absolute inset-y-0 start-0"
                style={{
                  width: `${fill * 100}%`,
                  background: "color-mix(in oklab, var(--sd-target) 20%, var(--surface))",
                }}
              />
              <span
                className="relative flex items-center gap-1 transition-opacity duration-200"
                style={{ opacity: revealed ? 1 : 0 }}
              >
                {verdict === "hit" ? (
                  <Check size={14} className="text-(--success)" />
                ) : verdict === "miss" ? (
                  <>
                    <X size={14} className="text-(--danger)" />
                    <span dir="ltr">{trim(round.target)}</span>
                  </>
                ) : verdict === "extra" ? (
                  <>
                    <Plus size={14} style={{ color: "var(--sd-target)" }} />
                    <span dir="ltr">{trim(round.target)}</span>
                  </>
                ) : null}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

