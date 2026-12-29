import type { SunburstNode } from "../../components/arsh/components/sunburst";

type Branch = [string, string, Array<[string, string, string[]]>];

const TREE: Branch[] = [
  ["platform", "Platform", [
    ["compute", "Compute", ["api-cluster", "batch-workers", "edge-cache"]],
    ["storage", "Storage", ["object-store", "backups"]],
    ["network", "Network", ["load-balancers", "egress"]],
  ]],
  ["data", "Data", [
    ["warehouse", "Warehouse", ["analytics-wh", "etl-jobs"]],
    ["streaming", "Streaming", ["event-bus", "connectors"]],
    ["lake", "Lake", ["raw-zone", "curated-zone"]],
  ]],
  ["ml", "ML", [
    ["training", "Training", ["gpu-train", "experiments"]],
    ["inference", "Inference", ["model-serving", "embeddings"]],
  ]],
  ["product", "Product", [
    ["web", "Web", ["web-app", "previews"]],
    ["mobile", "Mobile", ["push-service", "api-gateway"]],
    ["search", "Search", ["search-index"]],
  ]],
  ["security", "Security", [
    ["logging", "Logging", ["siem-logs", "audit"]],
    ["scanning", "Scanning", ["code-scan", "secrets"]],
  ]],
];

const VALUES: Record<"Aug" | "Sep", number[]> = {
  Sep: [
    18910, 8160, 4300, 6480, 2190, 3340, 6440,
    23930, 7110, 6870, 3050, 5370, 3740,
    38860, 6880, 12050, 3980,
    6280, 1180, 1260, 4010, 4890,
    5640, 1150, 1680, 430,
  ],
  Aug: [
    18260, 9410, 4070, 6210, 2130, 3340, 5800,
    22560, 7830, 6410, 2880, 5120, 3680,
    24610, 5230, 11350, 3430,
    6130, 2450, 1210, 3910, 4620,
    5400, 1110, 1650, 420,
  ],
};

export function spend(period: "Aug" | "Sep"): SunburstNode {
  const values = [...VALUES[period]];
  return {
    id: "all",
    label: "All teams",
    children: TREE.map(([id, label, branches]) => ({
      id,
      label,
      children: branches.map(([branchId, branchLabel, leaves]) => ({
        id: `${id}/${branchId}`,
        label: branchLabel,
        children: leaves.map((leaf) => ({
          id: `${id}/${branchId}/${leaf}`,
          label: leaf,
          value: values.shift() ?? 0,
        })),
      })),
    })),
  };
}

export const formatSpend = (value: number) =>
  value >= 1000 ? `$${(value / 1000).toFixed(1)}K` : `$${value}`;
