import { motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check, LoaderCircle } from "lucide-react";
import { LinearLogo, NotionLogo } from "../../lib/brand-icons";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { FOCUS_RING, GHOST_BTN, Tip } from "./orb";
import type {
  MeetingActionItem,
  MeetingSendTarget,
  MeetingSummaryLabels,
} from "./types";
export type SendState =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; reference?: string; url?: string }
  | { kind: "failed" };

function TargetMark({ target, size = 16 }: { target: MeetingSendTarget; size?: number }) {
  return target === "linear" ? (
    <span className="text-[var(--tone-violet)]">
      <LinearLogo size={size} />
    </span>
  ) : (
    <NotionLogo size={size} />
  );
}

/** One send slot: mark button → spinner → sent chip / retry. */
export function SendSlot({
  item,
  target,
  state,
  labels,
  onSend,
}: {
  item: MeetingActionItem;
  target: MeetingSendTarget;
  state: SendState;
  labels: MeetingSummaryLabels;
  onSend: () => void;
}) {
  const reduced = useReducedMotion();
  const name = labels.targetNames[target];
  if (state.kind === "sent") {
    const chip = (
      <span className="flex h-7 items-center gap-1.5 rounded-full border border-border-subtle ps-2 pe-2.5 text-xs font-medium text-foreground">
        <TargetMark target={target} size={14} />
        {state.reference && <bdi dir="ltr">{state.reference}</bdi>}
        <Check size={13} strokeWidth={1.5} className="text-[var(--tone-green)]" />
      </span>
    );
    return state.url ? (
      <a href={state.url} target="_blank" rel="noreferrer" className={FOCUS_RING + " rounded-full"}>
        {chip}
      </a>
    ) : (
      chip
    );
  }
  const failed = state.kind === "failed";
  return (
    <Tip label={failed ? labels.retrySend(name, item.text) : name}>
      <button
        type="button"
        disabled={state.kind === "sending"}
        aria-label={failed ? labels.retrySend(name, item.text) : labels.sendTo(name, item.text)}
        onClick={onSend}
        className={`${GHOST_BTN} size-7 ${failed ? "text-[var(--tone-rose)]" : ""}`}
      >
        {state.kind === "sending" ? (
          <LoaderCircle
            size={16}
            strokeWidth={1.5}
            className={reduced ? "" : "animate-spin"}
          />
        ) : failed ? (
          <AlertCircle size={16} strokeWidth={1.5} />
        ) : (
          <TargetMark target={target} />
        )}
      </button>
    </Tip>
  );
}

/** 16px checkbox in a 32px hit area; accent fill grows, check draws. */
export function ActionCheckbox({
  item,
  done,
  onToggle,
}: {
  item: MeetingActionItem;
  done: boolean;
  onToggle: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      aria-label={item.text}
      onClick={onToggle}
      className={`group -ms-2 -my-[4px] flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg ${FOCUS_RING}`}
    >
      <motion.span
        whileTap={reduced ? undefined : { scale: 0.9 }}
        className={`relative flex size-4 items-center justify-center overflow-hidden rounded-[5px] border transition-colors group-focus-visible:ring-2 group-focus-visible:ring-[color-mix(in_oklab,var(--ms-accent)_45%,transparent)] ${
          done ? "border-transparent" : "border-border-strong bg-surface"
        }`}
      >
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ scale: done ? 1 : 0 }}
          transition={pickTransition(reduced, { duration: 0.16, ease: motionTokens.ease.enter })}
          className="absolute inset-0 bg-[var(--ms-accent)]"
        />
        <svg viewBox="0 0 16 16" className="relative size-3.5" aria-hidden="true">
          <motion.path
            d="M3.5 8.5 L6.5 11.5 L12.5 4.5"
            fill="none"
            stroke="var(--accent-foreground)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
            transition={pickTransition(reduced, { duration: 0.2, ease: "easeOut" })}
          />
        </svg>
      </motion.span>
    </button>
  );
}
