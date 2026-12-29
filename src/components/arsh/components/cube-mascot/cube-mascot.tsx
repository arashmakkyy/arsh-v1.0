"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { DEFAULT_LABELS, type CubeMascotLabels } from "./labels";
import { blendPose, easeInOut, poseFor, type CubePose, type CubeStatus } from "./pose";
import { paintCube, type CubeRefs } from "./paint";

export type { CubeStatus };

export interface CubeMascotProps {
  /** What the assistant is doing. Leave unset to loop through every state. */
  status?: CubeStatus;
  /** Width and height in px, 24 (inline) to 160 (empty state). */
  size?: number;
  /** Any CSS color for the cube body. Defaults to the accent. */
  color?: string;
  /** Any CSS color for the eyes, brows and mouth. Defaults to accent foreground. */
  faceColor?: string;
  /** Contact shadow and printed writing lines. Drawn at 56px and up. */
  ground?: boolean;
  /** Freeze on the current frame. Also pauses off screen and in hidden tabs. */
  paused?: boolean;
  /** Used in the accessible label, for example "Atlas, thinking". */
  name?: string;
  /** Overrides the whole accessible label. */
  label?: string;
  labels?: Partial<CubeMascotLabels>;
  /** Announce status changes in a polite live region (one mascot per view). */
  announce?: boolean;
  /** Called when the self-playing loop moves to the next state. */
  onStatusChange?: (status: CubeStatus) => void;
  className?: string;
  style?: CSSProperties;
}

const LOOP: CubeStatus[] = ["idle", "thinking", "writing", "done", "error"];
const LOOP_MS = 3000;
const SPARK_PATH = "M0 -10.08Q1.61 -1.61 10.08 0Q1.61 1.61 0 10.08Q-1.61 1.61 -10.08 0Q-1.61 -1.61 0 -10.08Z";
const SPARK2_PATH = "M0 -4.56Q0.73 -0.73 4.56 0Q0.73 0.73 0 4.56Q-0.73 0.73 -4.56 0Q-0.73 -0.73 0 -4.56Z";

export function CubeMascot({
  status, size = 96, color, faceColor, ground = true, paused = false,
  name = "Assistant", label, labels, announce = false,
  onStatusChange, className, style,
}: CubeMascotProps) {
  const reduced = useReducedMotion() ?? false;
  const clipId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [loopStatus, setLoopStatus] = useState<CubeStatus>("idle");
  const current = status ?? loopStatus;
  const words = { ...DEFAULT_LABELS.status, ...labels?.status };
  const ariaLabel = label ?? `${name}, ${words[current]}`;
  const compact = size < 56;

  const rootRef = useRef<HTMLSpanElement>(null);
  const refs = useRef<CubeRefs>({});
  const state = useRef({
    status: current, since: 0, clock: 0, last: 0, visible: true,
    from: poseFor(current, 0, 0, true, 0) as CubePose,
    shown: poseFor(current, 0, 0, true, 0) as CubePose,
    blendStart: -1, blendMs: 420, yawBase: 0,
  });
  const opts = useRef({ paused, reduced, ground, compact });
  opts.current = { paused, reduced, ground, compact };
  const statusCb = useRef(onStatusChange);
  statusCb.current = onStatusChange;

  useEffect(() => {
    if (status !== undefined || paused) return;
    const id = window.setInterval(() => {
      setLoopStatus((prev) => LOOP[(LOOP.indexOf(prev) + 1) % LOOP.length] ?? "idle");
    }, LOOP_MS);
    return () => window.clearInterval(id);
  }, [status, paused]);

  useEffect(() => {
    if (status === undefined) statusCb.current?.(loopStatus);
  }, [status, loopStatus]);

  /* One rAF loop writes SVG attributes directly; React never re-renders
     per frame. The clock only runs while visible, so it resumes in place. */
  useEffect(() => {
    const s = state.current;
    const el = rootRef.current;
    const io = el ? new IntersectionObserver(([e]) => { s.visible = e?.isIntersecting ?? true; }) : null;
    if (el && io) io.observe(el);
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const o = opts.current;
      const dt = s.last ? Math.min(0.1, (now - s.last) / 1000) : 0;
      s.last = now;
      if (o.paused || !s.visible || document.hidden) return;
      if (!o.reduced) s.clock += dt;
      const t = s.clock;
      if (s.status !== current) {
        /* Blend from the pose on screen; a turn caught mid-flight keeps
           turning forward to the next quarter instead of unwinding. */
        s.from = s.shown;
        s.yawBase = current === "thinking"
          ? 90 * Math.round(s.shown.yaw / 90)
          : 90 * Math.ceil((s.shown.yaw - 0.001) / 90);
        if (s.status !== "thinking" && current !== "thinking") s.yawBase = 90 * Math.round(s.shown.yaw / 90);
        s.status = current;
        s.since = t;
        s.blendStart = t;
        s.blendMs = current === "error" ? 240 : 420;
      }
      let pose = poseFor(current, t, t - s.since, o.reduced, s.yawBase);
      if (!o.reduced && s.blendStart >= 0) {
        const k = Math.min(1, (t - s.blendStart) / (s.blendMs / 1000));
        pose = blendPose(s.from, pose, easeInOut(k));
        if (k >= 1) s.blendStart = -1;
      }
      s.shown = pose;
      paintCube(refs.current, pose, t - s.since, o.compact, o.ground);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io?.disconnect(); };
  }, [current]);

  const ref = (key: string) => (node: SVGElement | null) => { refs.current[key] = node; };
  const vars = {
    "--cube-body": color ?? "var(--accent)",
    "--cube-ink": faceColor ?? "color-mix(in oklab, var(--accent) 8%, white)",
    "--cube-top": "color-mix(in oklab, var(--cube-body), white 26%)",
    "--cube-front": "var(--cube-body)",
    "--cube-side": "color-mix(in oklab, var(--cube-body), black 30%)",
    "--cube-line": "color-mix(in oklab, var(--foreground) 52%, transparent)",
    "--cube-shadow": "color-mix(in oklab, var(--foreground) 9%, transparent)",
    "--cube-sparkle": "var(--cube-body)",
  } as CSSProperties;

  return (
    <span
      ref={rootRef}
      data-status={current}
      className={className}
      style={{
        ...vars, display: "inline-block", width: size, height: size,
        flexShrink: 0, lineHeight: 0, ...style,
      } as CSSProperties}
    >
      <svg
        role="img" aria-label={ariaLabel} width={size} height={size}
        viewBox="0 0 100 100" style={{ display: "block", overflow: "visible" }}
      >
        <defs>
          <clipPath id={`cube-${clipId}`}><path ref={ref("clip")} d="" /></clipPath>
        </defs>
        <path ref={ref("shadow")} d="" opacity={0} style={{ fill: "var(--cube-shadow)" }} />
        <g clipPath={`url(#cube-${clipId})`}>
          <path ref={ref("under")} d="" style={{ fill: "var(--cube-front)" }} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} ref={ref(`fill${i}`)} d="" display="none" style={{ fill: "var(--cube-front)" }} />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <g key={i} ref={ref(`feat${i}`)} display="none">
              <rect ref={ref(`eye${i}L`)} width={10} height={17} rx={5} style={{ fill: "var(--cube-ink)" }} />
              <rect ref={ref(`eye${i}R`)} width={10} height={17} rx={5} style={{ fill: "var(--cube-ink)" }} />
              <g fill="none" strokeLinecap="round" style={{ stroke: "var(--cube-ink)" }}>
                <path ref={ref(`arc${i}L`)} d="" opacity={0} strokeWidth={3.91} />
                <path ref={ref(`arc${i}R`)} d="" opacity={0} strokeWidth={3.91} />
                <path ref={ref(`brow${i}L`)} d="" opacity={0} strokeWidth={3.4} />
                <path ref={ref(`brow${i}R`)} d="" opacity={0} strokeWidth={3.4} />
                <path ref={ref(`mouth${i}`)} d="" strokeWidth={3.4} />
              </g>
            </g>
          ))}
        </g>
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i} ref={ref(`line${i}`)} d="" display="none" fill="none"
            strokeWidth={2.3} strokeLinecap="round" style={{ stroke: "var(--cube-line)" }}
          />
        ))}
        <g ref={ref("spark")} display="none">
          <path d={SPARK_PATH} style={{ fill: "var(--cube-sparkle)" }} />
        </g>
        <g ref={ref("spark2")} display="none">
          <path d={SPARK2_PATH} style={{ fill: "var(--cube-sparkle)" }} />
        </g>
      </svg>
      {announce ? <span aria-live="polite" className="sr-only">{ariaLabel}</span> : null}
    </span>
  );
}
