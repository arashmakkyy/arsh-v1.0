"use client";

import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from "react";
import { Search } from "lucide-react";
import { ClaudeMark } from "./marks";
import { ModeToggle } from "./mode-toggle";
import { SwapIcon } from "./swap";
import type { AiCommandLabels, AiCommandMode } from "./types";

export interface HeaderProps {
  mode: AiCommandMode;
  query: string;
  inputRef: RefObject<HTMLInputElement | null>;
  inputId: string;
  listId: string;
  controlsList: boolean;
  activeId: string | undefined;
  placeholder: string;
  labels: AiCommandLabels;
  onQueryChange: (value: string) => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  onModeSelect: (mode: AiCommandMode) => void;
}

export function Header({
  mode,
  query,
  inputRef,
  inputId,
  listId,
  controlsList,
  activeId,
  placeholder,
  labels,
  onQueryChange,
  onKeyDown,
  onModeSelect,
}: HeaderProps) {
  return (
    <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border ps-5 pe-3">
      <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center text-muted">
        <SwapIcon iconKey={mode}>
          {mode === "search" ? (
            <Search className="size-4" strokeWidth={1.75} />
          ) : (
            <ClaudeMark className="size-4" />
          )}
        </SwapIcon>
      </span>
      <input
        ref={inputRef}
        id={inputId}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={controlsList}
        aria-controls={controlsList ? listId : undefined}
        aria-activedescendant={controlsList ? activeId : undefined}
        aria-label={mode === "ask" ? labels.ask : labels.searchInput}
        className="h-full min-w-0 flex-1 bg-transparent text-[15px] leading-[21px] tracking-[-0.01em] text-ellipsis text-foreground outline-none placeholder:text-muted placeholder:opacity-100 caret-[var(--accent)]"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      <ModeToggle mode={mode} labels={labels} onSelect={onModeSelect} />
    </div>
  );
}
