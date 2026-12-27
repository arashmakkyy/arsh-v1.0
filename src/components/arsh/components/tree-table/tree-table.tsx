"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode, Ref } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, ChevronRight, ChevronsDownUp, ChevronsUpDown, LoaderCircle, RotateCw } from "lucide-react";
import { Checkbox } from "../checkbox";
import styles from "./tree-table.classes";
import { cn } from "./cn";
import { TreeTableView } from "./tree-table-view";
import { CHEVRON, INDENT, ROW, cx, duration, spring, useControllable, useReducedFlag } from "./tree-table-helpers";
import type { TreeTableColumn, TreeTableRow, TreeTableSort } from "./tree-table-helpers";
import { useTreeTable1 } from "./tree-table-hook";

export { collectExpandableIds } from "./tree-table-helpers";
export type { TreeTableCellContext, TreeTableColumn, TreeTableRow, TreeTableSort } from "./tree-table-helpers";

/**
 * A table whose rows nest. Rows expand and collapse on a spring with indent guides, parents carry tri-state checkboxes,
 * sorting reorders siblings without breaking the hierarchy, and children can load on first expand. The first column
 * holds the tree. Keyboard follows the treegrid pattern: arrows move and expand, Space selects, Enter activates, * expands siblings.
 */
export interface TreeTableProps<T> {
  rows: TreeTableRow<T>[];
  columns: TreeTableColumn<T>[];
  /** Accessible name of the table. */
  label: string;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  /** Adds a checkbox column. Checking a parent checks everything under it. */
  selectable?: boolean;
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  sort?: TreeTableSort | null;
  defaultSort?: TreeTableSort | null;
  onSortChange?: (sort: TreeTableSort | null) => void;
  /** Loads the children of a row with hasChildren the first time it expands. A rejected promise shows a retry row. */
  loadChildren?: (row: TreeTableRow<T>) => Promise<TreeTableRow<T>[]>;
  /** Names a row for its checkbox, such as the file or team name. */
  rowLabel?: (data: T) => string;
  /** Called when a row without children is clicked or gets Enter. Parent rows toggle instead. */
  onRowActivate?: (row: TreeTableRow<T>) => void;
  /** Caps the height; the header stays pinned while the body scrolls. */
  maxHeight?: number | string;
  emptyState?: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

export function TreeTable<T>({
  rows, columns, label, expanded: expandedProp, defaultExpanded = [], onExpandedChange, selectable = false,
  selected: selectedProp, defaultSelected = [], onSelectedChange, sort: sortProp, defaultSort = null, onSortChange,
  loadChildren, rowLabel, onRowActivate, maxHeight, emptyState, className, ref,
}: TreeTableProps<T>) {
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, "");
  const reduced = useReducedFlag();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const [expandedList, setExpandedList] = useControllable(expandedProp, defaultExpanded, onExpandedChange);
  const [selectedList, setSelectedList] = useControllable(selectedProp, defaultSelected, onSelectedChange);
  const [sort, setSort] = useControllable<TreeTableSort | null>(sortProp, defaultSort, onSortChange);
  const [loaded, setLoaded] = useState<Record<string, TreeTableRow<T>[]>>({});
  const [status, setStatus] = useState<Record<string, "loading" | "error">>({});
  const [arrived, setArrived] = useState<{ ids: string[]; at: string[] | null }>({ ids: [], at: null });
  const [focusId, setFocusId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [width, setWidth] = useState<number | null>(null);
  const [live, setLive] = useState("");
  const expanded = useMemo(() => new Set(expandedList), [expandedList]);
  const selected = useMemo(() => new Set(selectedList), [selectedList]);

  const kidsOf = (row: TreeTableRow<T>) => row.children ?? loaded[row.id];
  const canExpand = (row: TreeTableRow<T>) => !!kidsOf(row)?.length || (!!row.hasChildren && !!loadChildren && !kidsOf(row));

  useLayoutEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setWidth(node.offsetWidth));
    observer.observe(node);
    setWidth(node.offsetWidth);
    return () => observer.disconnect();
  }, []);

  const shown = columns.filter(column => width === null || !column.hideBelow || width >= column.hideBelow);
  const template = cn(selectable ? "44px" : "", ...shown.map(column => column.width ?? "minmax(0, 1fr)"));

  // Siblings sort inside their parent, so a sorted tree still reads top down.
  const sortColumn = sort ? columns.find(column => column.id === sort.columnId && column.sortValue) : undefined;
  const order = (list: TreeTableRow<T>[]) => {
    if (!sortColumn?.sortValue || !sort) return list;
    const value = sortColumn.sortValue, sign = sort.direction === "ascending" ? 1 : -1;
    return [...list].sort((a, b) => {
      const x = value(a.data), y = value(b.data);
      return sign * (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "en-US", { numeric: true }));
    });
  };

  // Every row in view, plus a loading or retry line under a parent that is still fetching.
  const { activeBranch, allOn, byId, cycleSort, everyOpen, exit, expandable, fade, fetchChildren, handoff, lines, mixed, onRowKey, pendingVariants, rowLines, setOpen, someOn, sortKey, tabId, toggleAll, toggleEverything, toggleSelect } = useTreeTable1<T>({ arrived, canExpand, expanded, expandedList, focusId, hoverId, kidsOf, loadChildren, loaded, onRowActivate, order, reduced, rootRef, rowRefs, rows, selectable, selected, setArrived, setExpandedList, setFocusId, setLive, setLoaded, setSelectedList, setSort, setStatus, sort, status });
  const style = { "--tt-columns": template, "--tt-row": `${ROW}px`, "--tt-indent": `${INDENT}px`, "--tt-chevron": `${CHEVRON}px`, "--tt-max": maxHeight === undefined ? "none" : typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight } as CSSProperties;
  const [treeColumn, ...restColumns] = shown;

  const guides = (ancestors: string[], depth: number) => ancestors.slice(0, depth - 1).map((id, level) =>
    <span key={id} className={styles.guide} data-active={id === activeBranch || undefined} style={{ left: level * INDENT + CHEVRON / 2 }} aria-hidden="true" />);

  return <TreeTableView<T> {...{ AnimatePresence, ArrowUp, Checkbox, ChevronRight, ChevronsDownUp, ChevronsUpDown, INDENT, LoaderCircle, ROW, RotateCw, allOn, byId, className, cx, cycleSort, duration, emptyState, everyOpen, exit, expandable, fade, fetchChildren, guides, handoff, label, lines, live, mixed, motion, onRowActivate, onRowKey, pendingVariants, reduced, ref, restColumns, rootRef, rowLabel, rowLines, rowRefs, selectable, selected, setFocusId, setHoverId, setOpen, shown, someOn, sort, sortKey, spring, status, style, styles, tabId, toggleAll, toggleEverything, toggleSelect, treeColumn, uid }} />;
}

export default TreeTable;

