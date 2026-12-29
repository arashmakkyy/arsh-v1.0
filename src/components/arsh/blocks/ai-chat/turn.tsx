import { memo, useEffect, useRef, useState } from "react";
import { AlertCircle, Check, ChevronLeft, ChevronRight, Copy, Paperclip, Pencil, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react";
import { Markdown } from "./markdown";
import { IconButton, Reasoning, ToolChip } from "./parts";
import type { AiChatLabels, AiChatMessage, ChatModel } from "./types";

export interface TurnSlot {
  id: string;
  role: "user" | "assistant";
  versions: AiChatMessage[];
  active: number;
}

function VersionSwitcher({ slot, labels, onPick }: { slot: TurnSlot; labels: AiChatLabels; onPick: (i: number) => void }) {
  if (slot.versions.length < 2) return null;
  return (
    <span role="group" aria-label={labels.version(slot.active + 1, slot.versions.length)} className="flex items-center gap-0.5 text-xs text-muted">
      <IconButton label={labels.previousVersion} onClick={() => onPick(Math.max(0, slot.active - 1))}>
        <ChevronLeft aria-hidden className="size-3.5 rtl:-scale-x-100" />
      </IconButton>
      <bdi dir="ltr">{slot.active + 1} / {slot.versions.length}</bdi>
      <IconButton label={labels.nextVersion} onClick={() => onPick(Math.min(slot.versions.length - 1, slot.active + 1))}>
        <ChevronRight aria-hidden className="size-3.5 rtl:-scale-x-100" />
      </IconButton>
    </span>
  );
}

export const Turn = memo(function Turn({
  slot,
  model,
  labels,
  busy,
  onEdit,
  onRetry,
  onFeedback,
  onVersion,
  announce,
}: {
  slot: TurnSlot;
  model: ChatModel;
  labels: AiChatLabels;
  busy: boolean;
  onEdit: (slotId: string, text: string) => void;
  onRetry: (slotId: string) => void;
  onFeedback: (message: AiChatMessage, value: "up" | "down" | null) => void;
  onVersion: (slotId: string, index: number) => void;
  announce: (text: string) => void;
}) {
  const msg = slot.versions[slot.active]!;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(msg.content);
  const [copied, setCopied] = useState(false);
  const editRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (editing) { editRef.current?.focus(); editRef.current?.select(); } }, [editing]);

  const copy = () => {
    void navigator.clipboard?.writeText(msg.content.replace(/\[(\d+)\]/g, "")).catch(() => undefined);
    setCopied(true);
    announce(labels.copied);
    setTimeout(() => setCopied(false), 1600);
  };
  const copyBtn = (
    <IconButton label={labels.copy} onClick={copy}>
      {copied ? <Check aria-hidden className="size-[15px]" /> : <Copy aria-hidden className="size-[15px]" />}
    </IconButton>
  );

  if (slot.role === "user") {
    return (
      <article className="group relative flex flex-col items-end" aria-label="You">
        {editing ? (
          <div className="w-full max-w-[560px] rounded-[20px] border border-border bg-surface p-3 shadow-resting">
            <textarea
              ref={editRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); setEditing(false); onEdit(slot.id, draft.trim()); }
                if (e.key === "Escape") setEditing(false);
              }}
              rows={3}
              className="w-full resize-none bg-transparent text-sm leading-6 text-foreground outline-none"
            />
            <div className="mt-2 flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(false)} className="h-8 rounded-full px-3 text-[13px] text-secondary outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus">
                {labels.cancel}
              </button>
              <button
                type="button"
                onClick={() => { setEditing(false); onEdit(slot.id, draft.trim()); }}
                className="h-8 rounded-full bg-accent px-3.5 text-[13px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-focus dark:bg-[oklch(from_var(--accent)_max(l,min(l+0.14,0.68))_c_h)]"
              >
                {labels.saveSend}
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-[min(72%,560px)] rounded-[20px] bg-surface-muted px-4 py-2.5 [&>div]:leading-[22px] max-[560px]:max-w-[84%]">
            {msg.attachments?.length ? (
              <div className="mb-1.5 flex flex-wrap gap-1.5">
                {msg.attachments.map((name) => (
                  <span key={name} className="flex items-center gap-1 rounded-lg bg-surface px-2 py-1 text-xs text-secondary">
                    <Paperclip aria-hidden className="size-3" />
                    <bdi dir="ltr" className="max-w-[160px] truncate">{name}</bdi>
                  </span>
                ))}
              </div>
            ) : null}
            <Markdown text={msg.content} labels={labels} />
          </div>
        )}
        {!editing ? (
          <div className="absolute end-0 top-full mt-1 flex items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
            <VersionSwitcher slot={slot} labels={labels} onPick={(i) => onVersion(slot.id, i)} />
            {copyBtn}
            <IconButton label={labels.edit} onClick={() => { setDraft(msg.content); setEditing(true); }}>
              <Pencil aria-hidden className="size-[15px]" />
            </IconButton>
          </div>
        ) : null}
      </article>
    );
  }

  const streaming = msg.status === "thinking" || msg.status === "streaming";
  return (
    <article className="group relative" aria-busy={streaming || undefined} aria-label={model.name}>
      <Reasoning mark={model.mark} reasoning={msg.reasoning} thoughtFor={msg.thoughtFor} thinking={msg.status === "thinking"} labels={labels} />
      {msg.tools?.length ? (
        <div className="mt-2.5 flex flex-col items-start gap-2">
          {msg.tools.map((tool) => (
            <ToolChip key={tool.id} tool={tool} />
          ))}
        </div>
      ) : null}
      {msg.content ? (
        <div className="mt-3">
          <Markdown text={msg.content} sources={msg.sources} labels={labels} />
        </div>
      ) : null}
      {msg.status === "stopped" ? <p className="mt-2 text-[13px] text-muted">{labels.stopped}</p> : null}
      {msg.status === "error" ? (
        <div className="mt-3 flex items-center gap-2 rounded-2xl border border-border-subtle bg-surface px-3.5 py-3 text-[13px] text-foreground">
          <AlertCircle aria-hidden className="size-4 shrink-0 text-danger" />
          <span className="min-w-0 flex-1">
            <strong className="font-medium">{labels.failed}</strong>
            {msg.error ? <span className="text-muted"> — {msg.error}</span> : null}
          </span>
          <button type="button" onClick={() => onRetry(slot.id)} className="h-8 shrink-0 rounded-full border border-border px-3 text-[13px] outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus">
            {labels.retry}
          </button>
        </div>
      ) : null}
      {!streaming && msg.status !== "error" ? (
        <div className="absolute start-0 top-full mt-1.5 flex items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
          {copyBtn}
          <IconButton label={labels.retry} onClick={() => !busy && onRetry(slot.id)}>
            <RotateCcw aria-hidden className="size-[15px]" />
          </IconButton>
          <IconButton label={labels.good} pressed={msg.feedback === "up"} onClick={() => onFeedback(msg, msg.feedback === "up" ? null : "up")}>
            <ThumbsUp aria-hidden className="size-[15px]" />
          </IconButton>
          <IconButton label={labels.bad} pressed={msg.feedback === "down"} onClick={() => onFeedback(msg, msg.feedback === "down" ? null : "down")}>
            <ThumbsDown aria-hidden className="size-[15px]" />
          </IconButton>
          <VersionSwitcher slot={slot} labels={labels} onPick={(i) => onVersion(slot.id, i)} />
        </div>
      ) : null}
    </article>
  );
});
