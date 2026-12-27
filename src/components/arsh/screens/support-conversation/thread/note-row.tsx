"use client";

import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { supportLabels } from "../labels";
import type { SupportNoteItem } from "../types";
import { Avatar } from "../ui/avatar";

const L = supportLabels;
const MENTION_PATTERN = /(@[A-Z][a-z]+)/g;
const MENTION_CLASS = "rounded-lg bg-accent/10 px-0.5 font-medium text-accent";
const NOTE_BADGE_CLASS =
  "inline-flex h-5 items-center gap-1 rounded-full border border-[color-mix(in_oklab,var(--tone-amber)_28%,transparent)] bg-[color-mix(in_oklab,var(--tone-amber)_14%,transparent)] px-1.5 text-[11px] font-medium leading-none text-[color-mix(in_oklab,var(--tone-amber)_85%,var(--foreground))]";

function renderWithMentions(text: string): ReactNode[] {
  return text.split(MENTION_PATTERN).map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} className={MENTION_CLASS}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

interface NoteRowProps {
  item: SupportNoteItem;
  authorName: string;
  authorSrc?: string;
  isSelf: boolean;
}

/** Internal note card with amber badge, highlighted mentions and auto-pushed time. */
export function NoteRow({ item, authorName, authorSrc, isSelf }: NoteRowProps) {
  const displayName = isSelf ? L.thread.you : authorName;

  return (
    <div className="mt-3 flex items-start gap-2.5">
      <Avatar name={authorName} src={authorSrc} size={28} />
      <div className="w-fit min-w-0 max-w-[560px] rounded-xl bg-surface-muted px-4 py-3">
        <div className="mb-1 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs leading-4">
          <span className="font-medium text-foreground">{displayName}</span>
          <span className={NOTE_BADGE_CLASS}>
            <Info size={11} strokeWidth={1.9} aria-hidden="true" className="flex-none" />
            {L.thread.internalNote}
          </span>
          <span className="ms-auto text-muted tabular-nums">{item.time}</span>
        </div>
        <p className="whitespace-pre-line break-words text-sm leading-[1.5] text-foreground">
          {renderWithMentions(item.text)}
        </p>
      </div>
    </div>
  );
}
