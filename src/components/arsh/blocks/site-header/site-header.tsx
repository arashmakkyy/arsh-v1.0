"use client";

import { forwardRef } from "react";
import type { ReactNode, RefObject } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { motionTokens } from "./motion";
import styles from "./site-header.classes";
import { cn } from "./cn";
import { SiteHeaderView } from "./site-header-view";
import { Destination, Face, GLIDE, GROW, LEAVE_GRACE, SHRINK, enter, standard } from "./site-header-helpers";
import type { SiteHeaderAction, SiteHeaderDestination, SiteHeaderItem, SiteHeaderVariant } from "./site-header-helpers";
import { useSiteHeader1 } from "./site-header-hook";

export { ArshMark } from "./site-header-helpers";
export type { SiteHeaderAction, SiteHeaderDestination, SiteHeaderFeature, SiteHeaderItem, SiteHeaderLink, SiteHeaderVariant } from "./site-header-helpers";

export interface SiteHeaderProps {
  /** `simple` puts links beside the brand, `centered` centers them in a quiet capsule, `mega` opens panels for items with links. */
  variant?: SiteHeaderVariant;
  brand?: { name: string; href?: string; mark?: ReactNode };
  items?: SiteHeaderItem[];
  /** Value of the item that holds the current page (controlled). */
  current?: string;
  /** Initial current item when uncontrolled. */
  defaultCurrent?: string;
  /** Called when a destination inside an item is chosen, with that item's value. */
  onCurrentChange?: (value: string) => void;
  /** Called for every destination: items, panel links, the brand, and actions with an href. */
  onNavigate?: (destination: SiteHeaderDestination) => void;
  /** A quiet action before the primary one, such as Sign in. Pass null to hide it. */
  secondaryAction?: SiteHeaderAction | null;
  /** The one primary action at the end of the bar. Pass null to hide it. */
  primaryAction?: SiteHeaderAction | null;
  /** Sticks to the top of its scroll container. Defaults to true. */
  sticky?: boolean;
  /** The element that scrolls, when it is not the window. The header turns solid once it scrolls. */
  scrollContainer?: RefObject<HTMLElement | null>;
  /** Pixels of scroll before the background turns solid. Defaults to 8. */
  scrollThreshold?: number;
  /** Accessible name of the navigation landmark. */
  label?: string;
  className?: string;
}

/**
 * A website header in three layouts. It sticks to the top and turns solid once the page scrolls, marks the current section
 * with an indicator that glides between links, opens springy mega menu panels whose content slides in from the side you
 * moved toward, and folds into a menu sheet on narrow containers.
 */
export const SiteHeader = forwardRef<HTMLElement, SiteHeaderProps>(function SiteHeader({
  variant = "mega",
  brand = { name: "Arsh" },
  items = [],
  current: currentProp,
  defaultCurrent,
  onCurrentChange,
  onNavigate,
  secondaryAction = { label: "Sign in" },
  primaryAction = { label: "Get Arsh" },
  sticky = true,
  scrollContainer,
  scrollThreshold = 8,
  label = "Main",
  className,
}, ref) {
  const { actionNode, brandNode, choose, clearTimers, closeMenu, closeTimer, current, expanded, hasPanels, hovered, id, menuButtonRef, menuOpen, onHeight, onNavKeyDown, onPanelKeyDown, onRegionPointerEnter, onRegionPointerLeave, onTriggerKeyDown, onTriggerPointerEnter, open, openItem, openPanel, panel, panelRef, reduced, scrolled, setExpanded, setHovered, setMenuOpen, setRefs, triggerRefs } = useSiteHeader1({ brand, currentProp, defaultCurrent, items, onCurrentChange, onNavigate, ref, scrollContainer, scrollThreshold, variant });

  return <SiteHeaderView {...{ AnimatePresence, ArrowRight, ChevronDown, Destination, Face, GLIDE, GROW, LEAVE_GRACE, LayoutGroup, Menu, SHRINK, X, actionNode, brandNode, choose, className, clearTimers, closeMenu, closeTimer, cn, current, enter, expanded, hasPanels, hovered, id, items, label, menuButtonRef, menuOpen, motion, motionTokens, onHeight, onNavKeyDown, onPanelKeyDown, onRegionPointerEnter, onRegionPointerLeave, onTriggerKeyDown, onTriggerPointerEnter, open, openItem, openPanel, panel, panelRef, primaryAction, reduced, scrolled, secondaryAction, setExpanded, setHovered, setMenuOpen, setRefs, standard, sticky, styles, triggerRefs, variant }} />;
});

SiteHeader.displayName = "SiteHeader";

export default SiteHeader;
