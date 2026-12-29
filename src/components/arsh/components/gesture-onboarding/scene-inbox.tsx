import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { motion } from "motion/react";
import { Archive } from "lucide-react";
import { Fingertip, SceneLabel, SceneRow, type PersonRow } from "./shared";
import { TARGET_LABEL, type GestureArtwork } from "./types";

export interface SceneProps {
  active: boolean;
  done: boolean;
  hint: boolean;
  speed: number;
  paused: boolean;
  reduced: boolean;
  describedBy: string;
  artwork?: GestureArtwork;
  onDone: () => void;
  onInteract: (interacting: boolean) => void;
}

const INBOX: PersonRow[] = [
  { name: "Emma Collins", sub: "Spring launch", time: "9:41", hue: "var(--tone-sky)" },
  { name: "Marcus Johnson", sub: "Build 2.4 is ready", time: "9:12", hue: "var(--tone-green)", strong: true, unread: true },
  { name: "Jasmine Brooks", sub: "Critique notes", time: "Yesterday", hue: "var(--tone-orchid)" },
  { name: "Olivia Bennett", sub: "Staging is back", time: "Yesterday", hue: "var(--tone-violet)" },
  { name: "Daniel Kim", sub: "Lunch on Friday?", time: "Mon", hue: "var(--tone-amber)" },
];

const cardStyle = {
  top: "8.8cqw",
  insetInline: "5.9cqw",
  height: "71.9cqw",
  borderRadius: "4.5cqw",
} as const;

export function InboxScene(p: SceneProps) {
  const [dx, setDx] = useState<number | null>(null);
  const [rtl, setRtl] = useState(false);
  const sign = rtl ? 1 : -1;
  const [gone, setGone] = useState(false);
  const start = useRef<{ x: number; t: number; rtl: boolean } | null>(null);
  const showHint = p.hint && p.active && !p.done && dx === null;
  const dur = 3.4 / Math.max(p.speed, 0.01);

  useEffect(() => { if (!p.done) setGone(false); }, [p.done]);
  useEffect(() => {
    const read = () => setRtl(document.documentElement.dir === "rtl" || getComputedStyle(document.documentElement).direction === "rtl");
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
    return () => mo.disconnect();
  }, []);

  const archive = () => {
    if (p.done) return;
    setGone(true);
    window.setTimeout(p.onDone, p.reduced ? 0 : 420);
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (p.done) return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    start.current = { x: e.clientX, t: performance.now(), rtl };
    e.currentTarget.setPointerCapture(e.pointerId);
    p.onInteract(true);
    setDx(0);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    const raw = (e.clientX - start.current.x) * (start.current.rtl ? -1 : 1);
    setDx(Math.max(-260, Math.min(24, raw)) * (start.current.rtl ? -1 : 1));
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    const raw = (e.clientX - start.current.x) * (start.current.rtl ? -1 : 1);
    const vel = raw / Math.max(performance.now() - start.current.t, 1);
    start.current = null;
    p.onInteract(false);
    if (raw < -72 || vel < -0.55) archive();
    else setDx(null);
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    if (e.key === "Delete" || e.key === "Backspace" || e.key === (rtl ? "ArrowRight" : "ArrowLeft")) {
      e.preventDefault();
      archive();
    }
  };

  const hintX = showHint && !p.paused && !p.reduced
    ? { x: ["0%", "0%", `${sign * 34}%`, `${sign * 34}%`, "0%"] }
    : { x: showHint ? `${sign * 30}%` : "0%" };
  const rowAnimate = gone
    ? { x: `${sign * 112}%`, height: 0, opacity: 0 }
    : dx !== null
      ? { x: dx, height: "17.9cqw", opacity: 1 }
      : { ...hintX, height: "17.9cqw", opacity: 1 };

  return (
    <div className="absolute inset-0">
      <SceneLabel>Inbox</SceneLabel>
      <div
        role="button"
        tabIndex={p.active ? 0 : -1}
        aria-label={TARGET_LABEL.swipe}
        aria-describedby={p.describedBy}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        className="absolute overflow-hidden border border-border bg-surface outline-none focus-visible:ring-2 focus-visible:ring-accent"
        style={{ ...cardStyle, touchAction: "pan-y" }}
      >
        {INBOX[0] ? <SceneRow row={INBOX[0]} tall /> : null}
        <motion.div
          key={rtl ? "rtl" : "ltr"}
          className="relative"
          style={{ overflow: gone ? "hidden" : "visible" }}
          animate={rowAnimate}
          transition={
            gone
              ? { duration: p.reduced ? 0 : 0.42, ease: [0.32, 0.72, 0, 1] }
              : dx !== null
                ? { duration: 0 }
                : showHint && !p.paused && !p.reduced
                  ? { duration: dur, times: [0, 0.22, 0.52, 0.74, 1], repeat: Infinity, ease: "easeInOut" }
                  : { type: "spring", stiffness: 320, damping: 30 }
          }
        >
          <span
            aria-hidden="true"
            className="absolute inset-y-0 flex items-center justify-start"
            style={{ insetInlineStart: "100%", width: "60%", paddingInlineStart: "9cqw", background: "var(--go-accent)" }}
          >
            <Archive style={{ width: "5.4cqw", height: "5.4cqw", color: "var(--control-thumb)" }} strokeWidth={1.5} />
          </span>
          {INBOX[1] ? <SceneRow row={INBOX[1]} tall /> : null}
        </motion.div>
        {INBOX.slice(2).map((r) => <SceneRow key={r.name} row={r} tall />)}
      </div>
      {showHint ? (
        <motion.span
          key={rtl ? "rtl" : "ltr"}
          aria-hidden="true"
          className="absolute block"
          style={{ top: "35.5cqw", insetInlineStart: "58cqw" }}
          animate={p.paused || p.reduced ? { x: `${sign * 30}cqw`, opacity: 1 } : { x: ["0cqw", "0cqw", `${sign * 30}cqw`, `${sign * 30}cqw`, "0cqw"], opacity: [0, 1, 1, 1, 0] }}
          transition={p.paused || p.reduced ? { duration: 0.2 } : { duration: dur, times: [0, 0.22, 0.52, 0.74, 1], repeat: Infinity, ease: "easeInOut" }}
        >
          <Fingertip trail="start" />
        </motion.span>
      ) : null}
    </div>
  );
}

