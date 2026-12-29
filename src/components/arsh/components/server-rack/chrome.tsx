import { Check, TriangleAlert } from "lucide-react";
import type { RequiredLabels } from "./types";

export function RackHeader({ title, location, totalU, faults, healthy, total, powerKw, labels }: {
  title: string;
  location: string;
  totalU: number;
  faults: number;
  healthy: number;
  total: number;
  powerKw: number;
  labels: RequiredLabels;
}) {
  return (
<header className="flex items-start justify-between gap-3">
  <div className="min-w-0">
    <h3 className="truncate text-sm font-medium leading-[1.1]"><bdi dir="ltr">{title}</bdi></h3>
    {location && (
      <p className="mt-[3px] truncate text-[13px] leading-[1.45]" style={{ color: "light-dark(oklch(0.44 0 0), oklch(0.68 0 0))" }}>
        <bdi dir="ltr">{`${location}, ${totalU}U`}</bdi>
      </p>
    )}
  </div>
  <div className="flex shrink-0 flex-col items-end gap-[5px]">
    <span
      className="inline-flex h-7 items-center gap-1.5 rounded-full ps-2 pe-3 text-[13px] font-medium"
      style={
        faults > 0
          ? { background: "color-mix(in oklab, var(--tone-amber) 13%, var(--surface))", color: "light-dark(oklch(from var(--tone-amber) 0.52 0.14 h), oklch(from var(--tone-amber) 0.82 0.13 h))" }
          : { background: "color-mix(in oklab, var(--tone-green) 13%, var(--surface))", color: "light-dark(oklch(from var(--tone-green) 0.46 0.13 h), oklch(from var(--tone-green) 0.8 0.14 h))" }
      }
    >
      {faults > 0 ? <TriangleAlert size={14} aria-hidden /> : <Check size={14} aria-hidden />}
      <bdi dir="ltr">{faults > 0 ? labels.healthy(healthy, total) : labels.allHealthy(total)}</bdi>
    </span>
    <span className="text-xs tabular-nums text-muted">
      <span className="sr-only">{labels.powerDraw} </span>
      <bdi dir="ltr">{powerKw.toFixed(2)} kW</bdi>
    </span>
  </div>
</header>
  );
}
