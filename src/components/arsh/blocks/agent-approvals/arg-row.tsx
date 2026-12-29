import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AgentApprovalsLabels, ApprovalRequest } from "./types";

export function ArgRow({
  request,
  argKey,
  labels,
  value,
  edited,
  disabled,
  onEdit,
  onRestore,
}: {
  request: ApprovalRequest;
  argKey: string;
  labels: AgentApprovalsLabels;
  value: string;
  edited: boolean;
  disabled: boolean;
  onEdit: (key: string, value: string) => void;
  onRestore: (key: string) => void;
}) {
  const arg = request.args.find((a) => a.key === argKey)!;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const fieldRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const editable = arg.editable !== false && !disabled;

  useEffect(() => {
    if (editing && fieldRef.current) {
      fieldRef.current.focus();
      fieldRef.current.select();
    }
  }, [editing]);

  const close = (save: boolean) => {
    if (save) onEdit(arg.key, draft);
    setEditing(false);
    requestAnimationFrame(() => buttonRef.current?.focus());
  };

  const textClass = arg.mono ? "font-mono text-xs leading-5" : "text-[13px] leading-5";
  return (
    <div className="grid grid-cols-[92px_minmax(0,1fr)] items-start max-[440px]:grid-cols-1 max-[440px]:gap-0.5">
      <dt className="flex h-8 items-center ps-2 text-[13px] font-medium text-muted max-[440px]:h-auto max-[440px]:pt-1.5">
        {arg.label}
      </dt>
      <dd className="min-w-0">
        {editing ? (
          <span className="block px-1 py-0.5">
            {arg.multiline ? (
              <textarea
                ref={(el) => {
                  fieldRef.current = el;
                }}
                value={draft}
                rows={Math.min(5, Math.max(2, Math.ceil(draft.length / 64)))}
                aria-label={`${arg.label}. ${labels.editHint}`}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) close(true);
                  if (e.key === "Escape") close(false);
                }}
                onBlur={() => close(true)}
                className={`w-full resize-none rounded-lg border border-accent bg-surface px-2 py-1.5 text-foreground outline-none ${textClass}`}
              />
            ) : (
              <input
                ref={(el) => {
                  fieldRef.current = el;
                }}
                value={draft}
                aria-label={`${arg.label}. ${labels.editHint}`}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") close(true);
                  if (e.key === "Escape") close(false);
                }}
                onBlur={() => close(true)}
                className={`h-7 w-full rounded-lg border border-accent bg-surface px-2 text-foreground outline-none ${textClass}`}
              />
            )}
            <span className="sr-only">{labels.editHint}</span>
          </span>
        ) : editable ? (
          <span className="group flex min-h-8 items-center gap-1">
            <button
              ref={buttonRef}
              type="button"
              aria-label={`${arg.label}: ${value}. Edit${edited ? ` (${labels.edited})` : ""}`}
              onClick={() => {
                setDraft(value);
                setEditing(true);
              }}
              className={`min-w-0 flex-1 rounded-lg px-2 py-1.5 text-start text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent ${textClass}`}
            >
              <bdi dir="auto" className="whitespace-pre-wrap break-words">
                {value}
              </bdi>
              {edited ? <span className="sr-only"> ({labels.edited})</span> : null}
            </button>
            {edited ? (
              <button
                type="button"
                aria-label={`${labels.restore} ${arg.label}`}
                onClick={() => onRestore(arg.key)}
                className="shrink-0 rounded-full p-1 text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
              >
                <RotateCcw size={13} aria-hidden />
              </button>
            ) : null}
          </span>
        ) : (
          <span className={`block px-2 py-1.5 text-secondary ${textClass}`}>
            <bdi dir="auto" className="whitespace-pre-wrap break-words">
              {value}
            </bdi>
          </span>
        )}
      </dd>
    </div>
  );
}

