import { motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { formatAxis, interpolate, linePath, makePlot, niceCeil } from "./geometry";
import { motionTokens, pickTransition } from "./motion";
import type { ReplayMoment, ReplayPoint } from "./types";

interface ChartProps {
  data: ReplayPoint[];
  moments: ReplayMoment[];
  position: number;
  compact: boolean;
  hasBaseline: boolean;
  formatTime: (minutes: number) => string;
  formatTick: (minutes: number) => string;
  formatValue: (value: number) => string;
  onScrub: (time: number) => void;
}

export function Chart({
  data,
  moments,
  position,
  compact,
  hasBaseline,
  formatTime,
  formatTick,
  formatValue,
  onScrub,
}: ChartProps) {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const dragging = useRef(false);
  const [stageW, setStageW] = useState(compact ? 294 : 608);
  const [calloutW, setCalloutW] = useState(0);
  const [tipW, setTipW] = useState(0);
  const [clockW, setClockW] = useState(0);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setStageW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const t0 = data[0]?.time ?? 0;
  const t1 = data[data.length - 1]?.time ?? 1;
  const height = compact ? 300 : 380;
  const yMax = niceCeil(Math.max(...data.map((p) => Math.max(p.value, p.baseline ?? 0))) * 1.02);
  const plot = makePlot(stageW, height, compact, t0, t1, yMax);
  const value = interpolate(data, position, "value");
  const headX = plot.x(position);
  const headY = plot.y(value);
  const reached = moments.filter((m) => m.time <= position);
  const latest = reached[reached.length - 1];

  useLayoutEffect(() => {
    const measure = () => {
      if (calloutRef.current) setCalloutW(calloutRef.current.offsetWidth);
      if (tipRef.current) setTipW(tipRef.current.offsetWidth);
      if (clockRef.current) setClockW(clockRef.current.offsetWidth);
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => undefined);
  });

  const drawn = data
    .filter((p) => p.time < position)
    .map((p) => ({ x: plot.x(p.time), y: plot.y(p.value) }));
  drawn.push({ x: headX, y: headY });
  const line = linePath(drawn);
  const area = `${line}L${headX.toFixed(1)} ${plot.bottom}L${plot.left} ${plot.bottom}Z`;
  const baseline = hasBaseline
    ? linePath(data.map((p) => ({ x: plot.x(p.time), y: plot.y(p.baseline ?? 0) })))
    : "";
  const yTicks = [0, 1, 2, 3, 4].map((i) => (yMax / 4) * i);
  const tickStep = compact ? 360 : 180;
  const xTicks: number[] = [];
  for (let t = Math.ceil(t0 / tickStep) * tickStep; t < t1; t += tickStep) {
    if (t > t0) xTicks.push(t);
  }
  const clockCenter = Math.min(
    Math.max(headX, plot.left + 20),
    Math.max(plot.left + 20, stageW - clockW / 2 + 1),
  );
  const tipFlipped = headX + 12 + tipW > stageW - 4;
  const tipLeft = tipFlipped ? headX - 12 - tipW : headX + 12;
  const latestX = latest ? plot.x(latest.time) : 0;
  const latestY = latest ? plot.y(interpolate(data, latest.time, "value")) : 0;
  const calloutLeft = latest
    ? (latest.time - t0) / (t1 - t0 || 1) > 0.8
      ? latestX + 16 - calloutW
      : Math.min(Math.max(latestX - calloutW / 2, 0), Math.max(0, stageW - calloutW))
    : 0;

  const scrubTo = (clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    onScrub(Math.min(t1, Math.max(t0, plot.timeAt(clientX - rect.left))));
  };

  return (
    <div ref={stageRef} dir="ltr" className="relative min-w-0 touch-pan-y select-none" style={{ height, marginInline: compact ? "-8px 0" : "-4px" }} onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); scrubTo(e.clientX); }} onPointerMove={(e) => dragging.current && scrubTo(e.clientX)} onPointerUp={() => (dragging.current = false)} onPointerCancel={() => (dragging.current = false)} >
      <svg width={stageW} height={height} className="block" aria-hidden="true" focusable="false" >
        {yTicks.map((tick) => (
          <g key={tick}>
            <line x1={plot.left} x2={plot.right} y1={plot.y(tick) + 0.5} y2={plot.y(tick) + 0.5} className={tick === 0 ? "stroke-border" : "stroke-border-subtle"} strokeWidth={1} />
            <text x={plot.left - 8} y={plot.y(tick)} textAnchor="end" dominantBaseline="central" className="fill-muted text-[12px]" >
              {formatAxis(tick)}
            </text>
          </g>
        ))}
        {xTicks.map((tick) => (
          <text key={tick} x={plot.x(tick)} y={plot.bottom + 16} textAnchor="middle" className="fill-muted text-[12px] transition-opacity duration-200" opacity={Math.abs(plot.x(tick) - clockCenter) < clockW / 2 + 28 ? 0 : 1} >
            {formatTick(tick)}
          </text>
        ))}
        {hasBaseline && (
          <path d={baseline} fill="none" className="stroke-muted" strokeWidth={1.25} strokeDasharray="3 3" opacity={0.8} />
        )}
        <path d={area} style={{ fill: "color-mix(in oklab, var(--lr-accent) 9%, transparent)" }} />
        {reached.map((m) => {
          const mx = plot.x(m.time);
          const my = plot.y(interpolate(data, m.time, "value"));
          return (
            <line key={`stem-${m.id}`} x1={mx} x2={mx} y1={my} y2={plot.bottom} style={{ stroke: "color-mix(in oklab, var(--foreground) 16%, var(--surface))" }} strokeWidth={1} opacity={0.8} />
          );
        })}
        {latest && (
          <line x1={latestX} x2={latestX} y1={52} y2={Math.max(52, latestY - 13)} style={{ stroke: "color-mix(in oklab, var(--foreground) 16%, var(--surface))" }} strokeWidth={1} />
        )}
        <line x1={headX} x2={headX} y1={plot.top} y2={plot.bottom} style={{ stroke: "color-mix(in oklab, var(--foreground) 16%, var(--surface))" }} strokeWidth={1} />
        <path d={line} fill="none" style={{ stroke: "var(--lr-accent)" }} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {reached.map((m) => {
          const isLatest = m.id === latest?.id;
          const incident = m.kind === "incident";
          return (
            <circle key={m.id} cx={plot.x(m.time)} cy={plot.y(interpolate(data, m.time, "value"))} r={4} className={ isLatest ? "fill-foreground stroke-foreground" : incident ? "fill-surface stroke-warning" : "fill-surface stroke-foreground" } strokeWidth={1.5} />
          );
        })}
        <circle cx={headX} cy={headY} r={4.5} style={{ fill: "var(--lr-accent)" }} className="stroke-surface" strokeWidth={2} />
      </svg>
      {latest && (
        <motion.div key={latest.id} ref={calloutRef} initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={pickTransition(reduced, motionTokens.spring.smooth)} className="absolute top-[3px] grid rounded-[12px] border border-border bg-surface px-[10px] py-[6px] shadow-[0_1px_2px_rgb(0_0_0/0.04)]" style={{ left: calloutLeft }} >
          <span className="text-[12px] leading-[17.4px] font-medium whitespace-nowrap">
            {latest.title}
          </span>
          <span className="text-[12px] leading-[17.4px] whitespace-nowrap text-secondary">
            {formatTime(latest.time)}
          </span>
        </motion.div>
      )}
      <span ref={tipRef} className="absolute flex rounded-full border border-border bg-surface px-2 py-[2px] text-[12px] leading-[16.8px] font-medium tabular-nums" style={{ left: tipLeft, top: headY - 11.4 }} >
        {formatValue(value)}
      </span>
      <span ref={clockRef} className="absolute flex rounded-full border border-border-strong bg-surface px-2 py-px text-[12px] leading-[16.8px] font-medium whitespace-nowrap tabular-nums" style={{ left: clockCenter - clockW / 2, top: plot.bottom + 5.6 }} >
        {formatTime(position)}
      </span>
    </div>
  );
}
