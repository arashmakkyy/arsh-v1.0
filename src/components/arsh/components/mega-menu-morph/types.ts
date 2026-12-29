import type { CSSProperties, ReactNode } from "react";

export interface MegaMenuLink {
  label: string;
  description?: string;
  icon?: ReactNode;
  href?: string;
  badge?: string;
}

export interface MegaMenuGroup {
  title?: string;
  links: MegaMenuLink[];
}

export interface MegaMenuFeature {
  title: string;
  description?: string;
  cta?: string;
  href?: string;
  media?: ReactNode;
}

export interface MegaMenuItem {
  value: string;
  label: string;
  href?: string;
  groups?: MegaMenuGroup[];
  feature?: MegaMenuFeature;
  footer?: ReactNode;
}

export interface MegaMenuAction {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "quiet";
}

export interface MegaMenuDestination {
  label: string;
  href?: string;
  section?: string;
}

export interface MegaMenuMorphProps {
  items?: MegaMenuItem[];
  brand?: { name: string; mark?: ReactNode; href?: string };
  actions?: MegaMenuAction[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  current?: string;
  openDelay?: number;
  closeDelay?: number;
  collapseBelow?: number | "auto";
  showSafeArea?: boolean;
  onNavigate?: (destination: MegaMenuDestination) => void;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export const hasMenu = (item: MegaMenuItem) =>
  Boolean(item.groups?.length || item.feature);
