"use client";

import { Check, Link2, Plus, Search } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { KeyboardEvent, RefObject } from "react";
import {
  ACCENT_TEXT,
  HIGHLIGHT_BG,
  NamePlan,
  ShortcutKeys,
  WorkspaceTile,
} from "./parts";
import { fill } from "./types";
import type { TeamSwitcherLabels, Workspace } from "./types";

export interface ListViewProps {
  labels: TeamSwitcherLabels;
  uid: string;
  open: boolean;
  query: string;
  setQuery: (query: string) => void;
  highlight: string;
  setHighlight: (key: string) => void;
  highlightBox: { top: number; height: number };
  filtered: Workspace[];
  list: Workspace[];
  current: Workspace;
  mac: boolean;
  searchRef: RefObject<HTMLInputElement | null>;
  listboxRef: RefObject<HTMLDivElement | null>;
  scrollRef: RefObject<HTMLDivElement | null>;
  rowRefs: RefObject<Map<string, HTMLDivElement>>;
  measureHighlight: () => void;
  onSearchKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  switchTo: (workspace: Workspace) => Promise<void>;
  activate: (key: string) => void;
  rowId: (key: string) => string;
}

export function ListView(props: ListViewProps) {
  const {
    labels, uid, open, query, setQuery, highlight, setHighlight,
    highlightBox, filtered, list, current, mac, searchRef, listboxRef,
    scrollRef, rowRefs, measureHighlight, onSearchKeyDown, switchTo,
    activate, rowId,
  } = props;
  const reduce = useReducedMotion();
  return (
<div className="flex h-full flex-col">
  <div className="flex h-12 shrink-0 items-center gap-3 border-b border-border-subtle ps-3 pe-4">
    <span className="flex w-7 shrink-0 items-center justify-center">
      <Search
        className="size-4 text-muted"
        strokeWidth={1.5}
        aria-hidden
      />
    </span>
    <input
      ref={searchRef}
      role="combobox"
      aria-expanded={open}
      aria-controls={`team-switcher-${uid}-listbox`}
      aria-activedescendant={rowId(highlight)}
      aria-label={labels.searchPlaceholder}
      className="min-w-0 flex-1 bg-transparent text-[13px] leading-[18.85px] text-foreground outline-none placeholder:text-muted"
      placeholder={labels.searchPlaceholder}
      value={query}
      autoComplete="off"
      spellCheck={false}
      onChange={(event) => setQuery(event.target.value)}
      onKeyDown={onSearchKeyDown}
    />
  </div>
  <div
    ref={listboxRef}
    id={`team-switcher-${uid}-listbox`}
    role="listbox"
    aria-label={labels.listLabel}
    className="relative flex min-h-0 flex-1 flex-col"
  >
    <motion.div
      aria-hidden="true"
      className="absolute inset-x-1 z-0 rounded-[15px]"
      style={{ background: HIGHLIGHT_BG }}
      initial={false}
      animate={{
        top: highlightBox.top,
        height: highlightBox.height,
      }}
      transition={
        reduce
          ? { duration: 0 }
          : { type: "spring", visualDuration: 0.24, bounce: 0 }
      }
    />
    <div
      ref={scrollRef}
      role="group"
      aria-label={labels.workspacesLabel}
      className="min-h-0 flex-1 overflow-y-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      onScroll={measureHighlight}
    >
      {filtered.length === 0 ? (
        <div
          role="presentation"
          className="flex h-full flex-col items-center justify-center gap-1 px-6 text-center"
        >
          <span className="text-[13px] leading-5 text-secondary">
            <bdi dir="auto">
              {fill(labels.noMatch, { query: query.trim() })}
            </bdi>
          </span>
          <span className="text-xs leading-4 text-muted">
            <bdi dir="auto">{labels.pressEnterCreate}</bdi>
          </span>
        </div>
      ) : (
        filtered.map((workspace) => {
          const selected = workspace.id === current.id;
          const index = list.findIndex(
            (w) => w.id === workspace.id,
          );
          return (
            <div
              key={workspace.id}
              ref={(node) => {
                if (node) rowRefs.current.set(workspace.id, node);
                else rowRefs.current.delete(workspace.id);
              }}
              id={rowId(workspace.id)}
              role="option"
              aria-selected={selected}
              className="relative z-10 flex h-12 cursor-pointer items-center gap-3 rounded-[15px] px-2"
              onMouseEnter={() => setHighlight(workspace.id)}
              onClick={() => void switchTo(workspace)}
            >
              <WorkspaceTile workspace={workspace} size={28} />
              <NamePlan
                workspace={workspace}
                labels={labels}
                nameColor={selected ? ACCENT_TEXT : undefined}
              />
              {workspace.role ? (
                <span className="shrink-0 text-xs leading-4 text-secondary">
                  <bdi dir="auto">{workspace.role}</bdi>
                </span>
              ) : null}
              {selected ? (
                <span className="flex w-[44px] shrink-0 justify-end pe-0.5">
                  <Check
                    className="size-4"
                    style={{ color: ACCENT_TEXT }}
                    strokeWidth={1.5}
                    aria-hidden
                  />
                </span>
              ) : index < 9 ? (
                <ShortcutKeys index={index} mac={mac} />
              ) : null}
            </div>
          );
        })
      )}
    </div>
    <div
      role="group"
      aria-label={labels.actionsLabel}
      className="shrink-0 border-t border-border-subtle p-1"
    >
      {(
        [
          ["create", Plus, labels.createWorkspace],
          ["join", Link2, labels.joinWithInvite],
        ] as const
      ).map(([key, Icon, text]) => (
        <div
          key={key}
          ref={(node) => {
            if (node) rowRefs.current.set(key, node);
            else rowRefs.current.delete(key);
          }}
          id={rowId(key)}
          role="option"
          aria-selected={false}
          className={`relative z-10 flex h-10 cursor-pointer items-center gap-3 rounded-[15px] px-2 text-[13px] leading-5 ${highlight === key ? "text-foreground" : "text-secondary"}`}
          onMouseEnter={() => setHighlight(key)}
          onClick={() => activate(key)}
        >
          <span className="flex w-7 shrink-0 items-center justify-center">
            <Icon
              className="size-4"
              strokeWidth={1.5}
              aria-hidden
            />
          </span>
          <bdi dir="auto">{text}</bdi>
        </div>
      ))}
    </div>
  </div>
</div>
  );
}
