import type { PivotField, PivotLayout, PivotRecord } from "./types";

export const pivotFields: PivotField[] = [
  { id: "region", label: "Region", kind: "dimension", values: ["Americas", "EMEA", "APAC"] },
  {
    id: "country",
    label: "Country",
    kind: "dimension",
    values: [
      "United States", "Canada", "Mexico", "Brazil", "Germany", "United Kingdom",
      "France", "Netherlands", "Japan", "Australia", "Singapore",
    ],
  },
  { id: "channel", label: "Channel", kind: "dimension", values: ["Online", "Retail", "Partner"] },
  { id: "category", label: "Category", kind: "dimension", values: ["Beans", "Equipment", "Accessories"] },
  { id: "segment", label: "Segment", kind: "dimension", values: ["Consumer", "Wholesale", "Enterprise"] },
  { id: "quarter", label: "Quarter", kind: "dimension", values: ["Q1 2025", "Q2 2025", "Q3 2025", "Q4 2025"] },
  { id: "revenue", label: "Revenue", kind: "measure", format: "currency", aggs: ["sum", "average", "count", "percent"] },
  { id: "units", label: "Units", kind: "measure", format: "number", aggs: ["sum", "average", "count", "percent"] },
  { id: "discount", label: "Discount", kind: "measure", format: "percent", aggs: ["average", "sum", "count", "percent"] },
  { id: "customers", label: "Customers", kind: "measure", format: "text", aggs: ["distinct", "count", "percent"] },
];

export const starterLayout: PivotLayout = {
  filters: [{ id: "f-channel", field: "channel" }],
  columns: [{ id: "c-quarter", field: "quarter" }],
  rows: [
    { id: "r-region", field: "region" },
    { id: "r-country", field: "country" },
  ],
  values: [{ id: "v-revenue", field: "revenue", agg: "sum", heat: true }],
};

/** Revenue by country and quarter for the sample year, in whole dollars. */
const REVENUE: Array<[string, string, number[]]> = [
  ["Americas", "United States", [167968, 196664, 240740, 270425]],
  ["Americas", "Canada", [50738, 59015, 90801, 68412]],
  ["Americas", "Mexico", [21409, 27199, 29477, 20496]],
  ["Americas", "Brazil", [34662, 19371, 14692, 28841]],
  ["EMEA", "Germany", [65067, 46280, 71287, 57275]],
  ["EMEA", "United Kingdom", [33274, 93895, 47706, 106614]],
  ["EMEA", "France", [7790, 38275, 46259, 34126]],
  ["EMEA", "Netherlands", [16329, 9826, 10137, 39786]],
  ["APAC", "Japan", [19529, 32247, 11528, 18876]],
  ["APAC", "Australia", [21540, 39207, 35010, 55316]],
  ["APAC", "Singapore", [2403, 3430, 5687, 9124]],
];

const QUARTERS = ["Q1 2025", "Q2 2025", "Q3 2025", "Q4 2025"];
const CHANNELS = ["Online", "Retail", "Partner"];
const CATEGORIES = ["Beans", "Equipment", "Accessories"];
const SEGMENTS = ["Consumer", "Wholesale", "Enterprise"];
const TOTAL_ORDERS = 1184;

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildOrders(): PivotRecord[] {
  const rand = mulberry32(20250101);
  const grand = REVENUE.reduce((s, [, , q]) => s + q.reduce((a, b) => a + b, 0), 0);
  const cells = REVENUE.flatMap(([region, country, quarters]) =>
    quarters.map((revenue, qi) => ({ region, country, quarter: QUARTERS[qi]!, revenue })),
  );
  const counts = cells.map((c) => Math.max(2, Math.round((c.revenue / grand) * TOTAL_ORDERS)));
  let diff = TOTAL_ORDERS - counts.reduce((a, b) => a + b, 0);
  const order = cells.map((c, i) => [c.revenue, i] as const).sort((a, b) => b[0] - a[0]);
  for (let k = 0; diff !== 0; k++) {
    const i = order[k % order.length]![1];
    if (diff > 0) { counts[i]!++; diff--; }
    else if (counts[i]! > 2) { counts[i]!--; diff++; }
  }
  const records: PivotRecord[] = [];
  cells.forEach((cell, ci) => {
    const n = counts[ci]!;
    const weights = Array.from({ length: n }, () => 0.35 + rand() * 1.5);
    const wSum = weights.reduce((a, b) => a + b, 0);
    let assigned = 0;
    for (let i = 0; i < n; i++) {
      const revenue = i === n - 1 ? cell.revenue - assigned : Math.round((cell.revenue * weights[i]!) / wSum);
      assigned += revenue;
      const units = Math.max(1, Math.round(revenue / (95 + rand() * 140)));
      records.push({
        region: cell.region,
        country: cell.country,
        quarter: cell.quarter,
        channel: CHANNELS[Math.floor(rand() * 3)]!,
        category: CATEGORIES[Math.floor(rand() * 3)]!,
        segment: SEGMENTS[Math.floor(rand() * 3)]!,
        revenue,
        units,
        discount: Math.round(rand() * 24) / 100,
        customers: `Customer ${1 + Math.floor(rand() * 420)}`,
      });
    }
  });
  return records;
}

export const pivotOrders: PivotRecord[] = buildOrders();
