"use client";

import { useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { motionTokens } from "./motion";

export interface TreeTableRow<T> {
  id: string;
  data: T;
  /** Nested rows. Leave undefined and set hasChildren to load them on first expand with loadChildren. */
  children?: TreeTableRow<T>[];
  /** Marks a row whose children are not loaded yet. */
  hasChildren?: boolean;
}

export interface TreeTableCellContext<T> {
  row: TreeTableRow<T>;
  /** One for top level rows. */
  depth: number;
  expanded: boolean;
}

export interface TreeTableColumn<T> {
  id: string;
  header: string;
  cell: (data: T, context: TreeTableCellContext<T>) => ReactNode;
  /** Makes the column sortable. Siblings are sorted within their parent, so the hierarchy never breaks. */
  sortValue?: (data: T) => string | number;
  /** A grid track, such as "120px" or "minmax(0, 2fr)". Defaults to "minmax(0, 1fr)". */
  width?: string;
  align?: "start" | "end";
  /** Hides the column while the table is narrower than this many px. */
  hideBelow?: number;
}

export interface TreeTableSort { columnId: string; direction: "ascending" | "descending" }

export type Line =
  | { kind: "row"; key: string; row: TreeTableRow<unknown>; depth: number; parentId: string | null; ancestors: string[]; position: number; size: number; expandable: boolean; expanded: boolean }
  | { kind: "loading" | "error"; key: string; parentId: string; depth: number; ancestors: string[]; position: number; size: number };

export const ROW = 44, INDENT = 20, CHEVRON = 24;

export const { spring, duration, ease } = motionTokens;

export const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(" ");

export const subscribe = () => () => {};

export function useReducedFlag() {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  return !!useReducedMotion() && hydrated;
}

export function useControllable<V>(value: V | undefined, initial: V, onChange?: (next: V) => void) {
  const [inner, setInner] = useState(initial);
  const current = value !== undefined ? value : inner;
  const set = (next: V) => { if (value === undefined) setInner(next); onChange?.(next); };
  return [current, set] as const;
}

/** Ids of every expandable row whose children are known, for expand all. */
export function collectExpandableIds<T>(rows: TreeTableRow<T>[], loaded?: Record<string, TreeTableRow<T>[]>): string[] {
  return rows.flatMap(row => {
    const kids = row.children ?? loaded?.[row.id];
    return kids?.length ? [row.id, ...collectExpandableIds(kids, loaded)] : [];
  });
}
