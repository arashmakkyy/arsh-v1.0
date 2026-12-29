import type { CSSProperties, ReactNode, RefObject } from "react";

/** One tab in the bar, or the separate round action beside it. */
export interface GlassTabBarItem {
  /** Unique value reported through `onValueChange`. */
  value: string;
  /**
   * Visible label and accessible name. The action shows only its icon
   * and uses the label as its name.
   */
  label: string;
  /** Icon rendered at 22px; lucide icons are sized automatically. */
  icon: ReactNode;
  /** Count shown as an accent badge on the icon. `0` or empty hides it. */
  badge?: number | string;
}

export interface GlassTabBarProps {
  /** Tabs with value, label, icon, and an optional badge. */
  items: GlassTabBarItem[];
  /**
   * Controlled active tab. A value that matches no tab, or the action,
   * hides the lens.
   */
  value?: string;
  /** Initial active tab when uncontrolled. Defaults to the first item. */
  defaultValue?: string;
  /** Called when a tab or the action is chosen by tap, drag, or keyboard. */
  onValueChange?: (value: string) => void;
  /**
   * A separate round glass tab beside the bar, such as search. It takes
   * part in selection and keyboard order like any tab.
   */
  action?: GlassTabBarItem;
  /** Controlled compact state. */
  compact?: boolean;
  /** Initial compact state when uncontrolled. */
  defaultCompact?: boolean;
  /** Called when the bar shrinks or grows. */
  onCompactChange?: (compact: boolean) => void;
  /** Scroll container to watch. Leave it out to watch the window. */
  scrollRef?: RefObject<HTMLElement | null>;
  /** Shrink on scroll down and grow on scroll up. */
  collapseOnScroll?: boolean;
  /** Accessible name of the navigation and its tab list. */
  label?: string;
  /**
   * Extra class on the nav. Position the bar here, usually fixed or
   * absolute at the bottom.
   */
  className?: string;
  /** Inline style on the nav. */
  style?: CSSProperties;
}
