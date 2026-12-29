import type { CSSProperties, ReactNode } from "react";

export type DnsNodeId = "browser" | "resolver" | "root" | "tld" | "authoritative";

export interface DnsNodeOverride {
  label?: string;
  meta?: string;
  detail?: string;
  /** Simple Icons path data, an image URL, or a ReactNode mark. */
  icon?: string | ReactNode;
  color?: string;
}

export interface DnsResolutionProps {
  domain?: string;
  address?: string;
  ttl?: number;
  lookupMs?: number;
  cachedMs?: number;
  nodes?: Partial<Record<DnsNodeId, DnsNodeOverride>>;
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
  id: DnsNodeId;
  label: string;
  meta: string;
  detail: string;
  icon?: string | ReactNode;
  color?: string;
}

export function tldOf(domain: string): string {
  const parts = domain.split(".").filter(Boolean);
  return parts.length > 1 ? `.${parts[parts.length - 1]}` : ".dev";
}

export function zoneOf(domain: string): string {
  const parts = domain.split(".").filter(Boolean);
  return parts.length > 1 ? parts.slice(-2).join(".") : domain;
}

export function resolveNodes(
  domain: string,
  overrides?: DnsResolutionProps["nodes"],
): Record<DnsNodeId, ResolvedNode> {
  const tld = tldOf(domain);
  const zone = zoneOf(domain);
  const base: Record<DnsNodeId, ResolvedNode> = {
    browser: {
      id: "browser", label: "Browser", meta: domain,
      detail: "Needs an address before it can connect",
    },
    resolver: {
      id: "resolver", label: "Resolver", meta: "1.1.1.1",
      detail: "Walks the chain for you and caches the answer",
    },
    root: {
      id: "root", label: "Root server", meta: "a.root-servers.net",
      detail: "Knows where every top level domain lives",
    },
    tld: {
      id: "tld", label: "TLD server", meta: `${tld} registry`,
      detail: `Knows the nameservers for every ${tld} name`,
    },
    authoritative: {
      id: "authoritative", label: "Nameserver", meta: `ns1.${zone}`,
      detail: `Holds the records for ${zone}`,
    },
  };
  (Object.keys(base) as DnsNodeId[]).forEach((id) => {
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
