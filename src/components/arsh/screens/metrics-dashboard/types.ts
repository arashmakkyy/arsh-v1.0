export type SiteId = "web" | "docs" | "status";
export type RangeId = "7d" | "30d" | "90d" | "mtd" | "lastMonth";
export type MetricId = "visitors" | "pageviews" | "signups" | "bounce" | "duration";
export type DimId =
  | "pages" | "entry" | "referrers" | "campaigns" | "countries" | "cities"
  | "devices" | "browsers" | "systems";
export type ViewId = "overview" | "sources" | "locations" | "goals" | "pages" | "devices";

/** One breakdown row at the 30-day reference scale. */
export interface Row {
  name: string;
  visitors: number;
  change: number; // percent vs previous period
  bounce: number; // percent
  duration: number; // seconds
  signups: number;
  pv?: number; // exact page views at reference scale, when pinned
  icon: string;
  flag?: string;
}

export interface Dim {
  id: DimId;
  label: string; // column header, e.g. "Source"
  plural: string; // e.g. "referrers"
  pvRatio: number; // page views per visitor
  rows: Row[];
}

export interface Filter {
  dim: DimId;
  value: string;
}

export interface Goal {
  name: string;
  sub: string;
  uniques: number;
  total: number;
  conversion: number;
  change: number;
}

export interface MetricsDashboardProps {
  defaultSite?: SiteId;
  defaultRange?: RangeId;
  defaultMetric?: MetricId;
  className?: string;
}
