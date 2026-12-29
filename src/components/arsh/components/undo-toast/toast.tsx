import { AlertCircle, Check, LoaderCircle } from "lucide-react";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { UndoAction, UndoEntry, UndoToastLabels } from "./types";

export type ToastPhase = "pending" | "restoring" | "restored" | "commit-error";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function batchMessage<T>(
  entries: UndoEntry<T>[], actions: Record<string, UndoAction>, noun: readonly [string, string],
): string {
  const kinds = [...new Set(entries.map((e) => e.kind))];
  if (kinds.length > 1) {
    return kinds
      .map((kind) => `${entries.filter((e) => e.kind === kind).length} ${actions[kind]?.done ?? kind}`)
      .join(", ");
  }
  const done = actions[kinds[0] ?? ""]?.done ?? kinds[0] ?? "";
  return entries.length === 1
    ? `${cap(noun[0])} ${done}`
    : `${entries.length} ${noun[1]} ${done}`;
}

interface ToastProps<T> {
  entries: UndoEntry<T>[];
  actions: Record<string, UndoAction>;
  noun: readonly [string, string];
  phase: ToastPhase;
  notice: string | null;
  duration: number;
  resetSignal: number;
  pauseOnHover: boolean;
  showShortcut: boolean;
  labels: UndoToastLabels;
  onUndo: () => void;
  onExpire: () => void;
  onDismiss: () => void;
}

export function UndoToastCard<T>(props: ToastProps<T>) {
  const { entries, phase, duration, resetSignal, labels } = props;
  const reduced = useReducedMotion();
  const controls = useAnimationControls();
  const [remaining, setRemaining] = useState(duration);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const expireRef = useRef(props.onExpire);
  expireRef.current = props.onExpire;
  const firstCount = useRef(entries.length);

  useEffect(() => { setRemaining(duration); }, [resetSignal, duration]);
  useEffect(() => {
    void controls.start(reduced
      ? { opacity: 1 }
      : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transition: motionTokens.spring.responsive });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (entries.length > firstCount.current && !reduced) {
      void controls.start({ scale: [1, 1.018, 1], transition: { duration: 0.32 } });
    }
    firstCount.current = entries.length;
  }, [entries.length, controls, reduced]);
  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);
  useEffect(() => {
    if (phase !== "pending" || (props.pauseOnHover && paused) || hidden) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const delta = now - last;
      last = now;
      setRemaining((prev) => {
        const next = prev - delta;
        if (next <= 0) {
          window.clearInterval(id);
          queueMicrotask(() => expireRef.current());
          return 0;
        }
        return next;
      });
    }, 50);
    return () => window.clearInterval(id);
  }, [phase, paused, hidden, props.pauseOnHover, resetSignal]);
  useEffect(() => {
    if (phase !== "restored" && phase !== "commit-error") return;
    const id = window.setTimeout(props.onDismiss, phase === "restored" ? 2600 : 3600);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const seconds = Math.max(0, Math.ceil(remaining / 1000));
  const fraction = duration > 0 ? remaining / duration : 0;
  const circumference = 2 * Math.PI * 9;
  const message =
    phase === "restored"
      ? entries.length === 1
        ? `${cap(props.noun[0])} ${labels.restored}`
        : `${entries.length} ${props.noun[1]} ${labels.restored}`
      : phase === "commit-error"
        ? `${labels.couldNot} ${(props.actions[entries[0]?.kind ?? ""]?.label ?? "").toLowerCase()} ${entries.length === 1 ? props.noun[0] : props.noun[1]}`
        : phase === "restoring"
          ? `${labels.restoring}…`
          : (props.notice ?? batchMessage(entries, props.actions, props.noun));
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <motion.div
      role="group"
      aria-label={message}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96, filter: "blur(4px)" }}
      animate={controls}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98, filter: "blur(3px)" }}
      transition={pickTransition(reduced, motionTokens.spring.responsive)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => { if (e.key === "Escape" && phase === "pending") props.onExpire(); }}
      className="pointer-events-auto flex h-[52px] w-full max-w-[372px] items-center gap-3 rounded-[18px] border border-border-subtle bg-surface-raised ps-3 pe-2 shadow-[var(--shadow-floating)]"
      style={{ transformOrigin: "bottom center" }}
    >
      <span aria-hidden="true" className="relative grid size-[22px] shrink-0 place-items-center">
        {phase === "restored" ? (
          <motion.span initial={reduced ? false : { rotate: -30, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }}>
            <Check size={16} strokeWidth={1.5} className="text-[var(--tone-green)]" />
          </motion.span>
        ) : phase === "commit-error" ? (
          <AlertCircle size={16} strokeWidth={1.5} className="text-[var(--tone-rose)]" />
        ) : phase === "restoring" ? (
          <LoaderCircle size={16} strokeWidth={1.5} className="animate-spin text-[var(--text-secondary)]" />
        ) : (
          <>
            <svg width="22" height="22" viewBox="0 0 22 22" className="-rotate-90">
              <circle cx="11" cy="11" r="9" fill="none" strokeWidth="2"
                stroke="color-mix(in oklab, var(--foreground) 10%, transparent)" />
              <circle cx="11" cy="11" r="9" fill="none" strokeWidth="2" strokeLinecap="round"
                stroke="var(--tone-sky)" strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - fraction)} />
            </svg>
            <span className="absolute inset-0 grid place-items-center overflow-hidden text-[10px] font-medium text-foreground tabular-nums">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={seconds}
                  initial={reduced ? false : { y: 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }} exit={reduced ? undefined : { y: -8, opacity: 0 }}
                  transition={{ duration: 0.18 }}>
                  {seconds}
                </motion.span>
              </AnimatePresence>
            </span>
          </>
        )}
      </span>
      <span className="min-w-0 flex-1 truncate text-[13px] font-medium tracking-[-0.005em] text-foreground">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={message} className="block truncate"
            initial={reduced ? false : { y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }} exit={reduced ? undefined : { y: -8, opacity: 0 }}
            transition={{ duration: 0.2 }}>
            <bdi>{message}</bdi>
          </motion.span>
        </AnimatePresence>
      </span>
      {(phase === "pending" || phase === "restoring") && (
        <button
          type="button"
          dir="ltr"
          onClick={props.onUndo}
          disabled={phase === "restoring"}
          aria-keyshortcuts={props.showShortcut ? (isMac ? "Meta+Z" : "Control+Z") : undefined}
          className="flex h-8 shrink-0 cursor-pointer items-center rounded-[10px] border border-border-subtle px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none disabled:opacity-50"
        >
          {labels.undo}
          {props.showShortcut && (
            <span aria-hidden="true" className="ms-2 font-normal text-[var(--text-muted)] max-sm:hidden [@media(hover:none)]:hidden">
              {isMac ? "⌘Z" : "Ctrl Z"}
            </span>
          )}
        </button>
      )}
    </motion.div>
  );
}
