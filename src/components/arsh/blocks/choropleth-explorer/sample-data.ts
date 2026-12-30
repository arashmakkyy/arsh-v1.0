import { australiaRegions } from "./data-australia";
import { brazilRegions } from "./data-brazil";
import { canadaRegions } from "./data-canada";
import { franceRegions } from "./data-france";
import { franceSubs } from "./data-france-subs";
import { germanyRegions } from "./data-germany";
import { italyRegions } from "./data-italy";
import { italySubs } from "./data-italy-subs";
import { ukRegions } from "./data-uk";
import { ukSubs_1 } from "./data-uk-subs-1";
import { ukSubs_2 } from "./data-uk-subs-2";
import { usRegions } from "./data-us";
import { usSubs_1 } from "./data-us-subs-1";
import { usSubs_2 } from "./data-us-subs-2";
import { usSubs_3 } from "./data-us-subs-3";
import { usSubs_4 } from "./data-us-subs-4";
import type {
  ChoroplethMap,
  ChoroplethMetric,
  ChoroplethRegion,
  ChoroplethSubregions,
} from "./types";

export const choroplethCaption = "Twelve months to August 31, 2026";

export function choroplethMetricsFor(currency = "$"): ChoroplethMetric[] {
  return [
    {
      id: "revenue",
      label: "Revenue",
      headlineLabel: "Annual recurring revenue",
      format: "currency",
      scale: "sequential",
      aggregate: "sum",
      currency,
    },
    {
      id: "growth",
      label: "Growth",
      headlineLabel: "Growth year over year",
      format: "change",
      scale: "diverging",
      aggregate: "weighted",
    },
    {
      id: "penetration",
      label: "Penetration",
      headlineLabel: "Target accounts won",
      format: "percent",
      scale: "sequential",
      aggregate: "weighted",
    },
  ];
}

export const choroplethMetrics = choroplethMetricsFor();

function withSubs(
  regions: ChoroplethRegion[],
  subs: Record<string, ChoroplethSubregions>,
): ChoroplethRegion[] {
  return regions.map((region) => {
    const detail = subs[region.id];
    return detail
      ? { ...region, subregions: detail.regions, origin: detail.origin }
      : region;
  });
}

export const choroplethMaps: ChoroplethMap[] = [
  {
    id: "us",
    name: "United States",
    title: "Revenue by state",
    regionNoun: "states",
    subregionNoun: "counties",
    metrics: choroplethMetricsFor("$"),
    regions: withSubs(usRegions, { ...usSubs_1, ...usSubs_2, ...usSubs_3, ...usSubs_4 }),
  },
  {
    id: "ca",
    name: "Canada",
    title: "Revenue by province",
    regionNoun: "provinces",
    subregionNoun: "counties",
    metrics: choroplethMetricsFor("C$"),
    regions: canadaRegions,
  },
  {
    id: "br",
    name: "Brazil",
    title: "Revenue by state",
    regionNoun: "states",
    subregionNoun: "counties",
    metrics: choroplethMetricsFor("R$"),
    regions: brazilRegions,
  },
  {
    id: "uk",
    name: "United Kingdom",
    title: "Revenue by region",
    regionNoun: "regions",
    subregionNoun: "local authorities",
    metrics: choroplethMetricsFor("£"),
    regions: withSubs(ukRegions, { ...ukSubs_1, ...ukSubs_2 }),
  },
  {
    id: "fr",
    name: "France",
    title: "Revenue by region",
    regionNoun: "regions",
    subregionNoun: "departments",
    metrics: choroplethMetricsFor("€"),
    regions: withSubs(franceRegions, franceSubs),
  },
  {
    id: "de",
    name: "Germany",
    title: "Revenue by state",
    regionNoun: "states",
    subregionNoun: "counties",
    metrics: choroplethMetricsFor("€"),
    regions: germanyRegions,
  },
  {
    id: "it",
    name: "Italy",
    title: "Revenue by region",
    regionNoun: "regions",
    subregionNoun: "provinces",
    metrics: choroplethMetricsFor("€"),
    regions: withSubs(italyRegions, italySubs),
  },
  {
    id: "au",
    name: "Australia",
    title: "Revenue by state",
    regionNoun: "states",
    subregionNoun: "counties",
    metrics: choroplethMetricsFor("A$"),
    regions: australiaRegions,
  },
];
