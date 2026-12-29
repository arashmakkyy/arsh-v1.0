"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import {
  blendPose, bodyPath, easeInOut, eyePath, poseFor,
  LINE_PATH, SWIRL_PATH, type GhostStatus, type Pose,
} from "./pose";

export type { GhostStatus };

export interface GhostMascotProps {
  status?: GhostStatus;
  size?: number;
  tone?: "accent" | "sheet" | "ink";
  color?: string;
  eyeColor?: string;
  ground?: boolean;
  paused?: boolean;
  name?: string;
  label?: string;
  announce?: boolean;
  onStatusChange?: (status: GhostStatus) => void;
  className?: string;
  style?: CSSProperties;
}

const STAR_PATH = "M0 -1C.1 -.28 .28 -.1 1 0C.28 .1 .1 .28 0 1C-.1 .28 -.28 .1 -1 0C-.28 -.1 -.1 -.28 0 -1Z";
const LOOP: GhostStatus[] = ["idle", "listening", "thinking", "writing", "done", "error"];
const BLEND_MS = 400;
const LOOP_MS = 2600;
const LIFT = "oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)";
const ACCENT_VARS = `[--ghost-body:var(--accent)] [--ghost-mark:var(--accent)] dark:[--ghost-body:${LIFT}] dark:[--ghost-mark:${LIFT}]`;
const MARK_VARS = `[--ghost-mark:var(--accent)] dark:[--ghost-mark:${LIFT}]`;

type Refs = Record<string, SVGElement | null>;

export function GhostMascot({
  status, size = 96, tone = "accent", color, eyeColor,
  ground = true, paused = false,
  name = "Assistant", label, announce = false,
  onStatusChange, className, style,
}: GhostMascotProps) {
  const reduced = useReducedMotion() ?? false;
  const clipId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [loopStatus, setLoopStatus] = useState<GhostStatus>("idle");
  const current = status ?? loopStatus;
  const ariaLabel = label ?? `${name}, ${current}`;
  const compact = size < 56;

  const rootRef = useRef<HTMLSpanElement>(null);
  const refs = useRef<Refs>({});
  const state = useRef({
    status: current, since: 0, clock: 0, last: 0, hemPhase: 0,
    from: poseFor(current, 0, 0, true) as Pose, blendStart: -1, visible: true,
  });
  const opts = useRef({ paused, reduced, ground: ground && !compact, compact });
  opts.current = { paused, reduced, ground: ground && !compact, compact };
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

  useEffect(() => {
    const s = state.current;
    const el = rootRef.current;
    const io = el ? new IntersectionObserver(([entry]) => { s.visible = entry?.isIntersecting ?? true; }) : null;
    if (el && io) io.observe(el);
    let raf = 0;
    const set = (key: string, attr: string, value: string | number) =>
      refs.current[key]?.setAttribute(attr, String(value));
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const o = opts.current;
      const dt = s.last ? Math.min(0.1, (now - s.last) / 1000) : 0;
      s.last = now;
      if (o.paused || !s.visible || document.hidden) return;
      if (!o.reduced) {
        s.clock += dt;
        s.hemPhase += dt * (current === "thinking" ? 5.2 : current === "writing" ? 3.4 : 4.2);
      }
      const t = s.clock;
      if (s.status !== current) {
        s.from = poseFor(s.status, t, t - s.since, o.reduced);
        s.status = current;
        s.since = t;
        s.blendStart = t;
      }
      let pose = poseFor(current, t, t - s.since, o.reduced);
      if (!o.reduced && s.blendStart >= 0) {
        const k = Math.min(1, (t - s.blendStart) / (BLEND_MS / 1000));
        pose = blendPose(s.from, pose, easeInOut(k));
        if (k >= 1) s.blendStart = -1;
      }
      const stretch = o.reduced ? 0 : Math.max(-1.6, Math.min(1.6, -pose.bodyY * 0.35));
      const d = bodyPath(pose.flare, pose.hemAmp, pose.hemY, s.hemPhase, stretch);
      set("clip", "d", d);
      set("shade", "d", d);
      set("body", "d", d);
      set("ghost", "transform",
        `translate(0 ${pose.bodyY.toFixed(2)}) rotate(${pose.rot.toFixed(2)} 60 58) translate(60 46) scale(${pose.sx.toFixed(3)} ${pose.sy.toFixed(3)}) translate(-60 -46)`);
      set("ghost", "opacity", pose.opacity.toFixed(3));
      const eyeScale = o.compact ? 1.28 : 1;
      const cy = 50 + pose.eyeY;
      set("eyeL", "d", eyePath(50 + pose.eyeX, cy, pose.eyeW * eyeScale, pose.eyeH * eyeScale, pose.squint, pose.droop, -1));
      set("eyeR", "d", eyePath(70 + pose.eyeX, cy, pose.eyeW * eyeScale, pose.eyeH * eyeScale, pose.squint, pose.droop, 1));
      set("ground", "transform", `translate(60 112) scale(${pose.ground.toFixed(3)} 1)`);
      set("ground", "opacity", o.ground ? pose.groundOpacity.toFixed(3) : 0);
      set("swirl", "transform", `translate(90 21) rotate(${pose.swirlRot.toFixed(1)}) scale(${o.compact ? 1.25 : 1})`);
      set("swirl", "stroke-dasharray", `${pose.swirlDash.toFixed(3)} 3`);
      set("swirl", "opacity", pose.swirl.toFixed(3));
      set("star", "transform", `translate(91 22) rotate(${pose.sparkleRot.toFixed(1)}) scale(${pose.sparkle.toFixed(2)})`);
      set("star", "opacity", Math.min(1, pose.sparkle));
      set("star2", "transform", `translate(100.5 35.5) rotate(${pose.sparkle2Rot.toFixed(1)}) scale(${pose.sparkle2.toFixed(2)})`);
      set("star2", "opacity", Math.min(1, pose.sparkle2));
      set("line", "stroke-dasharray", `${pose.line.toFixed(3)} 3`);
      set("line", "opacity", pose.lineOpacity.toFixed(3));
      set("pen", "transform", `translate(${pose.penX.toFixed(2)} ${pose.penY.toFixed(2)})`);
      set("pen", "opacity", pose.penOpacity.toFixed(3));
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io?.disconnect(); };
  }, [current]);

  const toneVars: CSSProperties = color
    ? ({ "--ghost-body": color, "--ghost-eye": eyeColor ?? `color-mix(in oklab, ${color} 22%, black)`, "--ghost-mark": color } as CSSProperties)
    : tone === "ink"
      ? ({ "--ghost-body": "var(--foreground)", "--ghost-eye": eyeColor ?? "var(--background)", "--ghost-mark": "var(--foreground)" } as CSSProperties)
      : tone === "sheet"
        ? ({ "--ghost-body": "var(--surface-raised)", "--ghost-eye": eyeColor ?? "var(--foreground)" } as CSSProperties)
        : ({ "--ghost-eye": eyeColor ?? "var(--control-thumb)" } as CSSProperties);
  const ref = (key: string) => (node: SVGElement | null) => { refs.current[key] = node; };
  const initial = bodyPath(3.4, 2.1, 88.6, 0, 0);
  const markStroke = compact ? 3 : 2.3;

  return (
    <span
      ref={rootRef}
      data-status={current}
      className={[!color && tone === "accent" ? ACCENT_VARS : !color && tone === "sheet" ? MARK_VARS : "", className].filter(Boolean).join(" ")}
      style={{
        ...toneVars,
        "--ghost-shade": "color-mix(in oklab, var(--ghost-body) 84%, black)",
        "--ghost-ground": "color-mix(in oklab, var(--foreground) 10%, transparent)",
        display: "inline-block", width: size, height: size, flexShrink: 0, lineHeight: 0,
        ...style,
      } as CSSProperties}
    >
      <svg
        role="img" aria-label={ariaLabel} width={size} height={size}
        viewBox={compact ? "15 9 92 92" : "0 0 120 120"}
        style={{ display: "block", overflow: "visible" }}
      >
        <defs>
          <clipPath id={`ghost-${clipId}`}><path ref={ref("clip")} d={initial} /></clipPath>
        </defs>
        <ellipse ref={ref("ground")} cx={0} cy={0} rx={23} ry={3.1} opacity={0}
          transform="translate(60 112)" style={{ fill: "var(--ghost-ground)" }} />
        <path ref={ref("line")} d={LINE_PATH} pathLength={1} opacity={0} fill="none"
          strokeWidth={markStroke} strokeLinecap="round" strokeDasharray="0 3"
          style={{ stroke: "color-mix(in oklab, var(--ghost-mark) 55%, transparent)" }} />
        <g ref={ref("ghost")}>
          <g clipPath={`url(#ghost-${clipId})`}>
            <path ref={ref("shade")} d={initial} style={{ fill: "var(--ghost-shade)" }} />
            <path ref={ref("body")} d={initial} transform="translate(-1.8 -3)"
              style={{
                fill: "var(--ghost-body)",
                stroke: tone === "sheet" && !color ? "var(--border-strong)" : "none",
                strokeWidth: 1,
              }} />
          </g>
          <path ref={ref("eyeL")} d={eyePath(50, 50, 7.4, 14.1, 0, 0, -1)} style={{ fill: "var(--ghost-eye)" }} />
          <path ref={ref("eyeR")} d={eyePath(70, 50, 7.4, 14.1, 0, 0, 1)} style={{ fill: "var(--ghost-eye)" }} />
          <path ref={ref("swirl")} d={SWIRL_PATH} pathLength={1} opacity={0} fill="none"
            strokeWidth={markStroke} strokeLinecap="round" strokeDasharray="0 3"
            transform="translate(90 21)" style={{ stroke: "var(--ghost-mark)" }} />
          <path ref={ref("star")} d={STAR_PATH} opacity={0} transform="translate(91 22) scale(0)"
            style={{ fill: "var(--ghost-mark)" }} />
          <path ref={ref("star2")} d={STAR_PATH} opacity={0} transform="translate(100.5 35.5) scale(0)"
            style={{ fill: "var(--ghost-mark)" }} />
        </g>
        <g ref={ref("pen")} opacity={0} transform="translate(77 106.6)"
          strokeLinecap="round" style={{ stroke: "var(--ghost-mark)" }}>
          <line x1={0} y1={0} x2={1.3} y2={-2.4} strokeWidth={1.65} />
          <line x1={2.3} y1={-4.1} x2={6.6} y2={-11.9} strokeWidth={3.3} />
        </g>
      </svg>
      {announce ? <span aria-live="polite" className="sr-only">{ariaLabel}</span> : null}
    </span>
  );
}
