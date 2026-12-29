import type { CSSProperties, ReactNode } from "react";

export type FailoverNodeId = "users" | "balancer" | "primary" | "secondary";

export interface FailoverNodeOverride {
  label?: string;
  meta?: string;
  detail?: string;
  /** Simple Icons path data, an image URL, or a ReactNode mark. */
  icon?: string | ReactNode;
  color?: string;
}

export interface MultiRegionFailoverProps {
  hostname?: string;
  requestsPerSecond?: number;
  latencyMs?: number;
  nodes?: Partial<Record<FailoverNodeId, FailoverNodeOverride>>;
  speed?: number;
  paused?: boolean;
  accent?: string;
  controls?: boolean;
  caption?: boolean;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export interface ResolvedNode {
  id: FailoverNodeId;
  label: string;
  meta: string;
  detail: string;
  icon?: string | ReactNode;
  color?: string;
}

export function resolveNodes(
  hostname: string,
  overrides?: MultiRegionFailoverProps["nodes"],
): Record<FailoverNodeId, ResolvedNode> {
  const base: Record<FailoverNodeId, ResolvedNode> = {
    users: {
      id: "users", label: "Users", meta: "Worldwide",
      detail: "Every request goes to one hostname",
    },
    balancer: {
      id: "balancer", label: "Load balancer", meta: hostname,
      detail: "Checks each region and sets its share of traffic",
    },
    primary: {
      id: "primary", label: "US East", meta: "us-east-1",
      detail: "Six instances in Virginia",
    },
    secondary: {
      id: "secondary", label: "EU West", meta: "eu-west-1",
      detail: "Six instances in Ireland, ready to take it all",
    },
  };
  (Object.keys(base) as FailoverNodeId[]).forEach((id) => {
    const o = overrides?.[id];
    if (!o) return;
    if (o.label !== undefined) base[id].label = o.label;
    if (o.meta !== undefined) base[id].meta = o.meta;
    if (o.detail !== undefined) base[id].detail = o.detail;
    if (o.icon !== undefined) base[id].icon = o.icon;
    if (o.color !== undefined) base[id].color = o.color;
  });
  return base;
}

export function defaultLabel(
  hostname: string,
  nodes: Record<FailoverNodeId, ResolvedNode>,
): string {
  return `Multi-region failover for ${hostname}. A load balancer splits traffic between ${nodes.primary.label} and ${nodes.secondary.label}. When ${nodes.primary.label} starts failing, its health checks fail 3 times in a row, traffic shifts to ${nodes.secondary.label}, and it ramps back evenly once ${nodes.primary.label} recovers and passes 3 checks.`;
}
