import type { CSSProperties } from "react";

/** One share of the bar. Segments are matched by `id` when the data changes. */
export interface SplitSegment {
  /** Stable identity across data changes, so switching periods reflows in place. */
  id: string;
  /** Short category name, shown inside the segment, in the outside lane and in the legend. */
  label: string;
  /** Absolute figure; the share is this value over the total of the visible segments. Zero and negative values are left out. */
  value: number;
  /** Any CSS color. Defaults to the shared series palette, then two neutrals for catch-all shares. */
  color?: string;
}

/** Overridable strings for localization. */
export interface SplitBarLabels {
  /** Accessible name of the legend list, given the chart title. */
  legendLabel: (title: string) => string;
  /** Word shown in the legend for a switched-off segment. */
  off: string;
  /** Suffix in a legend item's accessible name when its segment is switched off. */
  hiddenSuffix: string;
  /** Announcement when a segment is switched off. */
  hiddenAnnouncement: (label: string) => string;
  /** Announcement when a segment is switched back on. */
  shownAnnouncement: (label: string) => string;
  /** Announcement when the last visible segment refuses to switch off. */
  lastVisibleAnnouncement: (label: string) => string;
  /** Announcement naming the highlighted segment, its share and its value. */
  segmentAnnouncement: (label: string, share: string, value: string) => string;
  /** How-to-read hint appended to the bar's accessible name. */
  readHint: string;
}

export const DEFAULT_LABELS: SplitBarLabels = {
  legendLabel: (title) => `${title} segments`,
  off: "Off",
  hiddenSuffix: "hidden",
  hiddenAnnouncement: (label) => `${label} hidden.`,
  shownAnnouncement: (label) => `${label} shown.`,
  lastVisibleAnnouncement: (label) =>
    `${label} is the only visible segment and cannot be hidden.`,
  segmentAnnouncement: (label, share, value) => `${label}, ${share}, ${value}.`,
  readHint: "Use the arrow keys to read each share.",
};

export interface SplitBarProps {
  /** The shares in display order: { id, label, value, color? }. */
  segments: readonly SplitSegment[];
  /** Heading above the bar and the accessible name unless `label` is set. */
  title?: string;
  /** One line under the title. */
  description?: string;
  /** Number format for values in the readout, such as currency for a budget. Shares always read as percentages with one decimal. */
  format?: Intl.NumberFormatOptions;
  /** Word after values in the readout, such as sessions. */
  unit?: string;
  /** Label of the readout when nothing is highlighted. */
  totalLabel?: string;
  /** Ids of segments that are switched off (controlled). */
  hidden?: readonly string[];
  /** Ids switched off at first (uncontrolled). */
  defaultHidden?: readonly string[];
  /** Called with the new list when the legend or the keyboard switches a segment. */
  onHiddenChange?: (hidden: string[]) => void;
  /** Show the legend. Each item toggles its segment and highlights it on hover. */
  legend?: boolean;
  /** Formatting locale. Fixed by default so server and client render the same digits. */
  locale?: string;
  /** Accessible name. Defaults to the title. */
  label?: string;
  /** Overridable strings for localization. */
  labels?: Partial<SplitBarLabels>;
  className?: string;
  style?: CSSProperties;
}
