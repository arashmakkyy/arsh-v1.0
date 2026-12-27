"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { DEFAULT_LABELS, type AiMascotLabels } from "./labels";
import { blendPose, easeInOut, poseFor, type MascotStatus, type Pose } from "./pose";

export type { MascotStatus };

export interface AiMascotProps {
  status?: MascotStatus;
  size?: number;
  tone?: "accent" | "ink" | "soft";
  color?: string;
  eyeColor?: string;
  followPointer?: boolean | "page";
  companion?: boolean;
  ground?: boolean;
  paused?: boolean;
  name?: string;
  label?: string;
  labels?: Partial<AiMascotLabels>;
  announce?: boolean;
  onStatusChange?: (status: MascotStatus) => void;
  className?: string;
  style?: CSSProperties;
}

const BODY_PATH = "M60 28C84 28 96 44 96 64C96 84 82 96 60 96C38 96 24 84 24 64C24 44 36 28 60 28Z";
const SPARKLE_PATH = "M0 -7C.9 -1.6 1.6 -.9 7 0C1.6 .9 .9 1.6 0 7C-.9 1.6 -1.6 .9 -7 0C-1.6 -.9 -.9 -1.6 0 -7Z";
const LOOP: MascotStatus[] = ["idle", "listening", "thinking", "writing", "done", "error"];
const BLEND_MS = 420;
const LOOP_MS = 2600;

type Refs = Record<string, SVGElement | null>;

export function AiMascot({
  status, size = 96, tone = "accent", color, eyeColor,
  followPointer = true, companion = true, ground = true, paused = false,
  name = "Assistant", label, labels, announce = false,
  onStatusChange, className, style,
}: AiMascotProps) {
  const reduced = useReducedMotion() ?? false;
  const clipId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [loopStatus, setLoopStatus] = useState<MascotStatus>("idle");
  const current = status ?? loopStatus;
  const words = { ...DEFAULT_LABELS.status, ...labels?.status };
  const ariaLabel = label ?? `${name}, ${words[current]}`;
  const compact = size < 56;

  const rootRef = useRef<HTMLSpanElement>(null);
  const refs = useRef<Refs>({});
  const state = useRef({
    status: current, since: 0, clock: 0, last: 0,
    from: poseFor(current, 0, 0, true) as Pose, blendStart: -1,
    gazeX: 0, gazeY: 0, targetX: 0, targetY: 0, visible: true,
  });
  const opts = useRef({ paused, reduced, followPointer, companion, ground: ground && !compact, compact });
  opts.current = { paused, reduced, followPointer, companion, ground: ground && !compact, compact };
  const statusCb = useRef(onStatusChange);
  statusCb.current = onStatusChange;

  // Self-playing loop when status is unset.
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

  // Pointer gaze.
  useEffect(() => {
    if (!followPointer || reduced) return;
    const el = rootRef.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / Math.max(1, r.width);
      const dy = (e.clientY - (r.top + r.height / 2)) / Math.max(1, r.height);
      state.current.targetX = Math.max(-4, Math.min(4, dx * 5));
      state.current.targetY = Math.max(-3, Math.min(3, dy * 4));
    };
    const onLeave = () => { state.current.targetX = 0; state.current.targetY = 0; };
    const target: HTMLElement | Window = followPointer === "page" ? window : el;
    target.addEventListener("pointermove", onMove as EventListener);
    if (followPointer !== "page") el.addEventListener("pointerleave", onLeave);
    return () => {
      target.removeEventListener("pointermove", onMove as EventListener);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [followPointer, reduced]);

  // Animation loop: writes SVG attributes directly, no per-frame React renders.
  useEffect(() => {
    const s = state.current;
    const el = rootRef.current;
    const io = el ? new IntersectionObserver(([entry]) => { s.visible = entry?.isIntersecting ?? true; }) : null;
    if (el && io) io.observe(el);
    let raf = 0;
    const set = (key: string, attr: string, value: string | number) => refs.current[key]?.setAttribute(attr, String(value));
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const o = opts.current;
      const dt = s.last ? Math.min(0.1, (now - s.last) / 1000) : 0;
      s.last = now;
      if (o.paused || !s.visible || document.hidden) return;
      if (!o.reduced) s.clock += dt;
      const t = s.clock;
      if (s.status !== current) {
        s.from = blendPose(s.from, poseFor(s.status, t, t - s.since, o.reduced), 1);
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
      // Critically damped gaze spring.
      const stiff = current === "writing" ? 18 : current === "thinking" ? 6 : 12;
      s.gazeX += (s.targetX - s.gazeX) * Math.min(1, stiff * dt);
      s.gazeY += (s.targetY - s.gazeY) * Math.min(1, stiff * dt);
      const gazeScale = current === "thinking" || current === "writing" || o.reduced ? 0 : 1;
      const ex = pose.eyeX + s.gazeX * gazeScale;
      const ey = pose.eyeY + s.gazeY * gazeScale;
      const eyeW = o.compact ? 10 : 8;
      set("ground", "transform", `translate(60 104) scale(${pose.ground} 1)`);
      set("ground", "opacity", o.ground ? 1 : 0);
      set("line", "x2", 36 + pose.line);
      set("line", "opacity", o.ground ? pose.lineOpacity * 0.2 : 0);
      set("body", "transform", `translate(0 ${pose.bodyY}) translate(60 96) rotate(${pose.rot}) scale(${pose.sx} ${pose.sy}) translate(-60 -96)`);
      set("eyeL", "transform", `translate(${47 + ex - (pose.eyeScale - 1) * 3} ${ey}) scale(${pose.eyeScale} ${pose.eyeScale * pose.eyeSquash})`);
      set("eyeR", "transform", `translate(${73 + ex + (pose.eyeScale - 1) * 3} ${ey}) scale(${pose.eyeScale} ${pose.eyeScale * pose.eyeSquash})`);
      set("eyeLLine", "stroke-width", eyeW);
      set("eyeRLine", "stroke-width", eyeW);
      set("squintL", "transform", `translate(${47 + ex} ${ey - 0.1}) scale(${pose.eyeScale} ${Math.max(0.06, pose.squint)})`);
      set("squintR", "transform", `translate(${73 + ex} ${ey - 0.1}) scale(${pose.eyeScale} ${Math.max(0.06, pose.squint)})`);
      set("squintL", "opacity", pose.squint);
      set("squintR", "opacity", pose.squint);
      set("brows", "transform", `translate(${ex * 0.4} ${pose.browY})`);
      set("brows", "opacity", pose.brow);
      const dotR = pose.dotR * (o.compact ? 1.3 : 1);
      for (const key of ["dotBack", "dotFront", "glint"]) {
        set(key, "cx", pose.dotX); set(key, "cy", pose.dotY); set(key, "r", dotR);
      }
      set("dotBack", "opacity", o.companion ? pose.dotBack : 0);
      set("dotFront", "opacity", o.companion ? pose.dotFront : 0);
      set("glint", "opacity", o.companion ? pose.glint : 0);
      set("sparkle", "transform", `translate(95 23) rotate(${pose.sparkleRot}) scale(${pose.sparkle})`);
      set("sparkle", "opacity", o.companion ? Math.min(1, pose.sparkle) : 0);
      set("sparkle2", "transform", `translate(106 38) rotate(${pose.sparkle2Rot}) scale(${pose.sparkle2})`);
      set("sparkle2", "opacity", o.companion ? Math.min(1, pose.sparkle2 * 2) : 0);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io?.disconnect(); };
  }, [current]);

  const toneVars: CSSProperties = color
    ? ({ "--mascot-body": color, "--mascot-eye": eyeColor ?? `color-mix(in oklab, ${color} 22%, black)`, "--mascot-dot": color } as CSSProperties)
    : tone === "ink"
      ? ({ "--mascot-body": "var(--foreground)", "--mascot-eye": eyeColor ?? "var(--background)", "--mascot-dot": "var(--foreground)" } as CSSProperties)
      : tone === "soft"
        ? ({ "--mascot-body": "var(--surface)", "--mascot-eye": eyeColor ?? "var(--foreground)", "--mascot-dot": "var(--foreground)" } as CSSProperties)
        : ({ "--mascot-body": "var(--accent)", "--mascot-eye": eyeColor ?? "color-mix(in oklab, var(--accent) 8%, white)", "--mascot-dot": "var(--accent)" } as CSSProperties);
  const ref = (key: string) => (node: SVGElement | null) => { refs.current[key] = node; };

  return (
    <span
      ref={rootRef}
      data-status={current}
      className={className}
      style={{
        ...toneVars,
        "--mascot-shade": "color-mix(in oklab, var(--mascot-body) 80%, black)",
        "--mascot-ground": "color-mix(in oklab, var(--foreground) 9%, transparent)",
        display: "inline-block", width: size, height: size, flexShrink: 0, lineHeight: 0,
        ...style,
      } as CSSProperties}
    >
      <svg
        role="img" aria-label={ariaLabel} width={size} height={size}
        viewBox={compact ? "12 12 96 96" : "4 8 112 112"} style={{ display: "block", overflow: "visible" }}
      >
        <defs>
          <clipPath id={`mascot-${clipId}`}><path d={BODY_PATH} /></clipPath>
        </defs>
        <ellipse ref={ref("ground")} cx={0} cy={0} rx={29} ry={3.2} transform="translate(60 104)" style={{ fill: "var(--mascot-ground)" }} />
        <line ref={ref("line")} x1={36} y1={115} x2={36} y2={115} strokeWidth={2.6} strokeLinecap="round"
          strokeDasharray="9 5.5 4.5 5.5 12 5.5 6 5.5 10 5.5" opacity={0} style={{ stroke: "var(--mascot-dot)" }} />
        <circle ref={ref("dotBack")} cx={94} cy={24} r={4.5} opacity={0} style={{ fill: "var(--mascot-dot)" }} />
        <g ref={ref("body")}>
          <g clipPath={`url(#mascot-${clipId})`}>
            <path d={BODY_PATH} style={{ fill: "var(--mascot-shade)" }} />
            <path d={BODY_PATH} transform="translate(-2.5 -4)"
              style={{ fill: "var(--mascot-body)", stroke: tone === "soft" && !color ? "var(--border)" : "none", strokeWidth: 1 }} />
          </g>
          <g style={{ stroke: "var(--mascot-eye)" }} strokeLinecap="round" fill="none">
            <g ref={ref("eyeL")} transform="translate(47 60)"><line ref={ref("eyeLLine")} x1={0} y1={-4} x2={0} y2={4} strokeWidth={8} /></g>
            <g ref={ref("eyeR")} transform="translate(73 60)"><line ref={ref("eyeRLine")} x1={0} y1={-4} x2={0} y2={4} strokeWidth={8} /></g>
            <g ref={ref("squintL")} opacity={0} transform="translate(47 59.9) scale(1 0.06)"><path d="M-6.5 2.5Q0 -5.5 6.5 2.5" strokeWidth={4} /></g>
            <g ref={ref("squintR")} opacity={0} transform="translate(73 59.9) scale(1 0.06)"><path d="M-6.5 2.5Q0 -5.5 6.5 2.5" strokeWidth={4} /></g>
            <g ref={ref("brows")} opacity={0} transform="translate(0 3)" strokeWidth={3.2}>
              <line x1={40.5} y1={46.5} x2={52} y2={43} />
              <line x1={68} y1={43} x2={79.5} y2={46.5} />
            </g>
          </g>
        </g>
        <circle ref={ref("dotFront")} cx={94} cy={24} r={4.5} style={{ fill: "var(--mascot-dot)" }} />
        <circle ref={ref("glint")} cx={94} cy={24} r={4.5} opacity={0} style={{ fill: "var(--mascot-eye)" }} />
        <path ref={ref("sparkle")} d={SPARKLE_PATH} opacity={0} transform="translate(95 23) scale(0)" style={{ fill: "var(--mascot-dot)" }} />
        <path ref={ref("sparkle2")} d={SPARKLE_PATH} opacity={0} transform="translate(106 38) scale(0)" style={{ fill: "var(--mascot-dot)" }} />
      </svg>
      {announce ? (
        <span aria-live="polite" className="sr-only">{ariaLabel}</span>
      ) : null}
    </span>
  );
}
