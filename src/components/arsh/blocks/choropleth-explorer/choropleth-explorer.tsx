import { useMemo, useState } from "react";
import { CountryMenu, MetricSwitch } from "./controls";
import { Legend } from "./legend";
import { RankedList } from "./list";
import { NoDetail, Summary } from "./parts";
import { aggregate, computeBins, fillTemplate, formatValue } from "./math";
import { cameraFor, ChoroplethMapView } from "./map";
import { choroplethCaption, choroplethMaps, choroplethMetrics } from "./sample-data";
import { DEFAULT_LABELS, type ChoroplethExplorerProps, type ChoroplethRegion } from "./types";
export function ChoroplethExplorer({
  maps = choroplethMaps,
  defaultMap,
  onMapChange,
  regions: regionsProp,
  metrics: metricsProp,
  defaultMetric,
  viewBox: viewBoxProp,
  areaName = "United States",
  regionNoun = "states",
  title,
  description = choroplethCaption,
  labels: labelsProp,
  onRegionOpen,
  onMetricChange,
  className = "",
}: ChoroplethExplorerProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [mapId, setMapId] = useState(defaultMap ?? maps[0]?.id ?? "");
  const [metricId, setMetricId] = useState(defaultMetric ?? (metricsProp ?? choroplethMetrics)[0]!.id);
  const [openId, setOpenId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [activeBin, setActiveBin] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const activeMap = regionsProp ? null : (maps.find((m) => m.id === mapId) ?? maps[0]!);
  const metrics = metricsProp ?? activeMap?.metrics ?? choroplethMetrics;
  const metric = metrics.find((m) => m.id === metricId) ?? metrics[0]!;
  const topRegions = regionsProp ?? activeMap!.regions;
  const noun = regionsProp ? regionNoun : activeMap!.regionNoun;
  const subNoun = activeMap?.subregionNoun ?? "counties";
  const heading = title ?? activeMap?.title ?? "Revenue by state";
  const viewBox = viewBoxProp ?? activeMap?.viewBox ?? [975, 610];
  const openRegion = topRegions.find((r) => r.id === openId) ?? null;
  const hasDetail = !!openRegion?.subregions?.length;
  const shownRegions = hasDetail ? openRegion!.subregions! : topRegions;
  const shownNoun = hasDetail ? subNoun : noun;
  const bins = useMemo(
    () => computeBins(shownRegions.map((r) => r.values[metric.id] ?? null), metric), [shownRegions, metric]);
  const contextBins = useMemo(() => (hasDetail
    ? computeBins(topRegions.map((r) => r.values[metric.id] ?? null), metric) : bins), [hasDetail, topRegions, metric, bins]);
  const hasNoData = shownRegions.some((r) => r.values[metric.id] == null);
  const rows = useMemo(
    () =>
      [...shownRegions]
        .sort(
          (a, b) =>
            (b.values[metric.id] ?? -Infinity) - (a.values[metric.id] ?? -Infinity),
        )
        .map((region, i) => ({ region, rank: i + 1 })),
    [shownRegions, metric],
  );
  const total = aggregate(shownRegions, metric, metrics[0]!.id);
  const placeName = openRegion ? openRegion.name : (activeMap?.name ?? areaName);
  const singular = noun.replace(/s$/, "").replace(/ie$/, "y");
  const detailCount = topRegions.filter((r) => r.subregions?.length).length;
  const open = (region: ChoroplethRegion) => {
    if (hasDetail) {
      setPinnedId(region.id === pinnedId ? null : region.id);
      setAnnouncement(fillTemplate(labels.pinnedAnnouncement, { name: region.name }));
      return;
    }
    setOpenId(region.id);
    setPinnedId(null);
    setActiveBin(null);
    onRegionOpen?.(region.id);
    setAnnouncement(fillTemplate(labels.zoomedAnnouncement, { name: region.name }));
  };
  const close = () => {
    setOpenId(null);
    setPinnedId(null);
    setActiveBin(null);
    onRegionOpen?.(null);
    setAnnouncement(fillTemplate(labels.zoomedOutAnnouncement, { singular }));
  };
  const changeMetric = (id: string) => {
    setMetricId(id);
    setActiveBin(null);
    onMetricChange?.(id);
    const next = metrics.find((m) => m.id === id) ?? metric;
    const top = [...shownRegions].sort(
      (a, b) => (b.values[id] ?? -Infinity) - (a.values[id] ?? -Infinity),
    )[0];
    if (top) {
      setAnnouncement(
        fillTemplate(labels.metricAnnouncement, {
          metric: next.label.toLowerCase(),
          name: top.name,
          value: formatValue(top.values[id] ?? null, next, labels.noAccounts),
        }),
      );
    }
  };
  const changeMap = (id: string) => {
    setMapId(id);
    setOpenId(null);
    setPinnedId(null);
    setActiveBin(null);
    onMapChange?.(id);
    onRegionOpen?.(null);
  };
  return (
    <section
      className={`@container w-full text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground ${className}`}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        if (activeBin !== null) setActiveBin(null);
        else if (openId) close();
      }}
    >
      <div className="flex flex-col gap-5 bg-surface @min-[820px]:rounded-[24px] @min-[820px]:border @min-[820px]:border-border @min-[820px]:px-5 @min-[820px]:pb-5 @min-[820px]:pt-4">
        <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h2 className="text-[15px] font-medium leading-[16.5px] tracking-[-0.45px]" dir="auto">
              {heading}
            </h2>
            {description && (
              <p className="mt-[3px] text-xs leading-[17.4px] text-muted" dir="auto">
                {description}
              </p>
            )}
          </div>
          <div className="flex w-full flex-col items-end gap-2 @min-[820px]:w-auto @min-[820px]:flex-row @min-[820px]:items-center">
            {!regionsProp && maps.length > 1 && (
              <div className="order-2 @min-[820px]:order-1 @min-[820px]:flex @min-[820px]:w-48 @min-[820px]:justify-end">
                <CountryMenu
                  maps={maps}
                  value={activeMap!.id}
                  label={labels.country}
                  onChange={changeMap}
                />
              </div>
            )}
            <div className="order-1 w-full @min-[820px]:order-2 @min-[820px]:w-auto">
              <MetricSwitch metrics={metrics} value={metric.id} onChange={changeMetric} />
            </div>
          </div>
        </header>
        <div className="flex flex-col gap-8 @min-[820px]:flex-row">
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <Summary
              placeName={placeName}
              total={total}
              metric={metric}
              noAccounts={labels.noAccounts}
              openRegion={openRegion}
              noun={noun}
              labels={labels}
              onClose={close}
            />
            {openRegion && !hasDetail ? (
              <NoDetail
                region={openRegion}
                metric={metric}
                noun={noun}
                subNoun={subNoun}
                detailCount={detailCount}
                rank={rows.find((r) => r.region.id === openRegion.id)?.rank ?? 0}
                totalRegions={topRegions.length}
                labels={labels}
              />
            ) : (
              <ChoroplethMapView
                regions={shownRegions}
                contextRegions={hasDetail ? topRegions : null}
                bins={bins}
                contextBins={contextBins}
                metric={metric}
                metrics={metrics}
                viewBox={viewBox as [number, number]}
                camera={cameraFor(openRegion, viewBox as [number, number])}
                activeBin={activeBin}
                hoveredId={hoveredId}
                focusedId={focusedId}
                pinnedId={pinnedId}
                zoomedRegion={hasDetail ? openRegion : null}
                noAccounts={labels.noAccounts}
                ariaLabel={`Map of ${placeName} shaded by ${metric.label.toLowerCase()}. The ranked list next to it has every value.`}
                selectHint={(region) =>
                  hasDetail
                    ? fillTemplate(labels.pinnedAnnouncement, { name: region.name })
                    : region.subregions?.length
                      ? fillTemplate(labels.selectToSee, {
                          count: region.subregions.length,
                          noun: subNoun,
                        })
                      : labels.selectToZoom
                }
                onHover={setHoveredId}
                onOpen={open}
              />
            )}
            <div className="flex flex-col gap-1">
              <Legend
                bins={bins}
                metric={metric}
                hasNoData={hasNoData}
                noAccounts={labels.noAccounts}
                activeBin={activeBin}
                onBin={setActiveBin}
                noun={shownNoun}
              />
              <p className="text-xs leading-[17.4px] text-secondary">
                <bdi dir="auto">
                  {fillTemplate(labels.shadedBy, { metric: metric.headlineLabel.toLowerCase() })}
                </bdi>
              </p>
            </div>
          </div>
          <RankedList
            rows={rows}
            metric={metric}
            noun={shownNoun}
            subNoun={subNoun}
            rankedBy={fillTemplate(labels.rankedBy, {
              metric: metric.label.toLowerCase(),
            })}
            noAccounts={labels.noAccounts}
            hoveredId={hoveredId}
            focusedId={focusedId}
            pinnedId={pinnedId}
            zoomed={hasDetail}
            onHover={setHoveredId}
            onFocusRow={setFocusedId}
            onOpen={open}
          />
        </div>
      </div>
      <p className="sr-only">
        {fillTemplate(labels.instructions, { singular })}
      </p>
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
