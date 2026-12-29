import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { createCracks, createShards, type Point, type ShardCell } from "./voronoi";
import { CrackLayer, ShardLayer } from "./shards";
import { ShatterContext } from "./context";


export interface ShatterProps {
  /** The content that breaks. Shards are clipped copies of it. */
  children: ReactNode;
  /** Controlled state. Set it back to false to reassemble (undo). */
  shattered?: boolean;
  /** Initial state when uncontrolled. */
  defaultShattered?: boolean;
  /** Called with true when a ShatterButton inside confirms. */
  onShatteredChange?: (shattered: boolean) => void;
  /** Number of shards. Seeds cluster near the impact. */
  pieces?: number;
  /** Close the gap after breaking, and reopen it on restore. */
  collapse?: boolean;
  /** Called once the shards have fallen and the gap has closed. */
  onShatterEnd?: () => void;
  /** Called once the content is whole and interactive again. */
  onRestoreEnd?: () => void;
  className?: string;
  style?: CSSProperties;
}

type Phase = "intact" | "cracking" | "falling" | "gone" | "restoring";

export function Shatter({
  children,
  shattered: controlled,
  defaultShattered = false,
  onShatteredChange,
  pieces = 16,
  collapse = true,
  onShatterEnd,
  onRestoreEnd,
  className,
  style,
}: ShatterProps) {
  const [internal, setInternal] = useState(defaultShattered);
  const shattered = controlled ?? internal;
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const progress = useMotionValue(defaultShattered ? 1 : 0);
  const [phase, setPhase] = useState<Phase>(defaultShattered ? "gone" : "intact");
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [cells, setCells] = useState<ShardCell[]>([]);
  const [cracks, setCracks] = useState<string[]>([]);
  const [rootHeight, setRootHeight] = useState<number | "auto">("auto");
  const impactRef = useRef<Point | null>(null);
  const runRef = useRef(0);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const callbacks = useRef({ onShatterEnd, onRestoreEnd });
  callbacks.current = { onShatterEnd, onRestoreEnd };

  const measure = useCallback(() => {
    const el = contentRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { w: rect.width, h: rect.height, x: rect.x, y: rect.y };
  }, []);

  const runShatter = useCallback(() => {
    const m = measure();
    if (!m || m.w === 0) return;
    const run = ++runRef.current;
    const impact = impactRef.current ?? { x: m.w / 2, y: m.h / 2 };
    impactRef.current = null;
    setBox({ w: m.w, h: m.h });
    setCells(createShards(m.w, m.h, impact, pieces));
    setCracks(createCracks(m.w, m.h, impact));
    setRootHeight(m.h);
    if (reduceMotion) {
      setPhase("falling");
      progress.set(1);
      if (collapse) setRootHeight(0);
      window.setTimeout(() => {
        if (runRef.current !== run) return;
        setPhase("gone");
        callbacks.current.onShatterEnd?.();
      }, 260);
      return;
    }
    setPhase("cracking");
    window.setTimeout(() => {
      if (runRef.current !== run) return;
      setPhase("falling");
      if (collapse) setRootHeight(0);
      animate(progress, 1, {
        duration: 1.3,
        ease: [0.45, 0, 0.85, 0.55],
        onComplete: () => {
          if (runRef.current !== run) return;
          setPhase("gone");
          callbacks.current.onShatterEnd?.();
        },
      });
    }, 150);
  }, [collapse, measure, pieces, progress, reduceMotion]);

  const runRestore = useCallback(() => {
    const run = ++runRef.current;
    if (!box) {
      const m = measure();
      if (m) {
        setBox({ w: m.w, h: m.h });
        setCells(createShards(m.w, m.h, { x: m.w / 2, y: m.h / 2 }, pieces));
      }
    }
    setPhase("restoring");
    setRootHeight(box?.h ?? "auto");
    if (reduceMotion) {
      progress.set(0);
      window.setTimeout(() => {
        if (runRef.current !== run) return;
        setPhase("intact");
        setRootHeight("auto");
        callbacks.current.onRestoreEnd?.();
      }, 200);
      return;
    }
    animate(progress, 0, {
      duration: 0.85,
      ease: [0.16, 1, 0.3, 1],
      onComplete: () => {
        if (runRef.current !== run) return;
        setPhase("intact");
        setRootHeight("auto");
        callbacks.current.onRestoreEnd?.();
      },
    });
  }, [box, measure, pieces, progress, reduceMotion]);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (shattered && phaseRef.current !== "falling" && phaseRef.current !== "cracking") {
      if (phaseRef.current !== "gone") runShatter();
    } else if (!shattered && phaseRef.current !== "intact" && phaseRef.current !== "restoring") {
      runRestore();
    }
  }, [shattered, runShatter, runRestore]);

  const requestShatter = useCallback(
    (point: Point) => {
      const root = rootRef.current;
      if (root) {
        const rect = root.getBoundingClientRect();
        impactRef.current = { x: point.x - rect.x, y: point.y - rect.y };
      }
      if (controlled === undefined) {
        setInternal(true);
        // Effect above observes the state change and runs the break.
      }
      onShatteredChange?.(true);
      if (controlled !== undefined) {
        // Controlled parents flip `shattered`; if they already have, break now.
        window.setTimeout(() => {
          if (phaseRef.current === "intact") runShatter();
        }, 0);
      }
    },
    [controlled, onShatteredChange, runShatter],
  );

  const broken = phase !== "intact";
  const showShards = box && (phase === "falling" || phase === "restoring");
  return (
    <ShatterContext.Provider value={{ requestShatter, broken }}>
      <motion.div
        ref={rootRef}
        className={className}
        style={{ ...style, position: "relative" }}
        animate={{ height: rootHeight }}
        transition={
          reduceMotion
            ? { duration: 0.24, ease: motionTokens.ease.standard }
            : { type: "spring", stiffness: 215, damping: 30, mass: 1 }
        }
      >
        <motion.div
          ref={contentRef}
          aria-hidden={broken || undefined}
          inert={broken ? true : undefined}
          animate={
            phase === "cracking"
              ? { x: [0, -1.5, 1.5, -1, 0.5, 0] }
              : { x: 0, opacity: broken ? 0 : 1 }
          }
          transition={
            phase === "cracking"
              ? { duration: 0.15 }
              : { duration: reduceMotion ? 0.2 : 0.05 }
          }
          style={{ visibility: phase === "gone" ? "hidden" : "visible" }}
        >
          {children}
        </motion.div>
        {phase === "cracking" && box ? (
          <CrackLayer lines={cracks} width={box.w} height={box.h} />
        ) : null}
        {showShards ? (
          <ShardLayer cells={cells} progress={progress} width={box.w} height={box.h}>
            {children}
          </ShardLayer>
        ) : null}
      </motion.div>
    </ShatterContext.Provider>
  );
}

