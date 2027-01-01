import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AlertGlyph, ServiceGlyph } from "./glyphs";
import { RollingValue } from "./rolling";
import { dayLabel, dayPercent, type DayStatus, type Service } from "./uptime-data";
import { cn } from "./cn";

const BAR_HEIGHT: Record<DayStatus, number> = { operational: 34, degraded: 22, major: 12 };
const STATUS_LABEL: Record<DayStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  major: "Major outage",
};
const BAR_FILL: Record<DayStatus, string> = {
  operational: "fill-[color:color-mix(in_oklab,var(--success)_62%,var(--surface))]",
  degraded: "fill-warning",
  major: "fill-danger",
};
const BAR_FILL_ACTIVE: Record<DayStatus, string> = {
  operational: "fill-success",
  degraded: "fill-warning",
  major: "fill-danger",
};

export function ServiceRow({
  service,
  selected,
  simulated,
  onSelect,
}: {
  service: Service;
  selected: boolean;
  simulated: boolean;
  onSelect: () => void;
}) {
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1040);
  const [inspect, setInspect] = useState<number | null>(null);
  const degraded = simulated && service.id === "webhooks";
  const days = degraded
    ? service.days.map((day, index) =>
        index === 89
          ? { status: "degraded" as DayStatus, incident: "Delayed webhook deliveries", minutes: 34 }
          : day,
      )
    : service.days;
  const uptime = degraded && service.incidentUptime ? service.incidentUptime : service.uptime;
  const summaryId = `uptime-summary-${service.id}`;
  const incidentSummary = days
    .map((day, index) => ({ day, index }))
    .filter(({ day }) => day.status !== "operational")
    .map(({ day, index }) => {
      const date = dayLabel(index).split(", ").slice(1).join(" ");
      return `${date} ${day.status === "major" ? "major outage" : "degraded"}, ${day.minutes} minutes`;
    })
    .join("; ");

  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => entry && setWidth(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const gap = Math.min(1.6, Math.max(0.9, width * 0.0015));
  const barWidth = (width - gap * 89) / 90;
  const pitch = barWidth + gap;
  const inspected = inspect === null ? null : days[inspect];
  const tooltipLeft =
    inspect === null
      ? 0
      : Math.min(Math.max((inspect + 0.5) * pitch - 128, -12), width - 244);

  const indexFromPointer = (event: React.PointerEvent) => {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const offset = rtl ? rect.right - event.clientX : event.clientX - rect.left;
    return Math.min(89, Math.max(0, Math.floor(offset / pitch)));
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const current = inspect ?? 89;
    const moves: Record<string, number> = {
      ArrowRight: current + 1,
      ArrowLeft: current - 1,
      ArrowDown: current + 1,
      ArrowUp: current - 1,
      PageDown: current + 7,
      PageUp: current - 7,
      Home: 0,
      End: 89,
    };
    if (event.key === "Escape") {
      setInspect(null);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect();
    } else if (event.key in moves) {
      event.preventDefault();
      setInspect(Math.min(89, Math.max(0, moves[event.key] ?? current)));
    }
  };

  return (
    <div className="relative grid gap-1.5 rounded-[10px] px-2.5 pt-2 pb-2.5">
      {selected ? (
        <motion.span
          layoutId="uptime-selected-row"
          aria-hidden="true"
          className="absolute inset-0 rounded-[10px] border border-border-subtle bg-surface-muted"
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 38 }}
        />
      ) : null}
      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className="relative grid grid-cols-[1fr_auto_auto] items-center gap-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-accent/50 rounded-md"
      >
        <span className="flex min-w-0 items-baseline gap-2 font-medium">
          <ServiceGlyph id={service.id} className="size-4 shrink-0" />
          <bdi className="truncate">{service.name}</bdi>
        </span>
        {degraded ? (
          <span className="block">
            <AlertGlyph className="size-3.5" />
            <span className="block leading-[18.2px]">Degraded</span>
          </span>
        ) : (
          <span className="sr-only">Operational</span>
        )}
        <span className="flex w-[88px] justify-end font-medium">
          <RollingValue value={uptime} lineHeight={18.2} />
        </span>
      </button>
      <div ref={wrapRef} className="relative">
        <div
          tabIndex={0}
          role="group"
          aria-label={`${service.name} uptime, last 90 days`}
          aria-describedby={summaryId}
          onKeyDown={onKeyDown}
          onPointerMove={(event) => setInspect(indexFromPointer(event))}
          onPointerLeave={() => setInspect(null)}
          onBlur={() => setInspect(null)}
          className="touch-pan-y rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${width} 34`}
            className="block h-[34px] w-full rtl:-scale-x-100"
          >
            {days.map((day, index) => (
              <motion.rect
                key={index}
                x={index * pitch}
                width={barWidth}
                rx={Math.min(1.5, barWidth / 2)}
                initial={false}
                animate={{
                  y: 34 - BAR_HEIGHT[day.status],
                  height: BAR_HEIGHT[day.status],
                  opacity: inspect === null || inspect === index ? 1 : 0.35,
                }}
                transition={reduced ? { duration: 0 } : { duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className={inspect === index ? BAR_FILL_ACTIVE[day.status] : BAR_FILL[day.status]}
              />
            ))}
          </svg>
        </div>
        <p id={summaryId} className="sr-only">
          {uptime} uptime.
          {incidentSummary ? ` Incidents: ${incidentSummary}.` : ""} Use the arrow keys to
          inspect each day.
        </p>
        {inspected && inspect !== null ? (
          <div
            role="tooltip"
            dir="auto"
            style={{ insetInlineStart: tooltipLeft }}
            className="pointer-events-none absolute bottom-[calc(100%+8px)] z-10 w-64 rounded-xl border border-border bg-surface px-3 py-2.5 shadow-[var(--shadow-floating)]"
          >
            <div className="flex items-center justify-between gap-3 text-xs leading-[16.8px] text-secondary">
              <bdi>
                {service.name} · {dayLabel(inspect)}
              </bdi>
              <bdi>{dayPercent(inspected)}</bdi>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 font-medium">
              <span
                aria-hidden="true"
                className={cn(
                  "h-3 w-1.5 shrink-0 rounded-[2px]",
                  inspected.status === "operational" && "bg-success",
                  inspected.status === "degraded" && "bg-warning",
                  inspected.status === "major" && "bg-danger",
                )}
              />
              {STATUS_LABEL[inspected.status]}
            </div>
            <div className="mt-1 flex items-center justify-between gap-3 text-xs leading-[16.8px] text-muted">
              <bdi className="truncate">{inspected.incident ?? "No incidents recorded"}</bdi>
              {inspected.minutes ? <bdi className="shrink-0">{inspected.minutes} min</bdi> : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
