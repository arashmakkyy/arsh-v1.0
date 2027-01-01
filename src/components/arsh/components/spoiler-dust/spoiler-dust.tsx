import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { useReducedMotion } from "motion/react";
import { SpoilerContext } from "./context";
import { DustEngine } from "./dust-engine";
import { SampleConversation } from "./conversation";
import type { SpoilerDustProps, SpoilerEntry, SpoilerScope } from "./types";

/**
 * A scope for spoilers in chat, reviews, and comments. Everything marked
 * with Spoiler inside it sits under a fine shimmering dust that drifts and
 * twinkles in place and parts around the pointer like sand. A tap blows
 * the dust away from the touch point; tapping again settles it back.
 * Without children it renders a sample conversation.
 */
export function SpoilerDust({
  children,
  density = 1,
  speed = 1,
  paused = false,
  accent,
  className,
  style,
}: SpoilerDustProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<DustEngine | null>(null);
  const pendingRef = useRef<SpoilerEntry[]>([]);
  const suppressUntilRef = useRef(0);
  const [announcement, setAnnouncement] = useState("");
  const reducedMotion = useReducedMotion() ?? false;
  const optionsRef = useRef({ density, speed, paused, reducedMotion });
  optionsRef.current = { density, speed, paused, reducedMotion };

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !ctx) return;
    const engine = new DustEngine(root, canvas, ctx, optionsRef.current);
    engineRef.current = engine;
    for (const entry of pendingRef.current) engine.register(entry);
    pendingRef.current = [];
    engine.resize();
    // Resample grain colors once the host theme has settled after mount.
    const settle = requestAnimationFrame(() => engine.resize());
    const resize = new ResizeObserver(() => engine.resize());
    resize.observe(root);
    const intersect = new IntersectionObserver(
      ([e]) => {
        engine.visible = e?.isIntersecting ?? false;
        engine.kick();
      },
      { threshold: 0 },
    );
    intersect.observe(root);
    const onVisibility = () => engine.kick();
    document.addEventListener("visibilitychange", onVisibility);
    // Theme changes recolor the dust (grains sample the spoiler's color).
    const theme = new MutationObserver(() => engine.resize());
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-accent"],
    });
    return () => {
      cancelAnimationFrame(settle);
      resize.disconnect();
      intersect.disconnect();
      theme.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setOptions({ density, speed, paused, reducedMotion });
  }, [density, speed, paused, reducedMotion]);

  const scope = useMemo<SpoilerScope>(
    () => ({
      register: (entry) => {
        if (engineRef.current) engineRef.current.register(entry);
        else pendingRef.current.push(entry);
        return () => engineRef.current?.unregister(entry.id);
      },
      setOrigin: (id, x, y) => engineRef.current?.setOrigin(id, x, y),
      playToggle: (id, revealed) => engineRef.current?.playToggle(id, revealed),
      announce: (message) => {
        setAnnouncement("");
        requestAnimationFrame(() => setAnnouncement(message));
      },
      suppressAnnouncements: () => {
        suppressUntilRef.current = performance.now() + 600;
      },
      announcementsSuppressed: () => performance.now() < suppressUntilRef.current,
      accent,
    }),
    [accent],
  );

  const onPointerMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = rootRef.current?.getBoundingClientRect();
    if (rect) {
      engineRef.current?.pointerMove(e.clientX - rect.left, e.clientY - rect.top);
    }
  }, []);

  return (
    <SpoilerContext.Provider value={scope}>
      <div
        ref={rootRef}
        data-spoiler-dust=""
        className={`@container relative ${className ?? ""}`}
        style={style}
        onPointerMove={onPointerMove}
        onPointerLeave={() => engineRef.current?.pointerLeave()}
      >
        {children ?? <SampleConversation />}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full overflow-clip"
        />
        <p role="status" aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </SpoilerContext.Provider>
  );
}
