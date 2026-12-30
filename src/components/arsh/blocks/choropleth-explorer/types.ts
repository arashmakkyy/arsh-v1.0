export type ChoroplethMetricFormat = "currency" | "change" | "percent";
export type ChoroplethScale = "sequential" | "diverging";

export interface ChoroplethMetric {
  id: string;
  label: string;
  headlineLabel: string;
  format: ChoroplethMetricFormat;
  scale: ChoroplethScale;
  aggregate: "sum" | "weighted";
  currency?: string;
}

export interface ChoroplethRegion {
  id: string;
  name: string;
  /** Straight-segment SVG path data in view-box units. */
  path: string;
  bbox?: [number, number, number, number];
  values: Record<string, number | null>;
  subregions?: ChoroplethRegion[];
  /** Local-grid placement for subregions: [x, y, unit] in view-box units. */
  origin?: [number, number, number];
}

/** Subregion detail for one top-level region, drawn on a local grid. */
export interface ChoroplethSubregions {
  origin: [number, number, number];
  regions: ChoroplethRegion[];
}

export interface ChoroplethMap {
  id: string;
  name: string;
  title?: string;
  regionNoun: string;
  subregionNoun?: string;
  metrics?: ChoroplethMetric[];
  viewBox?: [number, number];
  regions: ChoroplethRegion[];
}

export interface ChoroplethLabels {
  country: string;
  rankedBy: string;
  shadedBy: string;
  allRegions: string;
  backToAll: string;
  noAccounts: string;
  noDetailTitle: string;
  noDetailBody: string;
  plainDetailBody: string;
  selectToZoom: string;
  selectToSee: string;
  of: string;
  inMetric: string;
  mapLabel: string;
  instructions: string;
  zoomedAnnouncement: string;
  zoomedOutAnnouncement: string;
  metricAnnouncement: string;
  pinnedAnnouncement: string;
  highest: string;
}

export const DEFAULT_LABELS: ChoroplethLabels = {
  country: "Country",
  rankedBy: "Ranked by {metric}",
  shadedBy: "Shaded by {metric}",
  allRegions: "All {noun}",
  backToAll: "Back to all {noun}",
  noAccounts: "No accounts",
  noDetailTitle: "No {singular} detail for {name}",
  noDetailBody:
    "{Singular} data covers the {count} {noun} with a field team. {name} has {value} in {metric}, {rank} of {total} {noun}.",
  plainDetailBody: "{name} has {value} in {metric}, {rank} of {total} {noun}.",
  selectToZoom: "Select to zoom in",
  selectToSee: "Select to see {count} {noun}",
  of: "of",
  inMetric: "in",
  mapLabel: "Map of {area} shaded by {metric}. The ranked list next to it has every value.",
  instructions:
    "Select a {singular} on the map or in the ranked list to zoom in. In the list, use the arrow keys to move and Enter to open. Escape zooms back out.",
  zoomedAnnouncement: "Zoomed into {name}.",
  zoomedOutAnnouncement: "Showing every {singular}.",
  metricAnnouncement: "Shaded by {metric}. Highest: {name}, {value}.",
  pinnedAnnouncement: "{name} pinned on the map.",
  highest: "Highest",
};

export interface ChoroplethExplorerProps {
  maps?: ChoroplethMap[];
  defaultMap?: string;
  onMapChange?: (id: string) => void;
  regions?: ChoroplethRegion[];
  metrics?: ChoroplethMetric[];
  defaultMetric?: string;
  viewBox?: [number, number];
  areaName?: string;
  regionNoun?: string;
  title?: string;
  description?: string;
  labels?: Partial<ChoroplethLabels>;
  onRegionOpen?: (id: string | null) => void;
  onMetricChange?: (id: string) => void;
  className?: string;
}
