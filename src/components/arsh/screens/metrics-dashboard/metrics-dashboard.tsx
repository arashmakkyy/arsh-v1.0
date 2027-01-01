import { useMemo, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { twMerge } from "tailwind-merge";
import { KpiStrip, MainChart, type Kpi } from "./chart";
import { DIMS, SITES } from "./data";
import { DetailPanel } from "./detail";
import { Header } from "./header";
import { DEFAULT_LABELS as L } from "./labels";
import { CARD_GROUPS, VIEW_DIM, computeKpis, filterFactorOf, scaleRows as scaleRowsModel } from "./model";
import { Sidebar } from "./sidebar";
import {
  DAYS, VISITORS, dailySeries, fmtDay, fmtDur, rangeWindow,
} from "./series";
import type { Dim, DimId, Filter, MetricId, MetricsDashboardProps, RangeId, SiteId, ViewId } from "./types";
import { BreakdownCard, DimensionTable, EngagementTable, GoalsTable, type ScaledRow } from "./views";


export function MetricsDashboard({
  defaultSite = "web", defaultRange = "30d", defaultMetric = "visitors", className,
}: MetricsDashboardProps) {
  const [site, setSite] = useState<SiteId>(defaultSite);
  const [range, setRange] = useState<RangeId>(defaultRange);
  const [metric, setMetric] = useState<MetricId>(defaultMetric);
  const [view, setView] = useState<ViewId>("overview");
  const [subtab, setSubtab] = useState<Record<string, DimId>>({
    Pages: "pages", Sources: "referrers", Locations: "countries", Devices: "devices",
  });
  const [filters, setFilters] = useState<Filter[]>([]);
  const [compare, setCompare] = useState(false);
  const [detail, setDetail] = useState<{ dim: DimId; name: string } | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [exported, setExported] = useState(false);
  const [zoom, setZoom] = useState<[number, number] | null>(null);
  const [customWin, setCustomWin] = useState<{ from: number; to: number; label: string } | null>(null);
  const lastRowRef = useRef<HTMLElement | null>(null);

  const siteDef = SITES.find((s) => s.id === site) ?? SITES[0]!;
  const win = customWin ?? rangeWindow(range);
  const len = win.to - win.from;
  const windowVisitors = useMemo(
    () => VISITORS.slice(win.from, win.to).reduce((a, b) => a + b, 0), [win.from, win.to]);
  const prevVisitors = useMemo(
    () => VISITORS.slice(Math.max(0, win.from - len), win.from).reduce((a, b) => a + b, 0), [win.from, len]);
  const rangeFactor = windowVisitors / 55333;
  const visitorsChange = (windowVisitors / Math.max(1, prevVisitors) - 1) * 100;

  const filterFactor = useMemo(() => filterFactorOf(filters), [filters]);

  const totalVisitors = windowVisitors * siteDef.factor * filterFactor;
  const prevTotal = prevVisitors * siteDef.factor * filterFactor;

  const kpis: Kpi[] = useMemo(() => computeKpis({
    site, range, custom: Boolean(customWin), filters,
    pvRatio: siteDef.pvRatio, conv: siteDef.conv, bounce: siteDef.bounce, duration: siteDef.duration,
    from: win.from, to: win.to, totalVisitors, visitorsChange,
  }), [site, range, customWin, filters, siteDef, win.from, win.to, totalVisitors, visitorsChange]);

  const scaleCtx = {
    site, siteFactor: siteDef.factor, rangeFactor, filterFactor, filters,
    visitorsChange, range, custom: Boolean(customWin),
  };
  const scaleRows = (dimId: DimId): ScaledRow[] => scaleRowsModel(scaleCtx, dimId);

  const chartFrom = zoom ? win.from + zoom[0] : win.from;
  const chartTo = zoom ? win.from + zoom[1] + 1 : win.to;
  const chartValues = useMemo(() => {
    const all = dailySeries(metric, siteDef.pvRatio, siteDef.conv, siteDef.bounce, siteDef.duration);
    const scale = metric === "bounce" || metric === "duration" ? 1 : siteDef.factor * filterFactor;
    return all.slice(chartFrom, chartTo).map((v) => v * scale);
  }, [metric, siteDef, filterFactor, chartFrom, chartTo]);
  const chartPrev = useMemo(() => {
    const all = dailySeries(metric, siteDef.pvRatio, siteDef.conv, siteDef.bounce, siteDef.duration);
    const scale = metric === "bounce" || metric === "duration" ? 1 : siteDef.factor * filterFactor;
    const n = chartTo - chartFrom;
    return all.slice(Math.max(0, chartFrom - n), chartFrom).map((v) => v * scale);
  }, [metric, siteDef, filterFactor, chartFrom, chartTo]);

  const toggleFilter = (f: Filter) => {
    setSaved(null);
    setFilters((cur) => cur.some((x) => x.dim === f.dim && x.value === f.value)
      ? cur.filter((x) => !(x.dim === f.dim && x.value === f.value))
      : [...cur, f]);
  };
  const openRow = (dim: Dim, row: ScaledRow) => {
    lastRowRef.current = document.activeElement as HTMLElement;
    setDetail({ dim: dim.id, name: row.name });
  };
  const closeDetail = () => { setDetail(null); lastRowRef.current?.focus(); };

  const applySaved = (id: string) => {
    setSaved(id); setView("overview"); setZoom(null); setDetail(null);
    if (id === "launch") { setFilters([]); setCustomWin({ from: DAYS - 9, to: DAYS - 2, label: "Launch week" }); }
    if (id === "pricing") { setCustomWin(null); setRange("30d"); setFilters([{ dim: "pages", value: "/pricing" }]); }
    if (id === "organic") { setCustomWin(null); setRange("90d"); setFilters([{ dim: "referrers", value: "Google" }]); }
    if (id === "dach") {
      setCustomWin(null); setRange("30d");
      setFilters([{ dim: "countries", value: "Germany" }, { dim: "countries", value: "Switzerland" }]);
    }
  };

  const exportCsv = () => {
    const dimId = view === "overview" ? "referrers" : VIEW_DIM[view] ?? "referrers";
    const rows = scaleRows(dimId);
    const csv = ["name,visitors,change,pageviews,bounce,duration,signups",
      ...rows.map((r) => [JSON.stringify(r.name), Math.round(r.visitors), r.change.toFixed(1),
        Math.round(r.pageviews), r.bounce.toFixed(1), Math.round(r.duration), Math.round(r.signups)].join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = `${siteDef.host}-analytics.csv`; a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    setTimeout(() => setExported(false), 2000);
  };

  const dateLabel = `${fmtDay(win.from)} to ${fmtDay(win.to - 1)}`
    + (compare ? `, compared with ${fmtDay(Math.max(0, win.from - len))} to ${fmtDay(win.from - 1)}` : "");
  const detailRow = detail ? scaleRows(detail.dim).find((r) => r.name === detail.name) : undefined;
  const averages = `${L.averages}: ${fmtDur(kpis[4]!.value)} per visit, ${kpis[3]!.value.toFixed(1)}% bounce rate, ${(kpis[1]!.value / Math.max(1, kpis[0]!.value)).toFixed(1)} pages per visit.`;

  const sidebar = (
    <Sidebar
      site={site} onSite={(s) => { setSite(s); setDetail(null); }}
      view={view} onView={(v) => { setView(v); setSaved(null); setNavOpen(false); }}
      saved={saved} onSaved={applySaved} onSaveView={() => setSaved(null)}
      collapsed={collapsed} onCollapse={() => setCollapsed((c) => !c)}
      online={siteDef.online}
    />
  );

  return (
    <div className={twMerge("flex h-full min-h-[640px] w-full bg-surface-muted font-[family-name:var(--font-body)] text-[14px] text-foreground", className)}>
      <div className="hidden min-[900px]:block">{sidebar}</div>
      {navOpen && (
        <div className="fixed inset-0 z-40 min-[900px]:hidden">
          <button type="button" aria-label="Close navigation" className="absolute inset-0 bg-foreground/30"
            onClick={() => setNavOpen(false)} />
          <div className="absolute inset-y-0 start-0 bg-surface-muted shadow-[var(--shadow-floating)]">{sidebar}</div>
        </div>
      )}

      <main className="relative my-0 me-0 flex min-w-0 flex-1 flex-col overflow-hidden border-border bg-surface min-[600px]:my-2 min-[600px]:me-2 min-[600px]:rounded-[16px] min-[600px]:border">
        <Header
          range={range} rangeLabel={customWin?.label ?? rangeWindow(range).label}
          shortLabel={customWin ? customWin.label : rangeWindow(range).short}
          onRange={(r) => { setRange(r); setCustomWin(null); setSaved(null); setZoom(null); }}
          filters={filters} onToggleFilter={toggleFilter} onClearFilters={() => setFilters([])}
          dateLabel={dateLabel} onExport={exportCsv} exported={exported}
          onOpenNav={() => setNavOpen(true)}
        />
        <div className="@container min-h-0 flex-1 overflow-y-auto px-3 pb-8 [scrollbar-width:none] sm:px-8 [&::-webkit-scrollbar]:hidden">
          {view === "overview" ? (
            <>
              <div className="mt-6">
                <KpiStrip kpis={kpis} metric={metric} onMetric={setMetric} />
              </div>
              <div className="mt-3 flex h-8 items-center gap-2 text-[13px]">
                <span className="text-secondary">{L.previousPeriod}</span>
                <span className="font-medium tabular-nums">{Math.round(prevTotal).toLocaleString("en-US")}</span>
                {compare && <span className="ms-2 hidden items-center gap-1.5 text-secondary sm:flex">
                  <span aria-hidden className="inline-block w-4 border-t-2 border-dashed border-muted" />
                  {L.previousPeriod}
                </span>}
                {zoom && (
                  <button type="button" onClick={() => setZoom(null)}
                    className="ms-2 rounded-full border border-border px-2.5 py-0.5 text-[12px] text-secondary hover:text-foreground">
                    Reset zoom
                  </button>
                )}
                <label className="ms-auto flex cursor-pointer items-center gap-2.5">
                  <button type="button" role="switch" aria-checked={compare} aria-label={L.compare}
                    onClick={() => setCompare((c) => !c)}
                    className={twMerge("flex h-6 w-[42px] items-center rounded-full p-[3px] transition-colors",
                      compare ? "bg-accent" : "bg-control-track hover:bg-control-track-hover")}>
                    <span className={twMerge("size-[18px] rounded-full bg-control-thumb shadow-[var(--control-thumb-shadow)] transition-transform",
                      compare ? "translate-x-[18px] rtl:-translate-x-[18px]" : "")} />
                  </button>
                  <span className="text-secondary">{L.compare}</span>
                </label>
              </div>
              <MainChart
                values={chartValues} prev={chartPrev} from={chartFrom}
                compare={compare} metric={metric}
                onZoom={(a, b) => setZoom([a, b])}
              />
              <div className="mt-3 grid grid-cols-1 gap-4 @min-[640px]:grid-cols-2 @min-[1420px]:grid-cols-3">
                {CARD_GROUPS.map((g) => {
                  const dimId = subtab[g.title] ?? g.options[0]!.id;
                  return (
                    <BreakdownCard
                      key={g.title} title={g.title} dim={DIMS[dimId]} rows={scaleRows(dimId)}
                      switcher={{
                        options: g.options, value: dimId,
                        onChange: (v) => setSubtab((s) => ({ ...s, [g.title]: v as DimId })),
                      }}
                      onOpenRow={openRow}
                      onViewAll={() => setView(g.view)}
                      filtered={filters.some((f) => f.dim === dimId)}
                    />
                  );
                })}
              </div>
              <EngagementTable rows={scaleRows("referrers")} dim={DIMS.referrers} total={totalVisitors} onOpenRow={openRow} />
            </>
          ) : view === "goals" ? (
            <div className="mt-6"><GoalsTable scale={siteDef.factor * rangeFactor * filterFactor} /></div>
          ) : (
            <div className="mt-6">
              {(() => {
                const group = CARD_GROUPS.find((g) => g.view === view) ?? CARD_GROUPS[1]!;
                const dimId = subtab[group.title] ?? group.options[0]!.id;
                return (
                  <DimensionTable
                    dim={DIMS[dimId]} rows={scaleRows(dimId)}
                    switcher={{
                      options: group.options, value: dimId,
                      onChange: (v) => setSubtab((s) => ({ ...s, [group.title]: v as DimId })),
                    }}
                    onOpenRow={openRow} averages={averages} total={totalVisitors}
                  />
                );
              })()}
            </div>
          )}
        </div>

        <AnimatePresence>
          {detail && detailRow && (
            <DetailPanel
              key={`${detail.dim}-${detail.name}`}
              dim={DIMS[detail.dim]} row={detailRow} total={totalVisitors}
              from={win.from}
              series={VISITORS.slice(win.from, win.to).map(
                (v) => v * siteDef.factor * (detailRow.visitors / Math.max(1, totalVisitors)))}
              related={detail.name === "Google"
                ? { title: "Top pages", rows: [["/", 10515], ["/pricing", 4515], ["/signup", 1695], ["/product/invoicing", 1575], ["/customers", 864]].map(([name, v]) => ({ name: name as string, visitors: (v as number) * (detailRow.visitors / 14940) })) }
                : detail.dim === "pages" || detail.dim === "entry"
                ? { title: "Top sources", rows: scaleRows("referrers").slice(0, 5).map((r) => ({ name: r.name, visitors: r.visitors * (detailRow.visitors / Math.max(1, totalVisitors)) * 1.21 })) }
                : { title: "Top pages", rows: scaleRows("pages").slice(0, 5).map((r) => ({ name: r.name, visitors: r.visitors * (detailRow.visitors / Math.max(1, totalVisitors)) * 1.21 })) }}
              onClose={closeDetail}
              onAddFilter={() => { toggleFilter({ dim: detail.dim, value: detail.name }); closeDetail(); }}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
