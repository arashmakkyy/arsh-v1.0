import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { GhostTextStatus } from "./types";

export function Kbd({ children, label }: { children: ReactNode; label: string }) {
  return (
    <kbd
      className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[6px] border border-border bg-surface px-1 font-sans text-[11px] leading-none font-medium text-[color-mix(in_oklab,var(--foreground)_72%,var(--background))] shadow-[0_1px_0_var(--border)]"
    >
      <span aria-hidden="true">{children}</span>
      <span className="sr-only">{label}</span>
    </kbd>
  );
}

const ACCENT = "text-[color:var(--gt-accent,var(--accent))]";

interface ChipProps {
  status: GhostTextStatus;
  accepted: boolean;
  model: { name: string; mark?: ReactNode };
  touch: boolean;
  onChip: () => void;
}

export function Chip({ status, accepted, model, touch, onChip }: ChipProps) {
  const reduced = useReducedMotion();
  const state = accepted && status !== "ready" ? "accepted" : status;
  const interactive = state === "ready" || state === "error";
  const content: Record<string, ReactNode> = {
    idle: (
      <>
        {model.mark}
        <span className="text-secondary">{model.name}</span>
      </>
    ),
    loading: (
      <>
        {model.mark}
        <span className="animate-pulse text-secondary motion-reduce:animate-none">Thinking</span>
      </>
    ),
    ready: (
      <>
        {model.mark}
        {touch ? (
          <span className={ACCENT}>Tap to accept</span>
        ) : (
          <>
            <Kbd label="Tab">Tab</Kbd>
            <span className={ACCENT}>to accept</span>
          </>
        )}
      </>
    ),
    accepted: (
      <>
        <Check size={13} strokeWidth={2} className="text-[color:oklch(from_var(--tone-green)_calc(l*0.92)_calc(c*1.25)_162)]" aria-hidden="true" />
        <span className="text-secondary">Accepted</span>
      </>
    ),
    error: (
      <>
        <TriangleAlert size={13} strokeWidth={1.5} className="text-[color:oklch(from_var(--tone-amber)_l_calc(c*1.3)_68)]" aria-hidden="true" />
        <span className="text-secondary">No suggestion</span>
        <span className={`font-medium ${ACCENT}`}>Retry</span>
      </>
    ),
  };
  return (
    <button
      type="button"
      tabIndex={state === "error" ? 0 : -1}
      aria-label={state === "ready" ? "Accept suggestion" : state === "error" ? "Retry suggestion" : model.name}
      onMouseDown={(e) => e.preventDefault()}
      onClick={interactive ? onChip : undefined}
      className={`relative inline-flex h-6 shrink-0 items-center gap-1.5 overflow-hidden rounded-full ps-1.5 pe-2.5 text-xs whitespace-nowrap ${
        state === "ready" || state === "error"
          ? "bg-[color-mix(in_oklab,var(--foreground)_4%,var(--surface))]"
          : ""
      } ${interactive ? "cursor-pointer" : "cursor-default"}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={state}
          className="inline-flex items-center gap-1.5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={pickTransition(reduced, { duration: motionTokens.duration.fast })}
        >
          {content[state]}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export function Hints() {
  return (
    <span className="hidden items-center gap-1.5 text-xs whitespace-nowrap text-secondary min-[520px]:inline-flex" aria-hidden="true">
      <Kbd label="Control">Ctrl</Kbd>
      <Kbd label="Right arrow">→</Kbd>
      <span className="me-1.5">word</span>
      <Kbd label="Escape">Esc</Kbd>
      <span>dismiss</span>
    </span>
  );
}
