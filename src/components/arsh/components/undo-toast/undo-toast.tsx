import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { UndoToastCard, batchMessage, type ToastPhase } from "./toast";
import {
  DEFAULT_ACTIONS, DEFAULT_LABELS,
  type UndoEntry, type UndoToastProps,
} from "./types";

export function UndoToast<T>(props: UndoToastProps<T>) {
  const {
    getKey, renderItem, label, onItemsChange, noun = ["item", "items"],
    duration = 6000, undoShortcut = true, pauseOnHover = true,
    toastPlacement = "container", className = "", style,
  } = props;
  const actions = props.actions ?? DEFAULT_ACTIONS;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion();
  const [internal, setInternal] = useState<readonly T[]>(props.defaultItems ?? []);
  const items = props.items ?? internal;
  const [entries, setEntries] = useState<UndoEntry<T>[]>([]);
  const [phase, setPhase] = useState<ToastPhase | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [restoredAt, setRestoredAt] = useState<Record<string, number>>({});
  const [announcement, setAnnouncement] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);
  const entriesRef = useRef(entries);
  entriesRef.current = entries;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const removedKeys = useMemo(() => new Set(entries.map((e) => e.key)), [entries]);
  const visibleCount = items.filter((item) => !removedKeys.has(getKey(item))).length;
  const defaultKind = Object.keys(actions)[0] ?? "archive";

  const focusAfterRemove = useCallback((fromIndex: number, controlLabel: string | null) => {
    window.setTimeout(() => {
      const rows = [...(rootRef.current?.querySelectorAll<HTMLElement>("[data-undo-row]") ?? [])]
        .filter((row) => row.offsetParent !== null && row.getBoundingClientRect().height > 4);
      const target = rows[Math.min(fromIndex, rows.length - 1)];
      if (!target) {
        rootRef.current?.querySelector<HTMLElement>("[role='group'] button")?.focus();
        return;
      }
      const control = controlLabel
        ? target.querySelector<HTMLElement>(`button[aria-label="${controlLabel}"]`)
        : null;
      (control ?? target).focus();
    }, 60);
  }, []);

  const remove = useCallback((key: string, kind: string = defaultKind) => {
    if (phaseRef.current === "restoring" || phaseRef.current === "restored") return;
    const index = items.findIndex((item) => getKey(item) === key);
    if (index < 0 || entriesRef.current.some((e) => e.key === key)) return;
    const item = items[index] as T;
    const entry: UndoEntry<T> = { key, item, kind, index };
    const next = [...entriesRef.current, entry].sort((a, b) => a.index - b.index);
    const active = document.activeElement as HTMLElement | null;
    const controlLabel = active?.getAttribute?.("aria-label") ?? null;
    const wasInside = !!active && !!rootRef.current?.contains(active);
    setEntries(next);
    setPhase("pending");
    setNotice(null);
    setResetSignal((s) => s + 1);
    props.onRemove?.([entry]);
    setAnnouncement(
      `${batchMessage(next, actions, noun)}. Press ${/Mac/.test(navigator.platform) ? "Command Z" : "Control Z"} or the ${labels.undo} button ${labels.pressToUndo}`,
    );
    if (wasInside) {
      const visibleBefore = items.slice(0, index).filter((i) => !removedKeys.has(getKey(i))).length;
      focusAfterRemove(visibleBefore, controlLabel);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, getKey, defaultKind, focusAfterRemove]);

  const undo = useCallback(async () => {
    const batch = entriesRef.current;
    if (!batch.length || busyRef.current) return;
    busyRef.current = true;
    setPhase("restoring");
    try {
      await props.onUndo?.(batch);
      const stamp = Date.now();
      setRestoredAt((prev) => {
        const next = { ...prev };
        batch.forEach((e, i) => { next[e.key] = stamp + i; });
        return next;
      });
      setPhase("restored");
      setAnnouncement(
        batch.length === 1
          ? `${noun[0]} ${labels.restored}`
          : `${batch.length} ${noun[1]} ${labels.restored}`,
      );
      window.setTimeout(() => {
        const first = rootRef.current?.querySelector<HTMLElement>("[data-undo-row]");
        if (document.activeElement?.closest("[role='group']")) first?.focus();
      }, 80);
    } catch {
      setPhase("pending");
      setNotice(labels.couldNotUndo);
      setResetSignal((s) => s + 1);
      setAnnouncement(labels.couldNotUndo);
    } finally {
      busyRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noun]);

  const commit = useCallback(async () => {
    const batch = entriesRef.current;
    if (!batch.length || busyRef.current || phaseRef.current !== "pending") return;
    busyRef.current = true;
    try {
      await props.onCommit?.(batch);
      const gone = new Set(batch.map((e) => e.key));
      const nextItems = items.filter((item) => !gone.has(getKey(item)));
      if (props.items == null) setInternal(nextItems);
      onItemsChange?.(nextItems);
      setEntries([]);
      setPhase(null);
    } catch {
      const stamp = Date.now();
      setRestoredAt((prev) => {
        const next = { ...prev };
        batch.forEach((e, i) => { next[e.key] = stamp + i; });
        return next;
      });
      setPhase("commit-error");
      setAnnouncement(
        `${labels.couldNot} ${(actions[batch[0]?.kind ?? ""]?.label ?? "").toLowerCase()} ${batch.length === 1 ? noun[0] : noun[1]}`,
      );
    } finally {
      busyRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, getKey, onItemsChange, noun]);

  useImperativeHandle(props.ref, () => ({
    remove: (key, kind) => remove(key, kind),
    undo: () => void undo(),
    commit: () => void commit(),
  }), [remove, undo, commit]);

  useEffect(() => {
    if (!undoShortcut) return;
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "z" || event.shiftKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      if (phaseRef.current === "pending") {
        event.preventDefault();
        void undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undoShortcut, undo]);

  const dismiss = useCallback(() => {
    setEntries([]);
    setPhase(null);
    setNotice(null);
  }, []);

  return (
    <div ref={rootRef} className={`relative ${className}`} style={style}>
      <ul aria-label={label} className="m-0 list-none p-0">
        {items.map((item, index) => {
          const key = getKey(item);
          const removed = removedKeys.has(key) && phase !== "restored" && phase !== "commit-error";
          const stamp = restoredAt[key] ?? 0;
          const order = entries.findIndex((e) => e.key === key);
          return (
            <motion.li
              key={key}
              initial={false}
              animate={{ height: removed ? 0 : "auto", opacity: removed ? 0 : 1 }}
              transition={pickTransition(reduced, {
                ...motionTokens.spring.smooth, delay: !removed && stamp ? Math.max(0, order) * 0.035 : 0,
              })}
              aria-hidden={removed || undefined}
              {...(removed ? { inert: true } : {})}
              className="overflow-hidden"
            >
              <motion.div
                initial={false}
                animate={removed
                  ? { opacity: 0, x: 28, scale: 0.98, filter: "blur(3px)" }
                  : { opacity: 1, x: 0, scale: 1, filter: "blur(0px)" }}
                transition={reduced ? { duration: 0 } : removed
                  ? { duration: 0.18, ease: motionTokens.ease.exit }
                  : { ...motionTokens.spring.snappy, delay: stamp ? Math.max(0, order) * 0.035 + 0.04 : 0 }}
                className="relative rounded-[14px]"
              >
                {stamp > 0 && !removed && (
                  <motion.span
                    key={stamp}
                    aria-hidden="true"
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 1.0, delay: Math.max(0, order) * 0.035 }}
                    className="pointer-events-none absolute inset-0 rounded-[14px] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tone-sky)_45%,transparent)]"
                  />
                )}
                {renderItem(item, {
                  remove: (kind) => remove(key, kind),
                  removed,
                  restoredAt: stamp,
                })}
                <span className="sr-only">{index + 1}</span>
              </motion.div>
            </motion.li>
          );
        })}
      </ul>
      {visibleCount === 0 && props.empty != null && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
          transition={pickTransition(reduced, motionTokens.spring.smooth)}>
          {props.empty}
        </motion.div>
      )}
      <div aria-live="polite" className="sr-only">{announcement}</div>
      <AnimatePresence>
        {phase != null && entries.length > 0 && (
          <div
            key="toast"
            className={toastPlacement === "viewport"
              ? "pointer-events-none fixed inset-x-3 bottom-3 z-50 flex justify-center"
              : "pointer-events-none absolute inset-x-3 bottom-3 z-20 flex justify-center"}
          >
            <UndoToastCard
              entries={entries} actions={actions} noun={noun} phase={phase}
              notice={notice} duration={duration} resetSignal={resetSignal}
              pauseOnHover={pauseOnHover} showShortcut={undoShortcut} labels={labels}
              onUndo={() => void undo()} onExpire={() => void commit()} onDismiss={dismiss}
            />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
