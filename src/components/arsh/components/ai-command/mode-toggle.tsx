"use client";

import { cn } from "./cn";
import type { AiCommandLabels, AiCommandMode } from "./types";

export interface ModeToggleProps {
  mode: AiCommandMode;
  labels: AiCommandLabels;
  onSelect: (mode: AiCommandMode) => void;
}

const OPTIONS: AiCommandMode[] = ["search", "ask"];

/** Text-only Search / Ask AI switch with a sliding surface pill. */
export function ModeToggle({ mode, labels, onSelect }: ModeToggleProps) {
  return (
    <div
      role="group"
      aria-label={labels.modeGroup}
      data-mode={mode}
      className="relative grid shrink-0 grid-cols-2 rounded-[14px] bg-surface-muted p-0.5"
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute start-0.5 top-0.5 bottom-0.5 w-[calc(50%-2px)] rounded-[12px] bg-surface [box-shadow:0_0_0_1px_var(--border-subtle),var(--shadow-resting)] transition-[transform] duration-200 ease-standard motion-reduce:transition-none",
          mode === "ask" ? "[transform:translateX(100%)] rtl:[transform:translateX(-100%)]" : "[transform:translateX(0)]",
        )}
      />
      {OPTIONS.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={mode === value}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onSelect(value)}
          className="relative z-10 h-7 cursor-pointer whitespace-nowrap rounded-[12px] bg-transparent px-3 text-xs font-normal leading-[1.4] text-muted outline-none transition-[color] duration-150 ease-standard aria-[pressed=false]:hover:text-secondary focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset aria-pressed:text-foreground motion-reduce:transition-none [@container(max-width:400px)]:px-2.5"
        >
          {value === "search" ? labels.search : labels.ask}
        </button>
      ))}
    </div>
  );
}
