import { useEffect, useState, type RefObject } from "react";
import { BatteryFull, Square, Zap } from "lucide-react";
import type { TextRefs } from "./use-charge-session";
import type { ChargeSessionLabels, ChargeState } from "./types";

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function StatusPill({ mode, labels }: { mode: ChargeState; labels: ChargeSessionLabels }) {
  const status = {
    charging: { text: labels.charging, color: "var(--charge-energy, var(--charge-accent, var(--accent)))", Icon: Zap },
    stopped: { text: labels.stopped, color: "var(--tone-amber)", Icon: Square },
    complete: { text: labels.chargedToLimit, color: "var(--tone-green)", Icon: BatteryFull },
  }[mode];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium leading-4"
      style={{
        color: status.color,
        background: `color-mix(in oklab, ${status.color} 9%, transparent)`,
        borderColor: `color-mix(in oklab, ${status.color} 22%, transparent)`,
      }}
    >
      <status.Icon size={14} strokeWidth={1.5} aria-hidden="true" />
      {status.text}
    </span>
  );
}

export function StatsGrid({
  labels,
  limit,
  text,
}: {
  labels: ChargeSessionLabels;
  limit: number;
  text: TextRefs;
}) {
  const stats: Array<[string, RefObject<HTMLElement | null>]> = [
    [labels.power, text.power],
    [labels.energyAdded, text.energy],
    [labels.timeTo(Math.round(limit)), text.time],
    [labels.cost, text.cost],
  ];
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-xl border border-border">
      {stats.map(([name, ref], i) => (
        <div
          key={name}
          className={`grid content-center gap-0.5 p-4 ${i % 2 === 0 ? "border-e border-[var(--border-subtle)]" : ""} ${i < 2 ? "border-b border-[var(--border-subtle)]" : ""}`}
        >
          <dt className="text-xs font-medium leading-[1.45] text-[var(--text-muted)]">{name}</dt>
          <dd ref={ref} dir="ltr" className="[unicode-bidi:isolate] text-sm font-medium leading-[1.45] tabular-nums" />
        </div>
      ))}
    </dl>
  );
}
