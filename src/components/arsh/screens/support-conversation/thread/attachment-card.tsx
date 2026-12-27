"use client";

import { BookOpen, FileText, Paperclip } from "lucide-react";
import { supportLabels } from "../labels";
import { useSupport } from "../provider";
import type { SupportAttachment } from "../types";

const L = supportLabels;

/** Attachment rendered under a message: zoomable screenshot, help article or file. */
export function AttachmentCard({
  attachment,
  time,
  sharedBy,
}: {
  attachment: SupportAttachment;
  time: string;
  sharedBy: string;
}) {
  const { actions } = useSupport();

  if (attachment.kind === "screenshot") {
    return (
      <button
        type="button"
        onClick={() =>
          actions.openLightbox({ name: attachment.name, size: attachment.size, sharedBy, time })
        }
        aria-label={L.attachment.open(attachment.name)}
        className="inline-flex w-fit max-w-full min-w-0 cursor-zoom-in items-center gap-2 rounded-xl border border-border bg-surface-raised px-3 py-2 text-start text-accent outline-none transition-colors duration-150 hover:border-border-strong focus-visible:ring-2 focus-visible:ring-focus"
      >
        <Paperclip size={14} strokeWidth={1.8} aria-hidden="true" className="flex-none" />
        <span className="min-w-0 truncate text-sm font-medium leading-5">{attachment.name}</span>
        <span className="flex-none text-xs leading-4 text-muted tabular-nums">{attachment.size}</span>
      </button>
    );
  }

  if (attachment.kind === "article") {
    return (
      <div className="flex w-fit max-w-[340px] min-w-0 items-center gap-2.5 rounded-xl border border-border bg-surface-raised px-3 py-2.5 text-start">
        <BookOpen size={16} strokeWidth={1.7} aria-hidden="true" className="flex-none text-accent" />
        <span className="min-w-0 text-sm font-medium leading-5 text-foreground">{attachment.title}</span>
      </div>
    );
  }

  return (
    <div className="flex h-9 w-fit max-w-full min-w-0 items-center gap-2 rounded-xl border border-border bg-surface-raised px-3 text-start text-xs leading-4 text-secondary">
      <FileText size={14} strokeWidth={1.7} aria-hidden="true" className="flex-none text-muted" />
      <span className="min-w-0 truncate">{attachment.name}</span>
      <span className="flex-none text-muted tabular-nums">{attachment.size}</span>
    </div>
  );
}
