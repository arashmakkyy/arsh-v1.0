import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { REVENUE_MONTHS, rangeLabel } from "./data";
import { areaPath, clamp, smoothPath, type Pt } from "./geometry";
import { PLOT_X } from "./chart";
import { cn } from "./cn";

interface Props {
  width: number;
  range: [number, number];
  onRange: (start: number, end: number, instant: boolean) => void;
}

const LAST = REVENUE_MONTHS.length - 1;
const MIN_SPAN = 2; // at least 3 months

export function RevenueBrush({ width: W, range, onRange }: Props) {
  const [start, end] = range;
  const pitch = (W - PLOT_X) / LAST;
  const x = (i: number) => PLOT_X + i * pitch;
  const y = (v: number) => 2 + ((115 - v) / 165) * 40;
  const total: Pt[] = REVENUE_MONTHS.map((m, i) => ({ x: x(i), y: y(m.newMrr + m.expansion) }));
  const churn: Pt[] = REVENUE_MONTHS.map((m, i) => ({ x: x(i), y: y(-m.churn) }));
  const drag = useRef<{ mode: "window" | "start" | "end"; x0: number; s: number; e: number } | null>(null);

  const begin = (mode: "window" | "start" | "end") => (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { mode, x0: e.clientX, s: start, e: end };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dm = Math.round((e.clientX - d.x0) / pitch);
    if (d.mode === "window") {
      const span = d.e - d.s;
      const s = clamp(d.s + dm, 0, LAST - span);
      onRange(s, s + span, true);
    } else if (d.mode === "start") {
      onRange(clamp(d.s + dm, 0, d.e - MIN_SPAN), d.e, true);
    } else {
      onRange(d.s, clamp(d.e + dm, d.s + MIN_SPAN, LAST), true);
    }
  };
  const endDrag = () => { drag.current = null; };

  const key = (mode: "window" | "start" | "end") => (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 3 : 1;
    const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
    const dir = e.key === "ArrowRight" ? (rtl ? -1 : 1) : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
    if (dir !== 0) {
      if (mode === "window") {
        const span = end - start;
        const s = clamp(start + dir * step, 0, LAST - span);
        onRange(s, s + span, false);
      } else if (mode === "start") onRange(clamp(start + dir * step, 0, end - MIN_SPAN), end, false);
      else onRange(start, clamp(end + dir * step, start + MIN_SPAN, LAST), false);
    } else if (e.key === "Home") {
      if (mode === "end") onRange(start, start + MIN_SPAN, false);
      else if (mode === "window") onRange(0, end - start, false);
      else onRange(0, end, false);
    } else if (e.key === "End") {
      if (mode === "start") onRange(end - MIN_SPAN, end, false);
      else if (mode === "window") onRange(LAST - (end - start), LAST, false);
      else onRange(start, LAST, false);
    } else return;
    e.preventDefault();
  };

  const handle = (mode: "start" | "end", i: number, label: string) => (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={LAST}
      aria-valuenow={i}
      aria-valuetext={REVENUE_MONTHS[i]?.label}
      onPointerDown={begin(mode)}
      onPointerMove={move}
      onPointerUp={endDrag}
      onKeyDown={key(mode)}
      className="absolute top-0 z-10 flex h-11 w-4 cursor-ew-resize touch-none items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-(--rev-accent)"
      style={{ left: x(i) - 8 }}
    >
      <span aria-hidden="true" className="h-5 w-[6px] rounded-[3px] border border-(--rev-accent) bg-surface" />
    </div>
  );

  return (
    <div className="relative w-full" dir="ltr" style={{ height: 62 }}>
      <svg width={W} height={62} aria-hidden="true" className="block">
        {REVENUE_MONTHS.map((m, i) =>
          m.month === 0 ? (
            <g key={i}>
              <line x1={x(i)} x2={x(i)} y1={0} y2={48} strokeWidth={1} className="stroke-(--rev-grid)" />
              <text x={x(i) + 5} y={58} fontSize={12} className="fill-(--rev-muted)">{m.year}</text>
            </g>
          ) : null,
        )}
        <path d={areaPath(total, y(0))} className="fill-foreground" fillOpacity={0.06} />
        <path d={areaPath(churn, y(0))} className="fill-foreground" fillOpacity={0.06} />
        <path d={smoothPath(total)} fill="none" strokeWidth={1} className="stroke-(--rev-muted)" opacity={0.55} />
        <path d={smoothPath(churn)} fill="none" strokeWidth={1} className="stroke-(--rev-muted)" opacity={0.55} />
      </svg>
      <div aria-hidden="true" className="absolute top-0 h-11 bg-(--rev-dim)" style={{ left: PLOT_X, width: Math.max(0, x(start) - PLOT_X) }} />
      <div aria-hidden="true" className="absolute top-0 h-11 bg-(--rev-dim)" style={{ left: x(end), width: Math.max(0, W - x(end)) }} />
      <div
        role="slider"
        tabIndex={0}
        aria-label="Selected range"
        aria-valuemin={0}
        aria-valuemax={LAST}
        aria-valuenow={start}
        aria-valuetext={rangeLabel(start, end)}
        onPointerDown={begin("window")}
        onPointerMove={move}
        onPointerUp={endDrag}
        onKeyDown={key("window")}
        className={cn(
          "absolute top-0 h-11 cursor-grab touch-none rounded-[10px] border border-(--rev-window-edge) bg-(--rev-window)",
          "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--rev-accent) active:cursor-grabbing",
        )}
        style={{ left: x(start), width: x(end) - x(start) }}
      />
      {handle("start", start, "Range start")}
      {handle("end", end, "Range end")}
    </div>
  );
}
