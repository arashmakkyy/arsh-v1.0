import {
  useCallback, useMemo, useState,
  type KeyboardEvent, type PointerEvent,
} from "react";
import { useReducedMotion } from "motion/react";
import { plotBox, xFor, yFor, type View } from "./view";
import { Probes, ProbeTooltip, SrTable, StatusButton, ValueReadout } from "./parts";
import { useStreamEngine } from "./use-stream";
import { DEFAULT_LABELS, type RealtimeStreamProps, type StreamPoint } from "./types";

const pad2 = (n: number) => String(n).padStart(2, "0");
const defaultTime = (t: number) => {
  const d = new Date(t);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
};

export function RealtimeStream(props: RealtimeStreamProps) {
  const {
    points, label, unit = "", windowMs = 30000, interval = 1000,
    height = 200, pauseOnHover = true, emptyLabel = "Waiting for data",
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const formatValue = props.formatValue ?? ((v: number) => String(Math.round(v)));
  const formatTime = props.formatTime ?? defaultTime;
  const reduced = useReducedMotion() ?? false;
  const [innerPaused, setInnerPaused] = useState(props.defaultPaused ?? false);
  const paused = props.paused ?? innerPaused;
  const [held, setHeld] = useState(false);
  const [probe, setProbe] = useState<StreamPoint | null>(null);
  const [announce, setAnnounce] = useState("");
  const last = points[points.length - 1];
  const withUnit = (v: number) =>
    `${formatValue(v)}${unit ? ` ${unit}` : ""}`;

  const engine = useStreamEngine({
    points, paused, held, probe, reduced, windowMs, interval, height,
    min: props.min, max: props.max,
    nowLabel: labels.now, anomalyLabel: labels.anomaly,
    formatTick: formatValue,
    onAnomaly: (p) => {
      const tag = typeof p.anomaly === "string" ? p.anomaly : labels.anomaly;
      setAnnounce(`${tag}: ${label}, ${withUnit(p.value)}`);
    },
  });
  const { size, endRef, domainRef, rtlRef, holdBaseRef } = engine;

  const hold = useCallback(() => {
    if (!held && !paused) {
      holdBaseRef.current = points.length;
      engine.setNewCount(0);
    }
    setHeld(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [held, paused, points.length]);

  const release = useCallback(() => {
    setHeld(false);
    setProbe(null);
    if (!paused) engine.glideFromHeld();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  const togglePaused = useCallback(() => {
    const next = !paused;
    if (next) {
      holdBaseRef.current = points.length;
      engine.setNewCount(0);
    } else {
      engine.glideFromHeld();
    }
    if (props.paused == null) setInnerPaused(next);
    props.onPausedChange?.(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, points.length]);

  const visiblePoints = useMemo(() => {
    const end = endRef.current ?? last?.t ?? 0;
    return points.filter((p) => p.t > end - windowMs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, windowMs]);

  const readPoint = (p: StreamPoint | undefined) => {
    if (!p) return;
    setProbe(p);
    setAnnounce(
      `${formatTime(p.t)}, ${withUnit(p.value)}${
        typeof p.anomaly === "string" ? `, ${p.anomaly}` : ""}`,
    );
  };

  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    if (!pauseOnHover && e.pointerType === "mouse") return;
    hold();
    const rect = engine.plotRef.current!.getBoundingClientRect();
    const box = plotBox(rect.width, height, rtlRef.current);
    const end = endRef.current ?? last?.t ?? 0;
    const frac = rtlRef.current
      ? 1 - (e.clientX - rect.left - box.x) / box.w
      : (e.clientX - rect.left - box.x) / box.w;
    const t = end - windowMs + frac * windowMs;
    let best: StreamPoint | undefined;
    for (const p of points) {
      if (p.t > end) break;
      if (!best || Math.abs(p.t - t) < Math.abs(best.t - t)) best = p;
    }
    if (best) setProbe(best);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = visiblePoints.length ? visiblePoints : points;
    const idx = probe ? list.findIndex((p) => p.t === probe.t) : list.length - 1;
    const step = (d: number) => {
      e.preventDefault();
      hold();
      readPoint(list[Math.min(list.length - 1, Math.max(0, idx + d))]);
    };
    if (e.key === "ArrowRight") step(rtlRef.current ? -1 : 1);
    else if (e.key === "ArrowLeft") step(rtlRef.current ? 1 : -1);
    else if (e.key === "PageDown") step(10);
    else if (e.key === "PageUp") step(-10);
    else if (e.key === "Home") { e.preventDefault(); hold(); readPoint(list[0]); }
    else if (e.key === "End") {
      e.preventDefault(); hold(); readPoint(list[list.length - 1]);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault(); togglePaused();
    } else if (e.key === "Escape") { e.preventDefault(); release(); }
  };

  const view: View = {
    w: size.w, h: size.h, points, end: endRef.current ?? last?.t ?? 0,
    windowMs, domain: domainRef.current, rtl: rtlRef.current,
    probeT: probe?.t ?? null, reduced, nowLabel: labels.now,
    anomalyLabel: labels.anomaly, formatTick: formatValue,
  };
  const probeX = probe ? xFor(view, probe.t) : 0;
  const inlineX = rtlRef.current ? size.w - probeX : probeX;

  return (
    <figure
      ref={props.ref}
      aria-label={label}
      className={`relative flex flex-col gap-3 ${props.className ?? ""}`}
    >
      <div className="flex items-center justify-between gap-4">
        <ValueReadout
          text={last ? formatValue(last.value) : "—"}
          unit={unit}
          ariaLabel={`${label}, ${last ? withUnit(last.value) : emptyLabel}`}
        />
        <StatusButton
          paused={paused} held={held} newCount={engine.newCount}
          labels={labels} onToggle={togglePaused}
        />
      </div>
      <div
        ref={engine.plotRef}
        role="group"
        tabIndex={0}
        aria-roledescription="live chart"
        aria-label={`${label}, last ${Math.round(windowMs / 1000)} seconds. Focus holds the view. Use left and right arrows to read points, Space to pause or resume.`}
        className="relative touch-none rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        style={{ height }}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={() => { if (pauseOnHover) release(); }}
        onFocus={() => { hold(); readPoint(visiblePoints[visiblePoints.length - 1]); }}
        onBlur={release}
        onKeyDown={onKey}
      >
        <canvas
          ref={engine.canvasRef}
          aria-hidden="true"
          className="block h-full w-full font-sans"
          style={{ height }}
        />
        {!points.length ? (
          <p className="absolute inset-0 grid place-items-center text-sm text-muted">
            {emptyLabel}
          </p>
        ) : null}
        {probe ? (
          <ProbeTooltip
            x={inlineX}
            y={yFor(view, probe.value)}
            width={size.w}
            valueText={withUnit(probe.value)}
            timeText={formatTime(probe.t)}
            note={typeof probe.anomaly === "string" ? probe.anomaly : undefined}
          />
        ) : null}
        <Probes
          refs={Object.fromEntries(
            ["accent", "anomaly", "border", "muted", "foreground", "surface"].map(
              (k) => [k, (el: HTMLSpanElement | null) => {
                engine.probeEls.current[k] = el;
              }],
            ),
          )}
        />
      </div>
      <p aria-live="polite" aria-atomic="true" className="sr-only">{announce}</p>
      <SrTable
        label={label} points={points} labels={labels}
        formatValue={formatValue} formatTime={formatTime} unit={unit}
      />
    </figure>
  );
}

export default RealtimeStream;
