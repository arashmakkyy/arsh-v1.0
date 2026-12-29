import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Fingertip, SceneLabel, SceneRow, type PersonRow } from "./shared";
import { TARGET_LABEL } from "./types";
import type { SceneProps } from "./scene-inbox";

const ACTIVITY: PersonRow[] = [
  { name: "Sofia Ramirez", sub: "Left a comment", time: "Now", hue: "var(--tone-sky)" },
  { name: "Chloe Nguyen", sub: "Shared a report", time: "2m", hue: "var(--tone-amber)" },
  { name: "Ryan Sullivan", sub: "Assigned a task", time: "18m", hue: "var(--tone-violet)" },
  { name: "Hannah Walsh", sub: "Replied to you", time: "1h", hue: "var(--tone-teal)" },
  { name: "Ava Mitchell", sub: "Sent an invite", time: "3h", hue: "var(--tone-orchid)" },
];

const cardStyle = {
  top: "8.8cqw",
  insetInline: "5.9cqw",
  height: "71.9cqw",
  borderRadius: "4.5cqw",
} as const;

export function ActivityScene(p: SceneProps) {
  const [pull, setPull] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [inserted, setInserted] = useState(false);
  const start = useRef<{ y: number } | null>(null);
  const showHint = p.hint && p.active && !p.done && pull === null && !refreshing;
  const dur = 3.4 / Math.max(p.speed, 0.01);
  const armed = (pull ?? 0) > 64;

  useEffect(() => { if (!p.done) { setInserted(false); setRefreshing(false); } }, [p.done]);

  const refresh = () => {
    if (p.done || refreshing) return;
    setPull(null);
    setRefreshing(true);
    window.setTimeout(() => {
      setInserted(true);
      setRefreshing(false);
      p.onDone();
    }, p.reduced ? 60 : 950);
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (p.done || refreshing) return;
    start.current = { y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
    p.onInteract(true);
    setPull(0);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    setPull(Math.max(0, e.clientY - start.current.y));
  };
  const up = () => {
    if (!start.current) return;
    start.current = null;
    p.onInteract(false);
    if (armed) refresh();
    else setPull(null);
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      refresh();
    }
  };

  const rubber = pull !== null ? Math.min(pull * 0.52, 118) : refreshing ? 44 : 0;
  const listAnimate = pull !== null || refreshing
    ? { y: rubber }
    : showHint && !p.paused && !p.reduced
      ? { y: [0, 0, 92, 92, 0] }
      : { y: showHint ? 84 : 0 };
  const spin = refreshing ? 360 : Math.min((pull ?? (showHint ? 150 : 0)) * 1.6, 300);

  return (
    <div className="absolute inset-0">
      <SceneLabel>Activity</SceneLabel>
      <div
        role="button"
        tabIndex={p.active ? 0 : -1}
        aria-label={TARGET_LABEL.pull}
        aria-describedby={p.describedBy}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        className="absolute overflow-hidden border border-border bg-surface outline-none focus-visible:ring-2 focus-visible:ring-accent"
        style={{ ...cardStyle, touchAction: "none" }}
      >
        <motion.span
          aria-hidden="true"
          className="absolute block rounded-full"
          style={{
            top: "3.4cqw",
            insetInlineStart: "calc(50% - 2.6cqw)",
            width: "5.2cqw",
            height: "5.2cqw",
            border: "0.65cqw solid var(--border-strong)",
            borderTopColor: armed || refreshing || showHint ? "var(--go-accent)" : "var(--text-secondary)",
            opacity: pull !== null || refreshing || showHint ? 1 : 0,
          }}
          animate={{ rotate: refreshing && !p.reduced ? [0, 720] : spin }}
          transition={refreshing && !p.reduced ? { duration: 0.95, ease: "linear" } : { duration: 0.15 }}
        />
        <motion.div
          animate={listAnimate}
          transition={
            pull !== null
              ? { duration: 0 }
              : showHint && !p.paused && !p.reduced
                ? { duration: dur, times: [0, 0.22, 0.52, 0.74, 1], repeat: Infinity, ease: "easeInOut" }
                : { type: "spring", stiffness: 260, damping: 28 }
          }
        >
          <AnimatePresence initial={false}>
            {inserted ? (
              <motion.div
                key="sofia"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "17cqw", opacity: 1 }}
                transition={{ duration: p.reduced ? 0 : 0.45, ease: [0.32, 0.72, 0, 1] }}
                className="overflow-hidden"
              >
                {ACTIVITY[0] ? <SceneRow row={ACTIVITY[0]} /> : null}
              </motion.div>
            ) : null}
          </AnimatePresence>
          {ACTIVITY.slice(1).map((r) => <SceneRow key={r.name} row={r} />)}
        </motion.div>
      </div>
      {showHint ? (
        <motion.span
          aria-hidden="true"
          className="absolute block"
          style={{ top: "30cqw", insetInlineStart: "58cqw" }}
          animate={p.paused || p.reduced ? { y: "20cqw", opacity: 1 } : { y: ["0cqw", "0cqw", "21cqw", "21cqw", "0cqw"], opacity: [0, 1, 1, 1, 0] }}
          transition={p.paused || p.reduced ? { duration: 0.2 } : { duration: dur, times: [0, 0.22, 0.52, 0.74, 1], repeat: Infinity, ease: "easeInOut" }}
        >
          <Fingertip trail="top" />
        </motion.span>
      ) : null}
    </div>
  );
}
