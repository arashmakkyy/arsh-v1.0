import { useEffect, useRef, useState } from "react";
import { ArrowUp, Paperclip, Square, X } from "lucide-react";
import type { AiChatLabels } from "./types";

export function Composer({
  placeholder,
  labels,
  busy,
  onSend,
  onStop,
  onType,
}: {
  placeholder: string;
  labels: AiChatLabels;
  busy: boolean;
  onSend: (text: string, attachments: string[]) => void;
  onStop: () => void;
  onType: () => void;
}) {
  const [value, setValue] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const ref = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const send = () => {
    const text = value.trim();
    if (!text && !files.length) return;
    onSend(text, files);
    setValue("");
    setFiles([]);
  };

  return (
    <div className="rounded-[24px] border border-border bg-surface p-2 shadow-resting transition-colors focus-within:border-border-strong">
      {files.length ? (
        <div className="flex flex-wrap gap-1.5 px-1.5 pb-2 pt-0.5">
          {files.map((name) => (
            <span key={name} className="flex items-center gap-1.5 rounded-lg bg-surface-muted py-1 pe-1 ps-2 text-xs text-secondary">
              <Paperclip aria-hidden className="size-3" />
              <bdi dir="ltr" className="max-w-[180px] truncate">{name}</bdi>
              <button
                type="button"
                aria-label={`Remove ${name}`}
                onClick={() => setFiles((f) => f.filter((x) => x !== name))}
                className="flex size-4 items-center justify-center rounded outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus"
              >
                <X aria-hidden className="size-3" />
              </button>
            </span>
          ))}
        </div>
      ) : null}
      <div className="flex items-end gap-1.5">
        <input
          ref={fileRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            const names = [...(e.target.files ?? [])].map((f) => f.name);
            setFiles((f) => [...new Set([...f, ...names])]);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          aria-label={labels.attach}
          title={labels.attach}
          onClick={() => fileRef.current?.click()}
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus"
        >
          <Paperclip aria-hidden className="size-[17px]" />
        </button>
        <textarea
          ref={ref}
          value={value}
          rows={1}
          placeholder={placeholder}
          aria-label={placeholder}
          onChange={(e) => { setValue(e.target.value); onType(); }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!busy) send(); }
            if (e.key === "Escape" && busy) onStop();
          }}
          className="max-h-40 min-w-0 flex-1 resize-none bg-transparent px-1 py-2 text-sm leading-5 text-foreground outline-none placeholder:text-muted"
        />
        {busy ? (
          <button
            type="button"
            aria-label={labels.stop}
            title={labels.stop}
            onClick={onStop}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-white outline-none focus-visible:ring-2 focus-visible:ring-focus dark:bg-[oklch(from_var(--accent)_max(l,min(l+0.14,0.68))_c_h)]"
          >
            <Square aria-hidden className="size-3.5 fill-current" />
          </button>
        ) : (
          <button
            type="button"
            aria-label={labels.send}
            title={labels.send}
            onClick={send}
            className={`flex size-9 shrink-0 items-center justify-center rounded-full text-white outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-focus ${
              value.trim() || files.length
                ? "bg-accent dark:bg-[oklch(from_var(--accent)_max(l,min(l+0.14,0.68))_c_h)]"
                : "bg-[color-mix(in_oklab,var(--accent)_45%,transparent)]"
            }`}
          >
            <ArrowUp aria-hidden className="size-[17px]" />
          </button>
        )}
      </div>
    </div>
  );
}
