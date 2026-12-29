import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { motion } from "motion/react";
import { Heart } from "lucide-react";
import { Fingertip, Orb, Ripple } from "./shared";
import { TARGET_LABEL } from "./types";
import type { SceneProps } from "./scene-inbox";

export function PostScene(p: SceneProps) {
  const [burst, setBurst] = useState(0);
  const [tapAt, setTapAt] = useState<{ x: number; y: number } | null>(null);
  const last = useRef(0);
  const showHint = p.hint && p.active && !p.done;
  const dur = 3.4 / Math.max(p.speed, 0.01);

  const like = (x = 50, y = 50) => {
    if (p.done) return;
    setTapAt({ x, y });
    setBurst((b) => b + 1);
    p.onDone();
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const now = performance.now();
    p.onInteract(true);
    if (now - last.current < 380) {
      last.current = 0;
      like(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
    } else {
      last.current = now;
    }
    window.setTimeout(() => p.onInteract(false), 420);
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const now = performance.now();
      if (now - last.current < 600) { last.current = 0; like(); }
      else last.current = now;
    }
  };

  return (
    <div className="absolute inset-0">
      <div className="absolute flex items-center" style={{ top: "5.7cqw", insetInline: "6.1cqw", gap: "2.6cqw" }}>
        <Orb hue="var(--tone-sky)" size="8.2cqw" />
        <span className="flex flex-col" style={{ gap: "0.8cqw" }}>
          <bdi className="text-foreground" style={{ fontSize: "clamp(12px, 3.4cqw, 15px)", lineHeight: 1.2 }}>Mateo Alvarez</bdi>
          <bdi className="text-secondary" style={{ fontSize: "clamp(12px, 2.95cqw, 13px)", lineHeight: 1.2 }}>Lisbon, Portugal</bdi>
        </span>
      </div>
      <div
        role="button"
        tabIndex={p.active ? 0 : -1}
        aria-label={TARGET_LABEL["double-tap"]}
        aria-describedby={p.describedBy}
        onPointerDown={down}
        onKeyDown={key}
        className="absolute overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-accent"
        style={{ top: "17.7cqw", insetInline: "5.9cqw", height: "56.7cqw", borderRadius: "4cqw", touchAction: "manipulation" }}
      >
        {p.artwork?.post ? (
          <img src={p.artwork.post} alt="" draggable={false} className="block h-full w-full object-cover" />
        ) : (
          <span aria-hidden="true" className="block h-full w-full" style={{ background: "linear-gradient(160deg, color-mix(in oklab, var(--tone-sky) 30%, white), color-mix(in oklab, var(--tone-amber) 48%, white))" }} />
        )}
        {burst > 0 && tapAt ? (
          <motion.span
            key={burst}
            aria-hidden="true"
            className="absolute block"
            style={{ left: `${tapAt.x}%`, top: `${tapAt.y}%`, translate: "-50% -50%" }}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: [0.4, 1.25, 1], opacity: [0, 1, 1, 0], y: [0, 0, -26] }}
            transition={{ duration: p.reduced ? 0.2 : 1.15, times: [0, 0.32, 0.55, 1], ease: "easeOut" }}
          >
            <Heart fill="white" strokeWidth={1.5} style={{ width: "17cqw", height: "17cqw", color: "white", filter: "drop-shadow(0 1.4cqw 3cqw rgb(0 0 0 / 0.3))" }} />
          </motion.span>
        ) : null}
      </div>
      <div className="absolute flex items-center" style={{ top: "78.5cqw", insetInline: "6.1cqw", gap: "2.2cqw" }}>
        <motion.span
          key={p.done ? "liked" : "plain"}
          initial={p.done && !p.reduced ? { scale: 0.6 } : false}
          animate={{ scale: [0.6, 1.3, 1] }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="block"
        >
          <Heart
            fill={p.done ? "var(--go-accent)" : "none"}
            strokeWidth={1.5}
            style={{ width: "5cqw", height: "5cqw", color: p.done ? "var(--go-accent)" : "var(--foreground)" }}
          />
        </motion.span>
        <bdi className="text-foreground" style={{ fontSize: "clamp(12px, 3.4cqw, 15px)" }}>
          <span className="font-medium">{p.done ? "1,285" : "1,284"}</span> likes
        </bdi>
        <bdi className="ms-auto text-muted" style={{ fontSize: "clamp(11px, 2.72cqw, 12px)" }}>2h</bdi>
      </div>
      {showHint ? (
        <span aria-hidden="true" className="absolute block" style={{ top: "41.5cqw", insetInlineStart: "45.5cqw" }}>
          {p.paused || p.reduced ? (
            <>
              <span className="absolute block" style={{ translate: "-4.5cqw -4.5cqw" }}><Ripple playKey={1} /></span>
              <span className="absolute block" style={{ translate: "-4.5cqw -4.5cqw" }}><Ripple playKey={2} /></span>
              <Fingertip trail="none" />
            </>
          ) : (
            <HintTaps dur={dur} />
          )}
        </span>
      ) : null}
    </div>
  );
}

function HintTaps({ dur }: { dur: number }) {
  const [cycle, setCycle] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setCycle((c) => c + 1), dur * 1000);
    return () => window.clearInterval(id);
  }, [dur]);
  return (
    <>
      <span className="absolute block" style={{ translate: "-4.5cqw -4.5cqw" }}>
        <Ripple key={`a${cycle}`} playKey={cycle * 2} delay={dur * 0.2} />
      </span>
      <span className="absolute block" style={{ translate: "-4.5cqw -4.5cqw" }}>
        <Ripple key={`b${cycle}`} playKey={cycle * 2 + 1} delay={dur * 0.38} />
      </span>
      <motion.span
        className="block"
        animate={{ scale: [1.12, 0.92, 1.04, 0.92, 1.08], opacity: [0, 1, 1, 1, 0] }}
        transition={{ duration: dur, times: [0, 0.2, 0.3, 0.38, 0.62], repeat: Infinity, ease: "easeInOut" }}
      >
        <Fingertip trail="none" />
      </motion.span>
    </>
  );
}
