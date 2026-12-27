"use client";

import { BookOpen, FileText, X } from "lucide-react";
import { supportLabels } from "../labels";
import { useSupport } from "../provider";

const L = supportLabels;

/** Staged files and help articles shown between the composer field and toolbar. */
export function AttachmentChips() {
  const { state, actions } = useSupport();
  if (state.attachments.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5 px-3 pb-1.5 pt-1">
      {state.attachments.map((item) => {
        const name = item.kind === "file" ? item.name : item.title;
        return (
          <span
            key={item.id}
            className="inline-flex h-[26px] max-w-[260px] min-w-0 items-center gap-1.5 rounded-lg border border-border bg-background ps-2 pe-[3px] text-xs leading-none text-secondary"
          >
            {item.kind === "file" ? (
              <FileText size={13} strokeWidth={1.7} aria-hidden="true" className="flex-none text-muted" />
            ) : (
              <BookOpen size={13} strokeWidth={1.7} aria-hidden="true" className="flex-none text-accent" />
            )}
            <span className="min-w-0 truncate">{name}</span>
            {item.kind === "file" ? (
              <span className="flex-none text-[11px] text-muted tabular-nums">{item.size}</span>
            ) : null}
            <button
              type="button"
              onClick={() => actions.removeAttachment(item.id)}
              aria-label={L.composer.removeAttachment(name)}
              className="grid size-[18px] flex-none cursor-pointer place-items-center rounded-lg text-muted outline-none transition-colors duration-150 hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus"
            >
              <X size={12} strokeWidth={2} aria-hidden="true" />
            </button>
          </span>
        );
      })}
    </div>
  );
}
