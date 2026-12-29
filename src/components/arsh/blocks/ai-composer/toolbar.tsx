import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Brain, Check, Globe, Mic, Square, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import type { AiComposerLabels } from "./types";

const DARK_LIFT =
  "dark:bg-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]";

export function ToolToggle({
  label,
  icon,
  on,
  onToggle,
}: {
  label: string;
  icon: "web" | "thinking";
  on: boolean;
  onToggle: () => void;
}) {
  const Icon = icon === "web" ? Globe : Brain;
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={on}
      title={label}
      onClick={onToggle}
      className={cn(
        "flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[14px] ps-2.5 pe-3 text-[13px] leading-5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50 @max-[680px]:w-8 @max-[680px]:justify-center @max-[680px]:px-0",
        on
          ? "bg-[color-mix(in_oklab,var(--accent)_12%,var(--surface))] font-medium text-accent"
          : "text-secondary hover:bg-surface-muted hover:text-foreground",
      )}
    >
      <Icon size={16} aria-hidden="true" className="shrink-0" />
      <span className="@max-[680px]:hidden">{label}</span>
    </button>
  );
}

export function CounterRing({ ratio, label }: { ratio: number; label: string }) {
  const r = 8;
  const c = 2 * Math.PI * r;
  const warn = ratio >= 0.95;
  return (
    <span className="flex shrink-0 items-center gap-1.5" role="img" aria-label={label} title={label}>
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="-rotate-90">
        <circle cx="10" cy="10" r={r} fill="none" strokeWidth="2" className="stroke-border-strong" />
        <circle
          cx="10" cy="10" r={r} fill="none" strokeWidth="2" strokeLinecap="round"
          className={warn ? "stroke-warning" : "stroke-accent"}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(1, ratio))}
        />
      </svg>
    </span>
  );
}

export function SendButton({
  labels,
  state,
  progress,
  onSend,
  onStop,
}: {
  labels: AiComposerLabels;
  state: "empty" | "ready" | "blocked" | "streaming";
  progress: number;
  onSend: () => void;
  onStop: () => void;
}) {
  const reduced = useReducedMotion();
  const streaming = state === "streaming";
  const ready = state === "ready";
  const r = 14.5;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative inline-flex size-8 shrink-0">
      {streaming && (
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" className="absolute inset-0 -rotate-90">
          <circle cx="16" cy="16" r={r} fill="none" strokeWidth="2" className="stroke-border" />
          <circle
            cx="16" cy="16" r={r} fill="none" strokeWidth="2" strokeLinecap="round"
            className="stroke-accent transition-[stroke-dashoffset] duration-200"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - Math.min(1, Math.max(0.04, progress)))}
          />
        </svg>
      )}
      <button
        type="button"
        aria-label={
          streaming ? labels.stopGenerating : ready ? labels.send : state === "blocked" ? labels.sendAfterUploads : labels.send
        }
        aria-disabled={!ready && !streaming}
        onClick={streaming ? onStop : ready ? onSend : undefined}
        className={cn(
          "relative inline-flex size-8 cursor-pointer items-center justify-center rounded-[14px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50",
          ready || streaming
            ? cn("bg-accent text-[var(--control-thumb)]", DARK_LIFT)
            : "border border-border-subtle bg-surface text-muted",
          streaming && "m-[3px] size-[26px] rounded-[11px]",
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={streaming ? "stop" : "send"}
            initial={reduced ? false : { opacity: 0, y: streaming ? 0 : 4, scale: streaming ? 0.6 : 1 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: streaming ? 0 : -4, scale: streaming ? 0.6 : 1 }}
            transition={pickTransition(reduced, motionTokens.spring.snappy)}
            className="inline-flex"
          >
            {streaming ? (
              <Square size={11} aria-hidden="true" fill="currentColor" />
            ) : (
              <ArrowUp size={16} aria-hidden="true" />
            )}
          </motion.span>
        </AnimatePresence>
      </button>
    </span>
  );
}

export function MicButton({
  labels,
  listening,
  onToggle,
}: {
  labels: AiComposerLabels;
  listening: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={listening ? labels.stopDictation : labels.dictate}
      aria-pressed={listening}
      title={labels.dictate}
      onClick={onToggle}
      className={cn(
        "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[14px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50",
        listening ? "text-accent" : "text-secondary hover:bg-surface-muted hover:text-foreground",
      )}
    >
      <Mic size={16} aria-hidden="true" />
    </button>
  );
}

/** Dictation waveform row replacing the field while listening. */
export function DictationRow({
  labels,
  seconds,
  onCancel,
  onDone,
}: {
  labels: AiComposerLabels;
  seconds: number;
  onCancel: () => void;
  onDone: () => void;
}) {
  const barsRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const tick = (t: number) => {
      const bars = barsRef.current?.children;
      if (bars) {
        for (let i = 0; i < bars.length; i++) {
          const el = bars[i] as HTMLElement;
          const wave = Math.abs(Math.sin(t / 280 + i * 0.55)) * Math.abs(Math.sin(t / 900 + i * 0.12));
          const tail = Math.max(0, (i - bars.length * 0.55) / (bars.length * 0.45));
          el.style.transform = `scaleY(${0.12 + wave * tail * 0.88})`;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);
  const mm = Math.floor(seconds / 60);
  const ss = String(seconds % 60).padStart(2, "0");
  return (
    <div className="flex h-10 items-center gap-3 px-1">
      <button
        type="button"
        aria-label={labels.cancelDictation}
        onClick={onCancel}
        className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[14px] text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <X size={16} aria-hidden="true" />
      </button>
      <div ref={barsRef} aria-hidden="true" className="flex h-6 min-w-0 flex-1 items-center justify-end gap-[3px] overflow-hidden" dir="ltr">
        {Array.from({ length: 72 }, (_, i) => (
          <span key={i} className="h-6 w-[2px] shrink-0 rounded-full bg-accent" style={{ transform: "scaleY(0.12)" }} />
        ))}
      </div>
      <span className="shrink-0 text-[13px] tabular-nums text-secondary" dir="ltr">
        {mm}:{ss}
      </span>
      <button
        type="button"
        aria-label={labels.stopDictation}
        onClick={onDone}
        className={cn(
          "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[14px] bg-accent text-[var(--control-thumb)] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50",
          DARK_LIFT,
        )}
      >
        <Check size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
