"use client";

import { useCallback } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import type { CommandRow } from "./rows";

export interface CommandKeysOptions {
  rows: CommandRow[];
  activeKey: string | null;
  setActiveKey: (key: string | null) => void;
  isAsk: boolean;
  query: string;
  onChoose: (row: CommandRow) => void;
  onEnterAsk: () => void;
  onBackToSearch: () => void;
  onClearQuery: () => void;
  onClose?: () => void;
}

/** Keyboard map for the combobox input: arrows move, Enter chooses, Tab flips modes, Escape backs out. */
export function useCommandKeys({
  rows,
  activeKey,
  setActiveKey,
  isAsk,
  query,
  onChoose,
  onEnterAsk,
  onBackToSearch,
  onClearQuery,
  onClose,
}: CommandKeysOptions) {
  return useCallback(
    (event: ReactKeyboardEvent<HTMLInputElement>) => {
      const { key } = event;
      if (key === "ArrowDown" || key === "ArrowUp" || key === "Home" || key === "End") {
        if (!rows.length) return;
        event.preventDefault();
        const current = rows.findIndex((row) => row.key === activeKey);
        let next = current;
        if (key === "ArrowDown") next = current < 0 ? 0 : (current + 1) % rows.length;
        else if (key === "ArrowUp") next = current < 0 ? rows.length - 1 : (current - 1 + rows.length) % rows.length;
        else if (key === "Home") next = 0;
        else next = rows.length - 1;
        setActiveKey(rows[next]?.key ?? null);
      } else if (key === "Enter") {
        event.preventDefault();
        const row = rows.find((entry) => entry.key === activeKey) ?? rows[0];
        if (row) onChoose(row);
      } else if (key === "Tab") {
        if (event.shiftKey) return;
        event.preventDefault();
        if (isAsk) onBackToSearch();
        else onEnterAsk();
      } else if (key === "Escape") {
        event.preventDefault();
        if (isAsk) onBackToSearch();
        else if (query) onClearQuery();
        else onClose?.();
      }
    },
    [activeKey, isAsk, onBackToSearch, onChoose, onClearQuery, onClose, onEnterAsk, query, rows, setActiveKey],
  );
}
