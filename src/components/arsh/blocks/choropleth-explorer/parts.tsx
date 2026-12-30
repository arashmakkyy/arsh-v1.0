import { ArrowLeft } from "lucide-react";
import { fillTemplate, formatValue } from "./math";
import type { ChoroplethLabels, ChoroplethMetric, ChoroplethRegion } from "./types";

export function Summary({
  placeName,
  total,
  metric,
  noAccounts,
  openRegion,
  noun,
  labels,
  onClose,
}: {
  placeName: string;
  total: number | null;
  metric: ChoroplethMetric;
  noAccounts: string;
  openRegion: ChoroplethRegion | null;
  noun: string;
  labels: ChoroplethLabels;
  onClose: () => void;
}) {
  return (
    <div className="flex min-h-16 items-start justify-between gap-4">
      <div>
        <p className="leading-[19px] text-secondary" dir="auto">
          {placeName}
        </p>
        <p className="mt-[2px] flex flex-wrap items-baseline gap-x-2.5">
          <span
            className="text-xl font-medium leading-6 tracking-[-0.1px] tabular-nums"
            dir="ltr"
          >
            {formatValue(total, metric, noAccounts)}
          </span>
          <span className="text-xs text-muted" dir="auto">
            {metric.headlineLabel}
          </span>
        </p>
      </div>
      {openRegion && (
        <button
          type="button"
          onClick={onClose}
          aria-label={fillTemplate(labels.backToAll, { noun })}
          className="flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-[13px] font-medium outline-none transition-colors hover:border-border-strong focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ArrowLeft size={14} strokeWidth={1.5} aria-hidden className="rtl:-scale-x-100" />
          <span dir="auto">{fillTemplate(labels.allRegions, { noun })}</span>
        </button>
      )}
    </div>
  );
}

export function NoDetail({
  region,
  metric,
  noun,
  subNoun,
  detailCount,
  rank,
  totalRegions,
  labels,
}: {
  region: ChoroplethRegion;
  metric: ChoroplethMetric;
  noun: string;
  subNoun: string;
  detailCount: number;
  rank: number;
  totalRegions: number;
  labels: ChoroplethLabels;
}) {
  const singular = subNoun.replace(/s$/, "");
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center gap-2 text-center">
      <p className="text-[15px] font-medium" dir="auto">
        {fillTemplate(labels.noDetailTitle, { singular, name: region.name })}
      </p>
      <p className="max-w-[420px] text-[13px] leading-[19px] text-muted" dir="auto">
        {fillTemplate(labels.noDetailBody, {
          Singular: singular.replace(/^./, (c) => c.toUpperCase()),
          count: detailCount,
          noun,
          name: region.name,
          value: formatValue(region.values[metric.id] ?? null, metric, labels.noAccounts),
          rank,
          total: totalRegions,
          metric: metric.label.toLowerCase(),
        })}
      </p>
    </div>
  );
}
