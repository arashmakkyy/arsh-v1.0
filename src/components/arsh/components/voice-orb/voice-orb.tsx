import { useEffect, useRef } from "react";
import { useReducedMotion, type MotionValue } from "motion/react";
import { drawOrb, ORB_TARGETS, type OrbParams, type VoiceOrbState } from "./draw-orb";

export type { VoiceOrbState };
export interface VoiceOrbProps {
  state: VoiceOrbState;
  inputLevel?: MotionValue<number>;
  outputLevel?: MotionValue<number>;
  muted?: boolean;
  size?: number;
  label?: string;
  className?: string;
}
const LABELS: Record<VoiceOrbState, string> = {
  idle: "Voice assistant is idle", listening: "Listening", thinking: "Thinking", speaking: "Speaking",
};

export function VoiceOrb({ state, inputLevel, outputLevel, muted = false, size = 208, label, className }: VoiceOrbProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const stateRef = useRef(state); stateRef.current = state;
  const mutedRef = useRef(muted); mutedRef.current = muted;

  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = size * dpr; canvas.height = size * dpr;
    const readTint = () => {
      const cs = getComputedStyle(canvas);
      const tint = cs.getPropertyValue("--voice-orb-tint").trim() || cs.getPropertyValue("--accent").trim() || "oklch(55% 0.18 255)";
      const tint2 = cs.getPropertyValue("--voice-orb-tint-2").trim() || tint;
      return { tint, tint2 };
    };
    let { tint, tint2 } = readTint();
    const mo = new MutationObserver(() => { ({ tint, tint2 } = readTint()); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "data-accent", "style"] });
    const params: OrbParams = { ...ORB_TARGETS[stateRef.current] };
    const vel = Object.fromEntries(Object.keys(params).map((k) => [k, 0])) as unknown as OrbParams;
    let raf = 0, visible = true, last = performance.now(), clock = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const target = { ...ORB_TARGETS[stateRef.current] };
      if (mutedRef.current && stateRef.current === "listening") { target.sat = 0.25; target.ripple = 0; target.wobble = 0.3; target.glow = 0.3; }
      (Object.keys(params) as Array<keyof OrbParams>).forEach((k) => {
        const accel = (target[k] - params[k]) * 42 - vel[k] * 11;
        vel[k] += accel * dt; params[k] += vel[k] * dt;
      });
      clock += dt * params.speed;
      let level = 0;
      if (stateRef.current === "listening" && !mutedRef.current)
        level = inputLevel ? inputLevel.get() : Math.max(0, Math.sin(clock * 3.1) * 0.5 + Math.sin(clock * 7.3) * 0.3);
      if (stateRef.current === "speaking")
        level = outputLevel ? outputLevel.get() : Math.max(0, Math.sin(clock * 4.2) * 0.45 + Math.sin(clock * 9.1 + 1) * 0.3);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawOrb(ctx, size, clock, params, Math.min(1, level), tint, tint2);
      if (!reduced && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      if (visible && !reduced) { last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
    });
    io.observe(canvas);
    const onVis = () => { if (!document.hidden && visible && !reduced) { last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } };
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); mo.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, [size, reduced, inputLevel, outputLevel, state]);

  return (
    <canvas ref={ref} role="img" width={size} height={size}
      aria-label={label ?? (muted && state === "listening" ? "Muted" : LABELS[state])}
      className={className} style={{ width: size, height: size }} />
  );
}
