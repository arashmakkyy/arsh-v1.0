import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { RollingValue, SwapText } from "./rolling";
import { SIMULATED_WEBHOOKS, type Service } from "./uptime-data";
const HEIGHT = 216;
const TOP = 12.5;
const BOTTOM = 186.5;
const LEFT = 44;
function smoothPath(points: Array<[number, number]>): string {
  if (points.length < 2) return "";
  let d = `M${points[0]![0].toFixed(2)} ${points[0]![1].toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[Math.min(points.length - 1, i + 2)]!;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d;
}
function pointTime(index: number): string {
  const date = new Date(Date.UTC(2026, 8, 21, 15, 0) + index * 1_800_000);
  const month = date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  return `${month} ${date.getUTCDate()}, ${hh}:${mm} UTC`;
}
export function ResponsePanel({
  service,
  simulated,
}: {
  service: Service;
  simulated: boolean;
}) {
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(549);
  const [inspect, setInspect] = useState<number | null>(null);
  const sim = simulated && service.id === "webhooks";
  const p50 = sim ? SIMULATED_WEBHOOKS.p50 : service.p50;
  const p95 = sim ? SIMULATED_WEBHOOKS.p95 : service.p95;
  const axisMax = sim ? SIMULATED_WEBHOOKS.axisMax : service.axisMax;
  const axisStep = sim ? SIMULATED_WEBHOOKS.axisStep : service.axisStep;
  const shown = inspect ?? 47;
  const right = width - 36;
  const x = (index: number) => LEFT + (index / 47) * (right - LEFT);
  const y = (value: number) => BOTTOM - (value / axisMax) * (BOTTOM - TOP);
  const p95Points = p95.map((value, index): [number, number] => [x(index), y(value)]);
  const p50Points = p50.map((value, index): [number, number] => [x(index), y(value)]);
  const areaPath = `${smoothPath(p95Points)}L${right.toFixed(2)} ${y(p50[47] ?? 0).toFixed(2)}${smoothPath(
    [...p50Points].reverse(),
  ).replace(/^M[\d.]+ [\d.]+/, "")}Z`;
  const ticks = Array.from({ length: axisMax / axisStep + 1 }, (_, i) => i * axisStep);
  const morphKey = `${service.id}-${sim}`;
  const prevKeyRef = useRef(morphKey);
  const morph =
    reduced || prevKeyRef.current === morphKey
      ? { duration: 0 }
      : { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const };
  useEffect(() => {
    prevKeyRef.current = morphKey;
  }, [morphKey]);
  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => entry && setWidth(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => setInspect(null), [service.id, simulated]);

  const indexFromPointer = (event: React.PointerEvent) => {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const ratio = (event.clientX - rect.left - LEFT) / (right - LEFT);
    return Math.min(47, Math.max(0, Math.round(ratio * 47)));
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const current = inspect ?? 47;
    const moves: Record<string, number> = {
      ArrowRight: current + 1,
      ArrowLeft: current - 1,
      PageDown: current + 12,
      PageUp: current - 12,
      Home: 0,
      End: 47,
    };
    if (event.key === "Escape") setInspect(null);
    else if (event.key in moves) {
      event.preventDefault();
      setInspect(Math.min(47, Math.max(0, moves[event.key] ?? current)));
    }
  };

  const stats = [
    { label: "p95", value: p95[shown], swatch: "h-[2px] bg-[color:color-mix(in_oklab,var(--foreground)_78%,var(--background))]" },
    { label: "p50", value: p50[shown], swatch: "h-[1.5px] bg-muted" },
    { label: "Target", value: service.target, swatch: "border-t border-dashed border-muted" },
  ];

  return (
    <section
      aria-label="Response time"
      className="border-t border-border px-5 pt-4 pb-5 @max-[560px]:px-4 @max-[560px]:pt-3.5 @max-[560px]:pb-4"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] font-medium tracking-[-0.03em]">
            Response time
          </h3>
          <p className="mt-0.5 text-muted">
            <bdi>{service.name} · last 24 hours</bdi>
          </p>
        </div>
        <SwapText
          text={inspect === null ? "14:30 UTC" : pointTime(inspect)}
          className="pt-[3px] text-xs leading-[16.8px] text-muted"
        />
      </div>
      <dl className="mt-3 flex gap-5 @max-[560px]:gap-[18px]">
        {stats.map((stat) => (
          <div key={stat.label} className="grid gap-0.5">
            <dt className="flex items-center gap-1.5 text-xs leading-[16.8px] text-secondary">
              <span aria-hidden="true" className={`w-3.5 shrink-0 ${stat.swatch}`} />
              {stat.label}
            </dt>
            <dd dir="ltr" className="flex items-end gap-[3px] text-[17px] leading-[22.1px] font-medium @max-[560px]:text-[15px] @max-[560px]:leading-[19.5px]">
              <RollingValue
                value={(stat.value ?? 0).toLocaleString("en-US")}
                lineHeight={22.1}
                className="@max-[560px]:hidden"
              />
              <RollingValue
                value={(stat.value ?? 0).toLocaleString("en-US")}
                lineHeight={19.5}
                className="hidden @max-[560px]:inline-flex"
              />
              <span className="text-xs leading-[16.8px] font-normal text-muted">ms</span>
            </dd>
          </div>
        ))}
      </dl>
      <div ref={wrapRef} className="mt-2">
        <div
          dir="ltr"
          tabIndex={0}
          role="group"
          aria-label={`${service.name} response time, last 24 hours. p95 ${p95[47]} milliseconds, p50 ${p50[47]} milliseconds, target ${service.target} milliseconds. Use the arrow keys to inspect each half hour.`}
          onKeyDown={onKeyDown}
          onPointerMove={(event) => setInspect(indexFromPointer(event))}
          onPointerLeave={() => setInspect(null)}
          onBlur={() => setInspect(null)}
          className="touch-pan-y rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <svg aria-hidden="true" viewBox={`0 0 ${width} ${HEIGHT}`} className="block h-[216px] w-full">
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={LEFT}
                  x2={right}
                  y1={y(tick)}
                  y2={y(tick)}
                  className={tick === 0 ? "stroke-border-strong" : "stroke-border"}
                  strokeWidth={1}
                />
                <text
                  x={34}
                  y={y(tick) + 4}
                  textAnchor="end"
                  className="fill-muted text-xs"
                >
                  {tick.toLocaleString("en-US")}
                </text>
              </g>
            ))}
            <line
              x1={LEFT}
              x2={right}
              y1={y(service.target)}
              y2={y(service.target)}
              className="stroke-muted"
              strokeWidth={1}
              strokeDasharray="4 4"
            />
            <motion.path
              initial={false}
              animate={{ d: areaPath }}
              transition={morph}
              className="fill-[color:color-mix(in_oklab,var(--foreground)_7%,transparent)]"
            />
            <motion.path
              initial={false}
              animate={{ d: smoothPath(p50Points) }}
              transition={morph}
              fill="none"
              strokeWidth={1.5}
              className="stroke-muted"
            />
            <motion.path
              initial={false}
              animate={{ d: smoothPath(p95Points) }}
              transition={morph}
              fill="none"
              strokeWidth={2}
              strokeLinecap="round"
              className="stroke-[color:color-mix(in_oklab,var(--foreground)_78%,var(--background))]"
            />
            {inspect !== null ? (
              <g>
                <line x1={x(inspect)} x2={x(inspect)} y1={TOP} y2={BOTTOM} className="stroke-border-strong" strokeWidth={1} />
                <circle cx={x(inspect)} cy={y(p95[inspect] ?? 0)} r={3.5} className="fill-[color:color-mix(in_oklab,var(--foreground)_78%,var(--background))] stroke-surface" strokeWidth={2} />
                <circle cx={x(inspect)} cy={y(p50[inspect] ?? 0)} r={3.5} className="fill-muted stroke-surface" strokeWidth={2} />
              </g>
            ) : null}
            <text x={right + 8} y={y(p95[47] ?? 0) + 4} className="fill-secondary text-xs">p95</text>
            <text x={right + 8} y={y(p50[47] ?? 0) + 4} className="fill-secondary text-xs">p50</text>
            {[
              [6, "18:00"],
              [18, "00:00"],
              [30, "06:00"],
              [42, "12:00"],
            ].map(([index, label]) => (
              <text
                key={label}
                x={x(index as number)}
                y={206}
                textAnchor="middle"
                className="fill-muted text-xs"
              >
                {label}
              </text>
            ))}
          </svg>
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {inspect === null
          ? ""
          : `${pointTime(inspect)}: p95 ${p95[inspect]} milliseconds, p50 ${p50[inspect]} milliseconds.`}
      </p>
    </section>
  );
}
