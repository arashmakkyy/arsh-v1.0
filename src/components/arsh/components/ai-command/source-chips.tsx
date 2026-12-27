"use client";

import { FileText } from "lucide-react";
import { cn } from "./cn";
import type { AiCommandLabels, AiCommandSource } from "./types";

export interface SourceChipsProps {
  sources: AiCommandSource[];
  activeSourceId: string | null;
  labels: AiCommandLabels;
  onHighlightSource: (id: string | null) => void;
  onSelectSource: (source: AiCommandSource) => void;
}

/** Numbered source chips. Hovering or focusing one highlights its inline citations. */
export function SourceChips({
  sources,
  activeSourceId,
  labels,
  onHighlightSource,
  onSelectSource,
}: SourceChipsProps) {
  return (
    <div role="list" aria-label={labels.sourcesLabel} className="flex min-h-10 flex-wrap items-center gap-2 ps-7 pb-3">
      {sources.map((source, index) => {
        const active = activeSourceId === source.id;
        const description = source.description ?? source.title;
        const accessible = labels.citationLabel(index + 1, description);
        return (
          <button
            key={source.id}
            type="button"
            role="listitem"
            title={description}
            aria-label={accessible}
            onMouseEnter={() => onHighlightSource(source.id)}
            onMouseLeave={() => onHighlightSource(null)}
            onFocus={() => onHighlightSource(source.id)}
            onBlur={() => onHighlightSource(null)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onSelectSource(source)}
            className={cn(
              "inline-flex h-7 max-w-[200px] cursor-pointer items-center gap-1.5 rounded-[10px] border bg-surface ps-2 pe-2.5 text-xs leading-[1.4] text-secondary outline-none transition-[border-color,background-color,color] duration-100 ease-standard hover:border-border hover:text-foreground active:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus",
              active
                ? "border-[color-mix(in_oklab,var(--accent)_45%,var(--border))] bg-[color-mix(in_oklab,var(--accent)_6%,var(--surface))] text-foreground"
                : "border-[var(--border-subtle)]",
            )}
          >
            <span className="min-w-2 text-center text-xs leading-[1.4] tabular-nums text-muted">{index + 1}</span>
            <span aria-hidden="true" className="grid size-3.5 shrink-0 place-items-center text-foreground [&>svg]:size-3.5">
              {source.mark ?? <FileText className="size-3.5" strokeWidth={1.75} />}
            </span>
            <span className="truncate">{source.title}</span>
          </button>
        );
      })}
    </div>
  );
}
