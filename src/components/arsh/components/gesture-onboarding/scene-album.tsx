import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Fingertip } from "./shared";
import { TARGET_LABEL } from "./types";
import type { SceneProps } from "./scene-inbox";

const MENU = ["Share", "Add to album", "Copy link"];
const TILES = ["var(--tone-sky)", "var(--tone-teal)", "var(--tone-green)", "var(--tone-amber)", "var(--tone-rose)", "var(--tone-violet)", "var(--tone-orchid)", "var(--tone-amber)", "var(--tone-sky)"];

/** Album photo, or a soft tone tile when no artwork is supplied. */
function Tile({ src, tone, peek }: { src?: string; tone: string; peek?: boolean }) {
  const style = {
    width: "25cqw", height: "25cqw", borderRadius: "2.8cqw",
    filter: peek ? "blur(1.5px) saturate(0.85)" : undefined,
  } as const;
  return src ? (
    <img src={src} alt="" loading="lazy" draggable={false} className="block object-cover" style={style} />
  ) : (
    <span aria-hidden="true" className="block" style={{ ...style, background: `linear-gradient(150deg, color-mix(in oklab, ${tone} 34%, white), color-mix(in oklab, ${tone} 62%, white))` }} />
  );
}

export function AlbumScene(p: SceneProps) {
  const [holding, setHolding] = useState(false);
  const [peek, setPeek] = useState(false);
  const [ringKey, setRingKey] = useState(0);
  const timer = useRef<number | null>(null);
  const showHint = p.hint && p.active && !p.done && !holding && !peek;
  const dur = 3.4 / Math.max(p.speed, 0.01);

  useEffect(() => { if (!p.done) setPeek(false); }, [p.done]);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  const openPeek = () => {
    setHolding(false);
    setPeek(true);
    p.onInteract(false);
    if (!p.done) p.onDone();
  };
  const startHold = () => {
    if (peek) { setPeek(false); return; }
    setHolding(true);
    setRingKey((k) => k + 1);
    p.onInteract(true);
    timer.current = window.setTimeout(openPeek, p.reduced ? 120 : 900);
  };
  const cancelHold = () => {
    if (timer.current) window.clearTimeout(timer.current);
    if (holding) { setHolding(false); p.onInteract(false); }
  };
  const keyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); startHold(); }
    if (e.key === "Escape" && peek) setPeek(false);
  };
  const keyUp = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === " " || e.key === "Enter") cancelHold();
  };

  const ring = (progress: "hint" | "hold" | "key") => (
    <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute block" style={{ width: "19cqw", height: "19cqw", top: "35.5cqw", insetInlineStart: "40.5cqw" }}>
      <circle cx="50" cy="50" r="44" fill="none" stroke="color-mix(in oklab, white 65%, transparent)" strokeWidth="7" />
      <motion.circle
        key={progress === "hold" ? ringKey : progress}
        cx="50" cy="50" r="44" fill="none"
        stroke="var(--go-accent)" strokeWidth="7" strokeLinecap="round"
        strokeDasharray="276.5"
        transform="rotate(-90 50 50)"
        initial={{ strokeDashoffset: 276.5 }}
        animate={
          progress === "key"
            ? { strokeDashoffset: 276.5 * 0.34 }
            : progress === "hold"
              ? { strokeDashoffset: 0 }
              : { strokeDashoffset: [276.5, 276.5, 0, 0, 276.5] }
        }
        transition={
          progress === "hold"
            ? { duration: p.reduced ? 0.12 : 0.9, ease: "linear" }
            : progress === "hint"
              ? { duration: dur, times: [0, 0.22, 0.62, 0.8, 1], repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.2 }
        }
      />
    </svg>
  );

  return (
    <div className="absolute inset-0">
      <div
        className="absolute grid"
        style={{ top: "4.5cqw", insetInline: "9.5cqw", gridTemplateColumns: "repeat(3, 25cqw)", gap: "2.95cqw" }}
      >
        {TILES.map((tone, i) =>
          i === 4 ? (
            <span key={i} className="block" style={{ width: "25cqw", height: "25cqw" }} />
          ) : (
            <Tile key={i} src={p.artwork?.album?.[i]} tone={tone} peek={peek} />
          ),
        )}
      </div>
      <AnimatePresence>
        {peek ? (
          <motion.span
            key="scrim"
            aria-hidden="true"
            className="absolute inset-0 block"
            style={{ background: "color-mix(in oklab, var(--surface-muted) 62%, transparent)", backdropFilter: "blur(3px)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: p.reduced ? 0 : 0.3 }}
          />
        ) : null}
      </AnimatePresence>
      <motion.div
        role="button"
        tabIndex={p.active ? 0 : -1}
        aria-label={TARGET_LABEL.hold}
        aria-describedby={p.describedBy}
        aria-expanded={peek}
        onPointerDown={(e: PointerEvent<HTMLDivElement>) => { e.preventDefault(); startHold(); }}
        onPointerUp={cancelHold}
        onPointerLeave={cancelHold}
        onKeyDown={keyDown}
        onKeyUp={keyUp}
        className={`absolute overflow-hidden outline-none ${peek ? "" : "focus-visible:ring-2 focus-visible:ring-accent"}`}
        style={{ top: "32.4cqw", insetInlineStart: "37.4cqw", width: "25.2cqw", height: "25.2cqw", touchAction: "none", WebkitTouchCallout: "none" }}
        animate={{
          scale: peek ? 1.78 : holding ? 0.96 : 1,
          y: peek ? "-9cqw" : "0cqw",
          borderRadius: peek ? "5.8cqw" : "2.8cqw",
          zIndex: peek ? 20 : 10,
        }}
        transition={p.reduced ? { duration: 0 } : { type: "spring", stiffness: 240, damping: peek ? 19 : 26 }}
      >
        {p.artwork?.album?.[4] ? (
          <img src={p.artwork.album[4]} alt="" draggable={false} className="block h-full w-full object-cover" />
        ) : (
          <span aria-hidden="true" className="block h-full w-full" style={{ background: `linear-gradient(150deg, color-mix(in oklab, ${TILES[4]} 34%, white), color-mix(in oklab, ${TILES[4]} 62%, white))` }} />
        )}
      </motion.div>
      <AnimatePresence>
        {peek ? (
          <motion.div
            key="menu"
            aria-hidden="true"
            className="absolute overflow-hidden border border-border"
            style={{
              top: "63cqw",
              insetInlineStart: "27cqw",
              width: "44cqw",
              borderRadius: "4cqw",
              background: "color-mix(in oklab, var(--surface) 82%, transparent)",
              backdropFilter: "blur(14px) saturate(1.3)",
              boxShadow: "0 4cqw 8cqw -2.4cqw color-mix(in oklab, black 18%, transparent)",
              zIndex: 21,
            }}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={p.reduced ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 26, delay: 0.06 }}
          >
            {MENU.map((item, i) => (
              <span
                key={item}
                className="flex items-center text-foreground"
                style={{
                  height: "6.9cqw",
                  paddingInline: "3.6cqw",
                  fontSize: "clamp(12px, 3.2cqw, 14px)",
                  boxShadow: i ? "inset 0 1px 0 var(--border-subtle)" : undefined,
                }}
              >
                <bdi>{item}</bdi>
              </span>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
      {holding ? ring("hold") : showHint ? ring(p.paused || p.reduced ? "key" : "hint") : null}
      {showHint ? (
        <motion.span
          aria-hidden="true"
          className="absolute block"
          style={{ top: "40.5cqw", insetInlineStart: "45.5cqw" }}
          animate={p.paused || p.reduced ? { scale: 0.92, opacity: 1 } : { scale: [1.12, 0.92, 0.92, 1.05], opacity: [0, 1, 1, 0] }}
          transition={p.paused || p.reduced ? { duration: 0.2 } : { duration: dur, times: [0, 0.22, 0.8, 1], repeat: Infinity, ease: "easeInOut" }}
        >
          <Fingertip trail="none" />
        </motion.span>
      ) : null}
    </div>
  );
}

