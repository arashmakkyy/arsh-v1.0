import type { CSSProperties, ReactNode } from "react";

/** One row in a glass menu. */
export interface GlassMenuItem {
  /** Stable id passed to `onSelect`. */
  id: string;
  /** Row text. Also used for typeahead. */
  label: string;
  /** A 16px icon. It takes the accent color while the row is highlighted. */
  icon?: ReactNode;
  /** Shortcut hint at the inline end, such as "⌘D". Display only. */
  shortcut?: string;
  /** Makes the row a checkbox item with an accent check. Leave undefined for plain actions. */
  checked?: boolean;
  /** Uses the danger color for destructive actions. */
  danger?: boolean;
  /** Skipped by the keyboard and ignores clicks. */
  disabled?: boolean;
  /** Nested rows. The submenu slides in place with a back row, one level deep. */
  items?: GlassMenuItem[];
  /** Keeps the menu open after the row is chosen. Handy for checkable rows. */
  keepOpen?: boolean;
}

/** A group of rows, separated from neighbouring groups by a hairline. */
export interface GlassMenuGroup {
  id: string;
  /** Optional quiet heading above the rows. */
  label?: string;
  items: GlassMenuItem[];
}

export interface GlassMenuProps {
  /** Rows in groups: `{ id, label?, items }`. */
  groups: GlassMenuGroup[];
  /** Trigger content, usually a short label and a chevron or an icon. */
  children: ReactNode;
  /** Accessible name of the menu. */
  label?: string;
  /** Accessible name of the trigger when it only shows an icon. */
  triggerLabel?: string;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Called with the chosen row. Rows with `items` open their submenu instead. */
  onSelect?: (id: string, item: GlassMenuItem) => void;
  /** Which edge of the trigger the panel grows from. */
  align?: "start" | "end";
  /** Panel width in px, capped to the viewport. */
  width?: number;
  /** Extra class on the root. */
  className?: string;
  /** Inline styles on the root. */
  style?: CSSProperties;
}
