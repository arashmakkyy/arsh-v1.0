import type { ScatterAxis, ScatterSeries } from "./types";

export const X_AXIS: ScatterAxis = {
  name: "CAC",
  title: "Customer acquisition cost",
  min: 200,
  max: 1800,
  step: 200,
};

export const Y_AXIS: ScatterAxis = {
  name: "LTV",
  title: "12 month lifetime value",
  min: 2000,
  max: 6000,
  step: 1000,
};

const MONTHS = [
  "Jan 2025", "Feb 2025", "Mar 2025", "Apr 2025", "May 2025", "Jun 2025",
  "Jul 2025", "Aug 2025", "Sep 2025", "Oct 2025", "Nov 2025", "Dec 2025",
  "Jan 2026", "Feb 2026", "Mar 2026", "Apr 2026", "May 2026", "Jun 2026",
];

const points = (pairs: [number, number][]) =>
  pairs.map(([x, y], i) => ({ label: MONTHS[i] ?? "", x, y }));

export const SERIES: ScatterSeries[] = [
  {
    id: "paid-search",
    name: "Paid search",
    points: points([
      [760, 3000], [800, 3060], [850, 3110], [905, 3090], [960, 3140],
      [1030, 3120], [1110, 3100], [1190, 3080], [1260, 3060], [1300, 3110],
      [1320, 3200], [1290, 3380], [1220, 3620], [1150, 3900], [1080, 4150],
      [1030, 4360], [990, 4520], [960, 4640],
    ]),
    notes: [
      { index: 6, text: "Broad match on", side: "above" },
      { index: 13, text: "Annual plans", side: "below" },
    ],
  },
  {
    id: "organic",
    name: "Organic",
    points: points([
      [560, 2350], [540, 2410], [565, 2380], [520, 2500], [495, 2560],
      [505, 2620], [470, 2700], [450, 2790], [430, 2900], [405, 3150],
      [420, 3380], [390, 3520], [372, 3610], [385, 3700], [360, 3790],
      [350, 3860], [356, 3950], [340, 4020],
    ]),
    notes: [{ index: 9, text: "Docs relaunch", side: "end" }],
  },
  {
    id: "partners",
    name: "Partners",
    points: points([
      [1700, 4200], [1660, 4280], [1630, 4390], [1650, 4340], [1580, 4520],
      [1520, 4650], [1470, 4760], [1490, 4720], [1420, 4910], [1370, 5040],
      [1330, 5130], [1345, 5200], [1290, 5330], [1240, 5420], [1210, 5510],
      [1225, 5560], [1180, 5660], [1150, 5740],
    ]),
    notes: [{ index: 5, text: "Referral tiers", side: "end" }],
  },
];
