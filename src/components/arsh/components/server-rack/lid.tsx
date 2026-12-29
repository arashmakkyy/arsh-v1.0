import { Check, RotateCw, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { formatNetwork, sparkPath, type UnitTelemetry } from "./telemetry";
import type { RackGeom, RequiredLabels, ServerRackLiveStatus, ServerRackUnit } from "./types";

export interface LidProps {
  unit: ServerRackUnit;
  status: ServerRackLiveStatus;
  telemetry: UnitTelemetry;
  geom: RackGeom;
  labels: RequiredLabels;
  accent?: string;
  open: boolean;
  noteText: string;
  cycleText: string;
  onPower: () => void;
}

function Metric({ name, value, series, max, color, compact, last }: {
  name: string;
  value: string;
  series: number[];
  max: number;
  color: string;
  compact: boolean;
  last?: boolean;
}) {
  const spark = sparkPath(series, max);
  return (
    <li
      className="min-w-0 px-2.5 first:ps-0 last:pe-0"
      style={last ? undefined : { borderInlineEnd: "1px solid oklch(1 0 0 / 0.09)" }}
    >
      <span className={`flex ${compact ? "flex-col items-start gap-0.5" : "items-baseline justify-between gap-2"}`}>
        <span className="text-xs" style={{ color: "oklch(0.72 0 0)" }}>
          {name}
        </span>
        <span className="text-sm font-medium tabular-nums" style={{ color: "oklch(0.96 0 0)" }}>
          <bdi dir="ltr">{value}</bdi>
        </span>
      </span>
      <span aria-hidden className="relative mt-1.5 block" style={{ height: compact ? 52 : 64 }}>
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-full w-full rtl:-scale-x-100">
          <path d={spark.area} fill={color} opacity={0.16} />
          <path d={spark.line} fill="none" stroke={color} strokeWidth={1.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        <span
          className="absolute end-0 size-[7px] translate-x-1/2 rounded-full rtl:-translate-x-1/2"
          style={{ top: `calc(${(spark.headY / 40) * 100}% - 3.5px)`, background: color, boxShadow: `0 0 6px ${color}` }}
        />
      </span>
    </li>
  );
}

export function Lid(p: LidProps) {
  const { unit, status, telemetry, geom, labels } = p;
  const [mounted, setMounted] = useState(p.open);
  useEffect(() => {
    if (p.open) {
      setMounted(true);
      return;
    }
    const t = window.setTimeout(() => setMounted(false), 500);
    return () => window.clearTimeout(t);
  }, [p.open]);
  if (!mounted) return null;
  const inset = Math.max(14, 26 * geom.k);
  const panelH = geom.compact ? 180 : 150;
  const color =
    status === "error"
      ? "oklch(from var(--tone-amber) 0.74 0.15 h)"
      : (p.accent ?? "light-dark(var(--accent), oklch(from var(--accent) 0.68 c h))");
  const buttonBg = p.accent ?? "light-dark(var(--accent), oklch(from var(--accent) 0.63 c h))";
  const netMax = Math.max(2, (unit.network ?? 1) * 1.5, ...telemetry.networkSeries);
  return (
    <div
      id={`server-rack-lid-${unit.id}`}
      role="region"
      aria-label={labels.liveMetrics(unit.name)}
      aria-hidden={!p.open || undefined}
      inert={!p.open ? true : undefined}
      className="absolute bottom-full"
      style={{
        insetInline: inset,
        height: geom.travel,
        opacity: p.open ? 1 : 0,
        visibility: p.open ? "visible" : "hidden",
        pointerEvents: p.open ? "auto" : "none",
        transition: p.open ? "opacity 180ms ease" : "opacity 180ms ease, visibility 0s linear 180ms",
      }}
    >
      {/* Telescopic rails */}
      {([0, 1] as const).map((side) => (
        <span
          key={side}
          aria-hidden
          className="absolute bottom-0 top-10 w-[11px] opacity-80"
          style={{
            insetInlineStart: side === 0 ? -inset + 2 : undefined,
            insetInlineEnd: side === 1 ? -inset + 2 : undefined,
            background:
              "linear-gradient(90deg, oklch(0.42 0 0), oklch(0.88 0 0) 38%, oklch(0.62 0 0) 62%, oklch(0.3 0 0))",
            boxShadow: "inset 0 0 0 1px oklch(0 0 0 / 0.35)",
          }}
        >
          <span
            className="absolute inset-y-0 start-1/2 w-[5px] -translate-x-1/2 rtl:translate-x-1/2"
            style={{
              backgroundImage: "radial-gradient(circle, oklch(0.85 0 0) 1.1px, oklch(0.35 0 0) 1.6px, transparent 2.1px)",
              backgroundSize: "5px 14px",
            }}
          />
        </span>
      ))}
      {/* Lid top strip with vent dots */}
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 rounded-t-[3px]"
        style={{
          height: geom.travel,
          background:
            "linear-gradient(180deg, light-dark(oklch(0.83 0 0), oklch(0.27 0 0)), light-dark(oklch(0.75 0 0), oklch(0.2 0 0)))",
          boxShadow: "inset 0 1px 0 oklch(1 0 0 / 0.45), inset 1px 0 0 oklch(0 0 0 / 0.18), inset -1px 0 0 oklch(0 0 0 / 0.18)",
        }}
      >
        <span
          className="absolute inset-x-[18%] top-[7px] h-[5px]"
          style={{
            backgroundImage: "radial-gradient(circle, oklch(0 0 0 / 0.5) 1.2px, transparent 1.7px)",
            backgroundSize: "9px 5px",
          }}
        />
      </span>
      <div
        className="absolute inset-x-1.5 bottom-1.5 rounded-[10px] px-3 py-2.5"
        style={{
          height: panelH,
          background: "linear-gradient(180deg, oklch(0.225 0 0), oklch(0.16 0 0))",
          boxShadow: "inset 0 1px 0 oklch(1 0 0 / 0.1), inset 0 0 0 1px oklch(0 0 0 / 0.55)",
          color: "oklch(0.96 0 0)",
        }}
      >
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[10px]" style={{ background: "linear-gradient(165deg, oklch(1 0 0 / 0.09), oklch(1 0 0 / 0.03) 38%, transparent 42%)" }} />
        <div className={`relative flex ${geom.compact ? "flex-col items-start gap-2" : "items-center justify-between gap-3"}`}>
          <span className="flex min-w-0 items-center gap-1.5">
            {status === "error" ? (
              <TriangleAlert size={14} aria-hidden style={{ color: "oklch(from var(--tone-amber) 0.74 0.15 h)" }} />
            ) : (
              <Check size={14} aria-hidden style={{ color: "oklch(from var(--tone-green) 0.76 0.15 h)" }} />
            )}
            <span
              className={status === "error" ? "truncate text-[13px]" : "truncate text-xs"}
              style={{ color: status === "error" ? "oklch(0.96 0 0)" : "oklch(0.72 0 0)" }}
            >
              <bdi dir="ltr">{p.noteText}</bdi>
            </span>
          </span>
          <button
            type="button"
            aria-label={labels.powerCycleUnit(unit.name)}
            aria-disabled={status === "restarting" || undefined}
            onClick={() => status !== "restarting" && p.onPower()}
            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[13px] px-3 text-[13px] font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]"
            style={{ background: buttonBg, opacity: status === "restarting" ? 0.75 : 1 }}
          >
            <RotateCw size={14} aria-hidden className={status === "restarting" ? "animate-spin" : undefined} />
            {p.cycleText}
          </button>
        </div>
        <ul className={`relative grid grid-cols-3 ${geom.compact ? "mt-2.5" : "mt-2"}`}>
          <Metric name={labels.cpu} value={`${Math.round(telemetry.cpu * 100)}%`} series={telemetry.cpuSeries} max={1} color={color} compact={geom.compact} />
          <Metric name={labels.memory} value={`${Math.round(telemetry.memory * 100)}%`} series={telemetry.memorySeries} max={1} color={color} compact={geom.compact} />
          <Metric name={labels.network} value={formatNetwork(telemetry.network)} series={telemetry.networkSeries} max={netMax} color={color} compact={geom.compact} last />
        </ul>
      </div>
    </div>
  );
}
