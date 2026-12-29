import type { ReactNode } from "react";

export interface MorphNavLink {
  label: string;
  description?: string;
  icon?: ReactNode;
  href?: string;
}

export interface MorphNavItem {
  value: string;
  label: string;
  href?: string;
  links?: MorphNavLink[];
  columns?: 1 | 2;
  feature?: ReactNode;
  footer?: ReactNode;
}

export interface MorphNavSearchEntry {
  label: string;
  description?: string;
  group?: string;
  icon?: ReactNode;
  href?: string;
  keywords?: string;
}

export interface MorphNavDestination {
  label: string;
  href?: string;
  section?: string;
}

export interface MorphNavProps {
  items: MorphNavItem[];
  brand?: { name: string; mark: ReactNode; href?: string };
  action?: { label: string; icon?: ReactNode; href?: string; onClick?: () => void };
  search?: { placeholder?: string; items: MorphNavSearchEntry[] };
  current?: string;
  compact?: boolean;
  collapseBelow?: number;
  onNavigate?: (destination: MorphNavDestination) => void;
  label?: string;
  className?: string;
}

export const hasPanel = (item: MorphNavItem) =>
  Boolean(item.links?.length || item.feature);

export const columnsFor = (item: MorphNavItem): 1 | 2 =>
  item.columns ?? ((item.links?.length ?? 0) > 4 ? 2 : 1);

/** Panel content width (before the 8px panel padding) for an item. */
export function panelInnerWidth(item: MorphNavItem): number {
  const links = item.links?.length ? (columnsFor(item) === 2 ? 462 : 250) : 0;
  const feature = item.feature ? 214 : 0;
  return links + feature + (links && feature ? 8 : 0);
}

export function rankSearch(
  entries: MorphNavSearchEntry[],
  query: string,
): MorphNavSearchEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return entries.slice(0, 5);
  const scored: { entry: MorphNavSearchEntry; score: number; index: number }[] = [];
  entries.forEach((entry, index) => {
    const label = entry.label.toLowerCase();
    const hay = `${label} ${entry.description ?? ""} ${entry.group ?? ""} ${entry.keywords ?? ""}`.toLowerCase();
    let score = -1;
    if (label.startsWith(q)) score = 0;
    else if (label.includes(q)) score = 1;
    else if (hay.includes(q)) score = 2;
    if (score >= 0) scored.push({ entry, score, index });
  });
  return scored
    .sort((a, b) => a.score - b.score || a.index - b.index)
    .slice(0, 6)
    .map((s) => s.entry);
}
