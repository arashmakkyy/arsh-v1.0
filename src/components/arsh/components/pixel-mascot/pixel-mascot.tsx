import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { DEFAULT_LABELS, type PixelMascotLabels, type PixelMascotStatus } from "./labels";
import { REST, advance, samePose, type Pose } from "./pose";
import { Sprite, paint } from "./sprite";

export type { PixelMascotStatus, PixelMascotLabels };

const LOOP: [PixelMascotStatus, number][] = [
  ["idle", 2400], ["thinking", 3200], ["writing", 3200], ["done", 2400],
  ["idle", 1600], ["thinking", 2400], ["error", 2800],
];

/** Built-in status loop; pass false to hold the current status. */
export function usePixelMascotLoop(enabled = true): PixelMascotStatus {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const id = setTimeout(
      () => setIndex((i) => (i + 1) % LOOP.length),
      LOOP[index]?.[1] ?? 2400,
    );
    return () => clearTimeout(id);
  }, [enabled, index]);
  return LOOP[index]?.[0] ?? "idle";
}

export interface PixelMascotProps {
  status?: PixelMascotStatus;
  /** Integer pixel scale 1..8 (24px..192px); other values round and clamp. */
  size?: number;
  name?: string;
  label?: string;
  announce?: boolean;
  paused?: boolean;
  labels?: PixelMascotLabels;
  className?: string;
  style?: CSSProperties;
}

export function PixelMascot({
  status,
  size = 4,
  name = "Assistant",
  label,
  announce,
  paused = false,
  labels = DEFAULT_LABELS,
  className,
  style,
}: PixelMascotProps) {
  const loopStatus = usePixelMascotLoop(status === undefined && !paused);
  const current = status ?? loopStatus;
  const reduced = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const stateRef = useRef<{ pose: Pose; status: PixelMascotStatus; since: number }>({
    pose: { ...REST[current] },
    status: current,
    since: 0,
  });
  const scale = Math.min(8, Math.max(1, Math.round(size)));
  const ariaLabel = label ?? `${name} ${labels.status[current]}`;
  const shouldAnnounce = announce ?? status !== undefined;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const st = stateRef.current;
    if (st.status !== current) {
      st.status = current;
      st.since = performance.now();
    }
    if (reduced) {
      st.pose = { ...REST[current], dot: current === "thinking" ? 2 : -1 };
      paint(svg, st.pose, current === "error");
      return;
    }
    if (paused) return;
    let raf = 0;
    let last = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e?.isIntersecting ?? true; });
    if (wrapRef.current) io.observe(wrapRef.current);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden || now - last < 40) return;
      last = now;
      const next = advance(st.pose, current, now, now - st.since);
      if (!samePose(next, st.pose)) {
        st.pose = next;
        paint(svg, next, current === "error");
      }
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [current, paused, reduced]);

  return (
    <span
      ref={wrapRef}
      className={`inline-flex align-middle ${className ?? ""}`}
      style={style}
    >
      <Sprite ref={svgRef} px={24 * scale} label={ariaLabel} />
      {shouldAnnounce && (
        <span aria-live="polite" className="sr-only">{ariaLabel}</span>
      )}
    </span>
  );
}
