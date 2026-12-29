import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { useReducedMotion } from "motion/react";
import { Panel } from "./panel";
import { useWheel } from "./use-wheel";
import { WheelFace } from "./wheel-face";
import {
  buildArcs,
  DEFAULT_LABELS,
  DEFAULT_SEGMENTS,
  formatChance,
  type PrizeWheelProps,
} from "./types";

export function PrizeWheel({
  segments = DEFAULT_SEGMENTS,
  title = "Spin for a reward",
  description = "Every spin wins something. Your code works at checkout.",
  labels: labelOverrides,
  pickWinner,
  onResult,
  once = false,
  sizing = "equal",
  showOdds = true,
  speed = 1,
  paused = false,
  accent,
  label = "Prize wheel",
  className,
  style,
}: PrizeWheelProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduced = useReducedMotion() ?? false;
  const arcs = useMemo(() => buildArcs(segments, sizing), [segments, sizing]);
  const [announcement, setAnnouncement] = useState("");
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: number; lastAngle: number; samples: { t: number; angle: number }[] } | null>(null);
  const hubPointerRef = useRef(false);

  const wheel = useWheel({
    segments,
    arcs,
    pickWinner,
    onResult,
    once,
    speed,
    paused,
    reduced,
    announce: setAnnouncement,
    spinningText: "Spinning",
    wonText: (segment) =>
      `You won ${segment.label}.${segment.code ? ` Your code is ${segment.code.split("").join(" ")}.` : ""}`,
  });
  const { phase, winner } = wheel;
  const locked = once && winner !== null;
  const hubLabel = locked ? labels.done : labels.spin;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        wheel.state.current.visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const angleAt = (event: ReactPointerEvent) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    return (Math.atan2(dx, -dy) * 180) / Math.PI;
  };

  const onGripDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (phase === "spin" || locked) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { id: event.pointerId, lastAngle: angleAt(event), samples: [{ t: performance.now(), angle: wheel.state.current.rotation }] };
    wheel.setPhase("drag");
  };
  const onGripMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    const angle = angleAt(event);
    let delta = angle - drag.lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    drag.lastAngle = angle;
    wheel.state.current.rotation += delta;
    drag.samples.push({ t: performance.now(), angle: wheel.state.current.rotation });
    drag.samples = drag.samples.filter((s) => performance.now() - s.t < 140);
    wheel.paint();
  };
  const onGripUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    dragRef.current = null;
    const samples = drag.samples;
    const first = samples[0];
    const last = samples[samples.length - 1];
    const omega =
      first && last && last.t > first.t ? ((last.angle - first.angle) / (last.t - first.t)) * 1000 : 0;
    if (Math.abs(omega) < 150) {
      wheel.setWeak(true);
      wheel.setPhase(winner !== null ? "done" : "idle");
      return;
    }
    wheel.startSpin(omega);
  };

  const ariaLabel = `${label}. ${segments.length} prizes: ${segments
    .map((segment, i) => `${segment.label}, ${formatChance(arcs[i]?.chance ?? 0)} chance`)
    .join("; ")}.`;

  const accentVars = {
    "--pw-accent": accent ?? "var(--accent)",
    "--pw-accent-strong": accent ?? "var(--accent-strong)",
  } as CSSProperties;

  return (
    <div className={`@container ${className ?? ""}`} style={{ ...accentVars, ...style }}>
      <div className="grid items-center justify-items-center gap-x-10 gap-y-6 [@container(min-width:736px)]:grid-cols-[minmax(0,1fr)_320px]">
        <div ref={stageRef} className="relative aspect-square w-[min(480px,100%)]">
          <div
            role="img"
            aria-label={ariaLabel}
            onPointerDown={onGripDown}
            onPointerMove={onGripMove}
            onPointerUp={onGripUp}
            onPointerCancel={onGripUp}
            className="absolute inset-0 cursor-grab touch-none rounded-full select-none active:cursor-grabbing"
          >
            <WheelFace
              segments={segments}
              arcs={arcs}
              winner={winner}
              rotorRef={wheel.rotorRef}
              flapRef={wheel.flapRef}
            />
          </div>
          <button
            type="button"
            aria-label={locked ? hubLabel : "Spin the wheel"}
            aria-disabled={phase === "spin" || locked || undefined}
            onPointerDown={(event) => {
              hubPointerRef.current = true;
              event.currentTarget.setPointerCapture(event.pointerId);
              wheel.beginWind();
            }}
            onPointerUp={() => {
              if (hubPointerRef.current) wheel.endWind();
              hubPointerRef.current = false;
            }}
            onPointerCancel={() => {
              hubPointerRef.current = false;
              wheel.cancelWind();
            }}
            onKeyDown={(event) => {
              if ((event.key === " " || event.key === "Enter") && !event.repeat) {
                event.preventDefault();
                wheel.beginWind();
              }
            }}
            onKeyUp={(event) => {
              if (event.key === " " || event.key === "Enter") {
                event.preventDefault();
                wheel.endWind();
              }
            }}
            onClick={(event) => {
              if (event.detail === 0 && phase !== "wind") wheel.startSpin(1250);
            }}
            className="absolute top-1/2 start-1/2 flex size-[24%] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--pw-accent)] bg-[var(--pw-accent)] text-[14px] font-medium text-control-thumb transition-[background-color] duration-150 select-none hover:bg-[var(--pw-accent-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rtl:translate-x-1/2 dark:border-[oklch(from_var(--pw-accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:bg-[oklch(from_var(--pw-accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
          >
            <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
              <circle
                ref={wheel.ringRef}
                cx="50"
                cy="50"
                r="46"
                fill="none"
                strokeWidth="3"
                strokeLinecap="round"
                style={{ stroke: "var(--control-thumb)", opacity: 0 }}
              />
            </svg>
            <span className="relative">
              <bdi dir="ltr">{hubLabel}</bdi>
            </span>
          </button>
        </div>
        <Panel
          segments={segments}
          arcs={arcs}
          winner={winner}
          spinCount={wheel.spinCount}
          title={title}
          description={description}
          hint={wheel.weak ? labels.weak : labels.hint}
          labels={labels}
          showOdds={showOdds}
          showAgain={!once}
          reduced={reduced}
          onAgain={() => wheel.startSpin(1400)}
          onCopyResult={(ok) => setAnnouncement(ok ? labels.copied : labels.copyFailed)}
        />
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
