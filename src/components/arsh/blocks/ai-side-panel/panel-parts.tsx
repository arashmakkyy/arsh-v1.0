import {
  ArrowUp,
  FileText,
  PanelRightClose,
  Square,
  TextCursorInput,
  Undo2,
  X,
} from "lucide-react";
import type { ReactNode, RefObject } from "react";
import { SmallButton } from "./change-card";
import { cn } from "./cn";
import type { SidePanelLabels } from "./labels";
import { MUTED } from "./page-view";
import type { PanelSelection } from "./types";

export function PanelHeader({
  name,
  model,
  mark,
  labels,
  selection,
  sheet,
  onClose,
  onClearSelection,
}: {
  name: string;
  model: string;
  mark: ReactNode;
  labels: SidePanelLabels;
  selection: PanelSelection | null;
  sheet: boolean;
  onClose: () => void;
  onClearSelection: () => void;
}) {
  return (
    <header className="shrink-0 border-b border-border-subtle pt-3 pe-3 pb-3 ps-4">
      <div className="flex h-[30px] items-center gap-2">
        <span className="flex min-w-0 items-center gap-[7px]">
          <span className="flex size-[15px] shrink-0 items-center justify-center">
            {mark}
          </span>
          <span className="text-[13px] leading-[1.45] font-medium text-foreground">
            {name}
          </span>
          <span
            className={cn(
              "truncate text-[12px] leading-[1.45]",
              MUTED,
            )}
          >
            {model}
          </span>
        </span>
        <button
          type="button"
          aria-label={labels.closeAssistant}
          title={labels.closeAssistant}
          onClick={onClose}
          className={cn(
            "ms-auto flex size-[30px] shrink-0 items-center justify-center outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus",
            sheet ? "rounded-xl" : "rounded-[10px]",
            MUTED,
          )}
        >
          {sheet ? (
            <X aria-hidden className="size-4" />
          ) : (
            <PanelRightClose aria-hidden className="size-4 rtl:-scale-x-100" />
          )}
        </button>
      </div>
      <ul aria-label={labels.contextLabel} className="mt-2 flex flex-wrap gap-1.5">
        <li
          className={cn(
            "flex h-6 items-center gap-[5px] rounded-full border border-border-strong/60 bg-surface-muted px-[9px] text-[12px] leading-4 font-medium text-secondary",
          )}
        >
          <FileText aria-hidden className="size-3" />
          {labels.thisPage}
        </li>
        {selection ? (
          <li
            title={selection.text}
            className="flex h-6 max-w-full items-center gap-[5px] rounded-full border border-accent/30 bg-[color-mix(in_oklab,var(--accent)_10%,transparent)] ps-[9px] pe-1 text-[12px] leading-4 font-medium text-accent"
          >
            <TextCursorInput aria-hidden className="size-3 shrink-0" />
            <span className="truncate">
              {labels.selectionChip(selection.label)}
            </span>
            <button
              type="button"
              aria-label={labels.selectionChip(selection.label)}
              onClick={onClearSelection}
              className="flex size-4 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <X aria-hidden className="size-3" />
            </button>
          </li>
        ) : null}
      </ul>
    </header>
  );
}

export function SuggestionChips({
  suggestions,
  onPick,
}: {
  suggestions: string[];
  onPick: (s: string) => void;
}) {
  if (!suggestions.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {suggestions.map((s) => (
        <SmallButton key={s} onClick={() => onPick(s)}>
          {s}
        </SmallButton>
      ))}
    </div>
  );
}

export function Composer({
  value,
  busy,
  sheet,
  labels,
  inputRef,
  onChange,
  onSubmit,
  onStop,
}: {
  value: string;
  busy: boolean;
  sheet: boolean;
  labels: SidePanelLabels;
  inputRef: RefObject<HTMLInputElement | null>;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onStop: () => void;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!busy) onSubmit();
      }}
      className={cn(
        "flex h-11 items-center gap-1.5 border border-border bg-surface ps-3.5 pe-1.5",
        sheet ? "rounded-xl" : "rounded-[14px]",
      )}
    >
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={labels.placeholder}
        aria-label={labels.messageAssistant}
        className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-foreground outline-none placeholder:text-[color-mix(in_oklab,var(--foreground)_58%,var(--background))]"
      />
      {busy ? (
        <button
          type="button"
          aria-label={labels.stop}
          title={labels.stop}
          onClick={onStop}
          className="flex h-8 w-[42px] shrink-0 items-center justify-center rounded-[13px] border border-accent bg-accent text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <Square aria-hidden className="size-3.5 fill-current" />
        </button>
      ) : (
        <button
          type="submit"
          aria-label={labels.send}
          title={labels.send}
          disabled={!value.trim()}
          className="flex h-8 w-[42px] shrink-0 items-center justify-center rounded-[13px] border border-accent bg-accent text-accent-foreground outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-45"
        >
          <ArrowUp aria-hidden className="size-4" />
        </button>
      )}
    </form>
  );
}

export function UndoPill({
  label,
  labels,
  pillRef,
  onUndo,
}: {
  label: string;
  labels: SidePanelLabels;
  pillRef: RefObject<HTMLButtonElement | null>;
  onUndo: () => void;
}) {
  return (
    <div className="flex h-8 items-center justify-center">
      <button
        ref={pillRef}
        type="button"
        aria-label={`${labels.undo}: ${labels.updated(label)}`}
        onClick={onUndo}
        className="flex h-8 items-center gap-2 rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] font-medium whitespace-nowrap text-foreground shadow-resting outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus"
      >
        <span className={cn("font-normal", MUTED)}>
          {labels.updated(label)}
        </span>
        <span aria-hidden className="h-4 w-px bg-border" />
        <Undo2 aria-hidden className="size-3.5 rtl:-scale-x-100" />
        {labels.undo}
      </button>
    </div>
  );
}
