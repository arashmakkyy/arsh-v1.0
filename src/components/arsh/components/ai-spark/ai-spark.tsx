import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { DEFAULT_LABELS, type AiSparkLabels, type AiSparkStatus } from "./labels";
import { blendPose, poseFor, rayPath, restPose, type Pose } from "./pose";

export type { AiSparkLabels, AiSparkStatus };

export interface AiSparkProps {
  status?: AiSparkStatus;
  size?: number | string;
  tone?: "accent" | "foreground" | "muted" | "inherit";
  color?: string;
  variant?: "mark" | "pill" | "avatar";
  label?: string;
  labels?: Partial<AiSparkLabels>;
  speed?: number;
  twinkle?: boolean;
  paused?: boolean;
  announce?: boolean;
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

const TONE_COLOR: Record<NonNullable<AiSparkProps["tone"]>, string> = {
  accent: "var(--accent)",
  foreground: "var(--foreground)",
  muted: "var(--text-muted)",
  inherit: "currentColor",
};
const ERROR_COLOR = "color-mix(in oklab, var(--danger) 62%, var(--text-muted))";
const SELF_PLAY: Array<[AiSparkStatus, number]> = [
  ["idle", 2400], ["thinking", 2800], ["generating", 3200], ["done", 1600],
];
const smooth = (k: number) => k * k * (3 - 2 * k);

export function AiSpark(props: AiSparkProps) {
  const {
    size, tone = "accent", color, variant = "mark", label, speed = 1,
    twinkle = true, paused = false, announce = true, className, style,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion() ?? false;
  const [selfStatus, setSelfStatus] = useState<AiSparkStatus>("idle");
  const status = props.status ?? selfStatus;
  const [measured, setMeasured] = useState(
    typeof size === "number" ? size : variant === "pill" ? 16 : variant === "avatar" ? 18 : 24,
  );
  const rootRef = useRef<HTMLSpanElement>(null);
  const spinRef = useRef<SVGGElement>(null);
  const rayRefs = useRef<Array<SVGPathElement | null>>([]);
  const dotRefs = useRef<Array<SVGCircleElement | null>>([]);
  const coreRef = useRef<SVGCircleElement>(null);
  const particleRefs = useRef<Array<SVGCircleElement | null>>([]);
  const stateRef = useRef({ status, paused, speed, twinkle, reduced, measured });
  stateRef.current = { status, paused, speed, twinkle, reduced, measured };

  useEffect(() => {
    if (props.status !== undefined) return;
    let i = 0; let timer = 0;
    const next = () => {
      const [s, ms] = SELF_PLAY[i % SELF_PLAY.length]!;
      setSelfStatus(s); i += 1;
      timer = window.setTimeout(next, ms);
    };
    next();
    return () => window.clearTimeout(timer);
  }, [props.status]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      const svg = el.querySelector("svg");
      if (svg) setMeasured(svg.getBoundingClientRect().width || 24);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let raf = 0; let last = performance.now();
    let clock = 0; let angle = 0; let gestureStart = -Infinity;
    let prevStatus = stateRef.current.status;
    let blendFrom: Pose = restPose(); let blendStart = -Infinity; let current: Pose = restPose();
    let visible = true;
    const io = typeof IntersectionObserver !== "undefined" && rootRef.current
      ? new IntersectionObserver(([e]) => { visible = e?.isIntersecting ?? true; }) : null;
    if (io && rootRef.current) io.observe(rootRef.current);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const s = stateRef.current;
      if (s.status !== prevStatus) {
        blendFrom = current; blendStart = clock;
        if (s.status === "done" || s.status === "error") gestureStart = clock;
        prevStatus = s.status;
      }
      const settled = (s.status === "done" || s.status === "error" || (s.status === "idle" && !s.twinkle))
        && clock - blendStart > 0.7 && clock - gestureStart > 0.75;
      if (s.paused || !visible || document.hidden || settled) return;
      clock += dt * Math.max(0.05, s.speed);
      const gestureT = clock - gestureStart;
      let pose = s.reduced
        ? poseFor(s.status, 0, false, Infinity)
        : poseFor(s.status, clock, s.twinkle, gestureT);
      const blendK = Math.min(1, (clock - blendStart) / (s.reduced ? 0.2 : 0.5));
      if (blendK < 1) pose = blendPose(blendFrom, pose, smooth(blendK));
      current = pose;
      if (!s.reduced) {
        if (s.status === "thinking") angle += 26 * dt * s.speed;
        else if (s.status === "generating") angle += 46 * dt * s.speed;
        else {
          const home = Math.round(angle / 45) * 45;
          angle += (home - angle) * Math.min(1, dt * 3.2);
        }
      }
      const dots = s.measured < 18;
      // Small marks (pill 16px, inline 1em): keep primaries slim enough and
      // diagonal dots strong enough that the 8-point spark still reads as a
      // spark at any spin angle instead of collapsing into an X.
      const hint = Math.min(dots ? 1.18 : 1.65,
        Math.max(0.92, 1.55 - 0.28 * Math.log2(Math.max(10, s.measured) / 12)));
      for (let i = 0; i < 8; i++) {
        const primary = i % 2 === 0;
        const path = rayRefs.current[i];
        if (path) {
          path.setAttribute("d", rayPath(primary, pose.len[i] ?? 1, (pose.wid[i] ?? 1) * hint));
          path.setAttribute("opacity", String(dots && !primary ? 0 : pose.opa[i] ?? 1));
        }
        const dot = dotRefs.current[i];
        if (dot) {
          const a = (i * Math.PI) / 4;
          const r = 31 * (pose.len[i] ?? 1);
          dot.setAttribute("cx", String(Math.sin(a) * r));
          dot.setAttribute("cy", String(-Math.cos(a) * r));
          dot.setAttribute("opacity",
            String(dots && !primary ? Math.max(0.62, pose.opa[i] ?? 0) : 0));
        }
      }
      coreRef.current?.setAttribute("r", String(3.72 * hint * pose.core));
      coreRef.current?.setAttribute("opacity", dots ? "0.85" : "0.55");
      particleRefs.current.forEach((c, j) => {
        if (!c) return;
        const show = pose.particles > 0.02 && s.measured >= 40 && !s.reduced;
        const a = clock * (j === 0 ? 2.4 : -1.7) + j * 2.6;
        c.setAttribute("cx", String(Math.cos(a) * 47));
        c.setAttribute("cy", String(Math.sin(a) * 47));
        c.setAttribute("opacity", String(show ? 0.65 * pose.particles : 0));
      });
      spinRef.current?.setAttribute("transform",
        `translate(${pose.shakeX.toFixed(2)} 0) rotate(${angle.toFixed(2)}) scale(${pose.scale.toFixed(4)})`);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io?.disconnect(); };
  }, []);

  const markSize = size ?? (variant === "avatar" ? 32 : variant === "pill" ? 16 : 24);
  const tileSize = variant === "avatar" ? markSize : undefined;
  const innerSize = variant === "avatar"
    ? (typeof markSize === "number" ? markSize * 0.56 : `calc(${markSize} * 0.56)`) : markSize;
  const pillText = label ?? labels[status];
  const announceText = props["aria-label"]
    ?? (variant === "pill" ? pillText : labels[`announce${status[0]!.toUpperCase()}${status.slice(1)}` as keyof AiSparkLabels]);
  const markColor = status === "error" ? ERROR_COLOR : (color ?? TONE_COLOR[tone]);

  const small = measured < 18;
  const mark = (
    <svg viewBox="-50 -50 100 100" aria-hidden="true" focusable="false"
      style={{ width: innerSize, height: innerSize, display: "block", flexShrink: 0 }}>
      <g ref={spinRef} fill="currentColor">
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 45})`}>
            <path ref={(el) => { rayRefs.current[i] = el; }}
              d={rayPath(i % 2 === 0, 1, small ? 1.18 : 1)}
              opacity={i % 2 === 0 ? 1 : small ? 0 : 0.38} />
          </g>
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <circle key={`d${i}`} ref={(el) => { dotRefs.current[i] = el; }} r={6.2}
            cx={Math.sin((i * Math.PI) / 4) * 31} cy={-Math.cos((i * Math.PI) / 4) * 31}
            opacity={small && i % 2 === 1 ? 0.62 : 0} />
        ))}
        <circle ref={coreRef} r={3.72} opacity={small ? 0.85 : 0.55} />
        <circle ref={(el) => { particleRefs.current[0] = el; }} r={1.9} opacity={0} />
        <circle ref={(el) => { particleRefs.current[1] = el; }} r={1.3} opacity={0} />
      </g>
    </svg>
  );

  const busy = status === "thinking" || status === "generating";
  const rootProps = {
    ref: rootRef,
    role: announce ? "status" as const : "img" as const,
    "aria-label": announceText,
    "aria-busy": busy || undefined,
    "data-status": status,
  };

  if (variant === "pill") {
    return (
      <span {...rootProps} className={className}
        style={{ color: markColor, transition: "color 320ms ease", ...style }}
        >
        <motion.span layout transition={pickTransition(reduced, motionTokens.spring.smooth)}
          className="inline-flex h-7 items-center gap-1.5 overflow-hidden rounded-full border border-border bg-surface ps-2 pe-2.5 text-[13px] font-medium leading-none">
          {mark}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={pillText}
              initial={{ opacity: 0, y: 2 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -2 }}
              transition={pickTransition(reduced, { duration: 0.16, ease: motionTokens.ease.enter })}
              className={busy && !reduced ? "arsh-spark-shimmer whitespace-nowrap" : "whitespace-nowrap text-secondary"}>
              {pillText}
            </motion.span>
          </AnimatePresence>
        </motion.span>
        <style>{`@keyframes arsh-spark-shimmer{from{background-position:120% 0}to{background-position:-120% 0}}.arsh-spark-shimmer{background:linear-gradient(100deg,var(--text-secondary) 40%,var(--foreground) 50%,var(--text-secondary) 60%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:arsh-spark-shimmer 1.9s linear infinite}`}</style>
      </span>
    );
  }

  if (variant === "avatar") {
    return (
      <span {...rootProps} className={className}
        style={{ color: markColor, transition: "color 320ms ease", width: tileSize, height: tileSize, ...style }}>
        <span className="flex h-full w-full items-center justify-center rounded-full"
          style={{ background: "color-mix(in oklab, currentColor 10%, transparent)" }}>
          {mark}
        </span>
      </span>
    );
  }

  return (
    <span {...rootProps} className={className}
      style={{ color: markColor, transition: "color 320ms ease", display: "inline-flex", verticalAlign: "-0.125em", ...style }}>
      {mark}
    </span>
  );
}
