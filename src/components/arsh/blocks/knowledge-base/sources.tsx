import { useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { Upload } from "lucide-react";
import { cn } from "./cn";
import { SourceRow, STEPS } from "./source-row";
import type { KnowledgeSource } from "./types";

export function SourcesView({
  sources,
  onRetry,
  onRemove,
  onFiles,
}: {
  sources: KnowledgeSource[];
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
  onFiles: (files: File[]) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div>
      <div className="flex items-center border-b border-border-subtle px-5 pt-[14px] pb-[3px] @max-[560px]:hidden" aria-hidden="true">
        <span className="me-3 flex-1 text-xs leading-[17.4px] tracking-[-0.07px] text-muted">Source</span>
        <span className="flex gap-1">
          {STEPS.map((s) => (
            <span key={s.key} className="w-[39px] text-xs leading-[17.4px] tracking-[-0.07px] text-muted">
              {s.label}
            </span>
          ))}
        </span>
        <span className="w-[92px]" />
      </div>
      <ul>
        <AnimatePresence initial={false}>
          {sources.map((s) => (
            <SourceRow key={s.id} source={s} onRetry={onRetry} onRemove={onRemove} />
          ))}
        </AnimatePresence>
      </ul>
      <div className="px-5 pt-[9px] pb-[30px] @max-[560px]:px-4 @max-[560px]:pb-6">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            onFiles([...e.dataTransfer.files]);
          }}
          className={cn(
            "flex items-center gap-3 rounded-2xl border border-dashed px-4 py-[14px] transition-colors",
            dragging ? "border-accent bg-accent-subtle" : "border-border-strong",
          )}
        >
          <Upload size={18} className="shrink-0 text-muted" aria-hidden />
          <div className="min-w-0">
            <p className="flex h-8 items-center gap-1 text-[13px] leading-[18.85px] tracking-[-0.07px] text-secondary">
              <span dir="auto">Drop files or</span>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="h-8 rounded-[13px] border border-transparent px-3 text-[13px] font-medium tracking-normal text-secondary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
              >
                Browse
              </button>
            </p>
            <p dir="auto" className="mt-px text-xs leading-[17.4px] tracking-[-0.07px] text-muted">
              PDF, DOCX, Markdown or TXT. Demo files stay in your browser
            </p>
          </div>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".pdf,.docx,.md,.markdown,.txt"
            className="sr-only"
            aria-label="Upload files"
            onChange={(e) => {
              onFiles([...(e.target.files ?? [])]);
              e.target.value = "";
            }}
          />
        </div>
      </div>
    </div>
  );
}
