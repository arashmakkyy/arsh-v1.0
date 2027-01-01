import type { Kpi } from "./chart";
import { DIMS, DOCS_PAGES } from "./data";
import { aggregate, dailySeries } from "./series";
import type { DimId, Filter, MetricId, RangeId, SiteId, ViewId } from "./types";
import type { ScaledRow } from "./views";

export const CARD_GROUPS: { title: string; options: { id: DimId; label: string }[]; view: ViewId }[] = [
  { title: "Pages", view: "pages", options: [{ id: "pages", label: "Top pages" }, { id: "entry", label: "Entry pages" }] },
  { title: "Sources", view: "sources", options: [{ id: "referrers", label: "Referrers" }, { id: "campaigns", label: "Campaigns" }] },
  { title: "Locations", view: "locations", options: [{ id: "countries", label: "Countries" }, { id: "cities", label: "Cities" }] },
  { title: "Devices", view: "devices", options: [{ id: "devices", label: "Devices" }, { id: "browsers", label: "Browsers" }, { id: "systems", label: "Systems" }] },
];
export const VIEW_DIM: Record<string, DimId> = {
  sources: "referrers", locations: "countries", pages: "pages", devices: "devices",
};

export function filterFactorOf(filters: Filter[]): number {
  const byDim = new Map<DimId, number>();
  for (const f of filters) {
    const row = DIMS[f.dim].rows.find((r) => r.name === f.value);
    if (row) byDim.set(f.dim, (byDim.get(f.dim) ?? 0) + row.visitors / 55333);
  }
  return [...byDim.values()].reduce((a, b) => a * b, 1);
}

export interface ScaleCtx {
  site: SiteId; siteFactor: number; rangeFactor: number; filterFactor: number;
  filters: Filter[]; visitorsChange: number; range: RangeId; custom: boolean;
}

export function scaleRows(ctx: ScaleCtx, dimId: DimId): ScaledRow[] {
  const dim = DIMS[dimId];
  const ownFilter = ctx.filters.filter((f) => f.dim === dimId);
  const docsPages = dimId === "pages" && ctx.site === "docs";
  const base = docsPages ? DOCS_PAGES : dim.rows;
  const factor = ctx.rangeFactor * (ownFilter.length ? 1 : ctx.filterFactor)
    * (docsPages ? 1 : ctx.siteFactor);
  const changeDelta = (ctx.visitorsChange - 21.6) * 0.9;
  return base
    .filter((r) => !ownFilter.length || ownFilter.some((f) => f.value === r.name))
    .map((r) => ({
      ...r,
      visitors: r.visitors * factor,
      signups: r.signups * factor,
      pageviews: (r.pv ?? r.visitors * dim.pvRatio) * factor,
      change: r.change + (ctx.range === "30d" && !ctx.custom ? 0 : changeDelta),
    }));
}

export function computeKpis(args: {
  site: SiteId; range: RangeId; custom: boolean; filters: Filter[];
  pvRatio: number; conv: number; bounce: number; duration: number;
  from: number; to: number; totalVisitors: number; visitorsChange: number;
}): Kpi[] {
  const { from, to } = args;
  const len = to - from;
  const exact = args.site === "web" && args.range === "30d" && !args.custom && args.filters.length === 0;
  const bounceSeries = dailySeries("bounce", args.pvRatio, args.conv, 41.9, 149);
  const bounceAgg = aggregate(bounceSeries, "bounce", from, to);
  const bouncePrev = aggregate(bounceSeries, "bounce", from - len, from);
  const durSeries = dailySeries("duration", args.pvRatio, args.conv, 41.9, 149);
  const durAgg = aggregate(durSeries, "duration", from, to);
  const durPrev = aggregate(durSeries, "duration", from - len, from);
  const filtered = args.filters
    .map((f) => DIMS[f.dim].rows.find((r) => r.name === f.value))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));
  const wAvg = (pick: (r: (typeof filtered)[number]) => number, fallback: number) =>
    filtered.length
      ? filtered.reduce((a, r) => a + pick(r) * r.visitors, 0) / filtered.reduce((a, r) => a + r.visitors, 0)
      : fallback;
  const pvRatio = args.filters.some((f) => f.dim === "pages") ? 1.6 : args.pvRatio;
  const conv = wAvg((r) => r.signups / r.visitors, args.conv);
  const values: Record<MetricId, number> = {
    visitors: args.totalVisitors,
    pageviews: args.totalVisitors * pvRatio,
    signups: args.totalVisitors * conv,
    bounce: wAvg((r) => r.bounce, args.bounce + (bounceAgg - 41.9)),
    duration: wAvg((r) => r.duration, args.duration * (durAgg / 149)),
  };
  const changes: Record<MetricId, number> = {
    visitors: args.visitorsChange,
    pageviews: args.visitorsChange + 0.3,
    signups: args.visitorsChange - 4.1,
    bounce: bounceAgg - bouncePrev,
    duration: (durAgg / Math.max(1, durPrev) - 1) * 100,
  };
  if (exact) {
    Object.assign(values, { visitors: 55333, pageviews: 160860, signups: 1926, bounce: 41.9, duration: 149 });
    Object.assign(changes, { visitors: 21.6, pageviews: 21.9, signups: 17.5, bounce: 1.0, duration: 0.4 });
  }
  return (Object.keys(values) as MetricId[]).map((id) => ({ id, value: values[id], change: changes[id] }));
}
