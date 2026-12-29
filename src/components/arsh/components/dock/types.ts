import type { ReactNode } from "react";

export interface DockItem {
  id: string;
  label: string;
  icon: ReactNode;
  /** Display-only key hint shown in the gliding label and accessible name. */
  shortcut?: string;
  /** Rolling count badge; leaves when it reaches 0. */
  badge?: number;
  /** Turns the entry into a group that grows a tray of members. */
  items?: DockItem[];
}

export interface DockProps {
  items: DockItem[];
  /** Id of the selected item or group member. */
  value?: string | null;
  onValueChange?: (id: string) => void;
  /** Enables drag to reorder and Alt + arrow keys. */
  onItemsChange?: (
    items: DockItem[],
    change: { type: "move"; id: string; index: number },
  ) => void;
  /** Accessible name of the toolbar. */
  label?: string;
  className?: string;
}
