import type { CSSProperties, RefObject } from "react";

export interface TocProgressItem {
  /** Id of the heading element in the article. */
  id: string;
  label: string;
  /** 1, 2 or 3. Sets the lane the line bends into and the label indent. */
  level?: 1 | 2 | 3;
}

export interface TocProgressLabels {
  /** Template for the countdown beside the title. `{minutes}` is replaced. */
  minutesLeft: string;
  /** Shown beside the title once the article is read through. */
  finished: string;
}

export const DEFAULT_LABELS: TocProgressLabels = {
  minutesLeft: "{minutes} min left",
  finished: "Finished",
};

export interface TocProgressProps {
  /** Headings in document order. */
  items: TocProgressItem[];
  /**
   * The element that scrolls the article. Defaults to the nearest scrolling
   * ancestor of the first heading, or the page when there is none.
   */
  scrollContainer?: RefObject<HTMLElement | null> | HTMLElement | null;
  /**
   * Distance in px from the top of the scroll viewport at which a heading
   * counts as reached. Headings scroll to this line when chosen.
   */
  offset?: number;
  /**
   * The current heading, controlled. By default it follows the reading
   * position; the line keeps following the scroll either way.
   */
  activeId?: string;
  /** Called when the marker reaches a new heading. */
  onActiveChange?: (id: string) => void;
  /** Called when a heading in the list is chosen, before the article scrolls. */
  onNavigate?: (id: string) => void;
  /**
   * Reading time of the whole article in minutes. Defaults to an estimate
   * from the words in the scroll container at 230 words a minute.
   */
  readingTime?: number;
  /** Heading above the list and accessible name. Empty string hides it. */
  title?: string;
  /** Shows the minutes left beside the title, ending on Finished. */
  showTimeLeft?: boolean;
  /** Accessible name of the navigation when `title` is empty. */
  label?: string;
  /** UI strings for localization. */
  labels?: Partial<TocProgressLabels>;
  /** Class on the root. Set `--toc-accent` to recolor line and marker. */
  className?: string;
  style?: CSSProperties;
}
