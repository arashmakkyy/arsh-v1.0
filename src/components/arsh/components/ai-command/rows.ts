import type { ReactNode } from "react";
import type { Range } from "./search";
import type { AiCommandAction, AiCommandItem } from "./types";

export type RowKind = "item" | "ask" | "question" | "action" | "retry";
export type ActionState = "idle" | "running" | "done" | "error";

export interface CommandRow {
  key: string;
  kind: RowKind;
  label: string;
  meta?: string;
  icon?: ReactNode;
  mark?: ReactNode;
  shortcut?: string;
  ranges?: Range[];
  item?: AiCommandItem;
  question?: string;
  action?: AiCommandAction;
  actionState?: ActionState;
}

export interface RowGroup {
  id: string;
  label?: string;
  rows: CommandRow[];
}

export function flattenRows(groups: RowGroup[]): CommandRow[] {
  return groups.flatMap((group) => group.rows);
}

export function questionKey(question: string): string {
  return `q:${question}`;
}

export function optionDomId(key: string): string {
  return key.replace(/[^a-zA-Z0-9_-]/g, "_");
}

/** Sum offsetTop up to `container`, so nested relative group wrappers are included. */
export function offsetWithin(node: HTMLElement, container: HTMLElement): number {
  let top = 0;
  let current: HTMLElement | null = node;
  while (current && current !== container) {
    top += current.offsetTop;
    current = current.offsetParent as HTMLElement | null;
  }
  return top;
}

/** Scroll the listbox (or its nearest scrolling ancestor) just enough to reveal the active row. */
export function revealOption(container: HTMLElement, row: HTMLElement, padding = 4): void {
  let scroller: HTMLElement | null = container;
  while (scroller && scroller.scrollHeight <= scroller.clientHeight + 1) {
    scroller = scroller.parentElement?.closest<HTMLElement>("[data-ai-command-scroll]") ?? null;
  }
  if (!scroller) return;
  const rowRect = row.getBoundingClientRect();
  const boxRect = scroller.getBoundingClientRect();
  const top = rowRect.top - boxRect.top + scroller.scrollTop;
  const bottom = top + rowRect.height;
  const viewTop = scroller.scrollTop;
  const viewBottom = viewTop + scroller.clientHeight;
  if (top - padding < viewTop) scroller.scrollTop = Math.max(0, top - padding);
  else if (bottom + padding > viewBottom) scroller.scrollTop = bottom + padding - scroller.clientHeight;
}
