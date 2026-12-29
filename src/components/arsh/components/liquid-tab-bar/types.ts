import type { ReactNode } from "react";

export interface LiquidTab {
  value: string;
  label: string;
  icon: ReactNode;
  /** Drawn inside the lens. Defaults to `icon` filled in. */
  activeIcon?: ReactNode;
  /** Rolling badge count shown at the icon's top end corner. */
  badge?: number;
  /** What screen readers hear for the badge, e.g. "2 unread". */
  badgeLabel?: string;
}

export type LiquidLabels = "active" | "always" | "none";

export interface LiquidTabBarProps {
  tabs: LiquidTab[];
  value: string;
  onValueChange: (value: string) => void;
  /** Which tabs show their label. Defaults to "active". */
  labels?: LiquidLabels;
  /** Accessible name of the tab list. Defaults to "Sections". */
  label?: string;
  /** Base id for tab and panel ids. Defaults to a generated id. */
  id?: string;
  className?: string;
}

export function liquidTabId(id: string, value: string): string {
  return `${id}-tab-${value}`;
}

export function liquidPanelId(id: string, value: string): string {
  return `${id}-panel-${value}`;
}
