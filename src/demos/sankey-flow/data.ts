import type { SankeyLink, SankeyNode } from "../../components/arsh/components/sankey-flow";

export const NODES: SankeyNode[] = [
  { id: "organic", label: "Organic" },
  { id: "paid", label: "Paid" },
  { id: "referral", label: "Referral" },
  { id: "activated", label: "Activated" },
  { id: "inactive", label: "Not activated" },
  { id: "free", label: "Free" },
  { id: "pro", label: "Pro" },
  { id: "team", label: "Team" },
  { id: "retained", label: "Retained" },
  { id: "churned", label: "Churned" },
];

export const PERIODS = {
  Q2: {
    meta: "9,600 signups",
    label: "Signup journey, Apr to Jun 2026",
    links: [
      { source: "organic", target: "activated", value: 2860 },
      { source: "organic", target: "inactive", value: 1740 },
      { source: "paid", target: "activated", value: 1420 },
      { source: "paid", target: "inactive", value: 2080 },
      { source: "referral", target: "activated", value: 1120 },
      { source: "referral", target: "inactive", value: 380 },
      { source: "activated", target: "free", value: 3310 },
      { source: "activated", target: "pro", value: 1560 },
      { source: "activated", target: "team", value: 530 },
      { source: "free", target: "retained", value: 1690 },
      { source: "free", target: "churned", value: 1620 },
      { source: "pro", target: "retained", value: 1240 },
      { source: "pro", target: "churned", value: 320 },
      { source: "team", target: "retained", value: 480 },
      { source: "team", target: "churned", value: 50 },
    ] satisfies SankeyLink[],
  },
  Q3: {
    meta: "11,200 signups",
    label: "Signup journey, Jul to Sep 2026",
    links: [
      { source: "organic", target: "activated", value: 3380 },
      { source: "organic", target: "inactive", value: 1820 },
      { source: "paid", target: "activated", value: 1990 },
      { source: "paid", target: "inactive", value: 1910 },
      { source: "referral", target: "activated", value: 1640 },
      { source: "referral", target: "inactive", value: 460 },
      { source: "activated", target: "free", value: 3860 },
      { source: "activated", target: "pro", value: 2310 },
      { source: "activated", target: "team", value: 840 },
      { source: "free", target: "retained", value: 2120 },
      { source: "free", target: "churned", value: 1740 },
      { source: "pro", target: "retained", value: 1960 },
      { source: "pro", target: "churned", value: 350 },
      { source: "team", target: "retained", value: 790 },
      { source: "team", target: "churned", value: 50 },
    ] satisfies SankeyLink[],
  },
} as const;

export type Period = keyof typeof PERIODS;
