import { motion, useReducedMotion } from "motion/react";
import { FileText, RotateCcw, TriangleAlert, X } from "lucide-react";
import { motionTokens, pickTransition } from "./motion";
import { fileKind, formatFileSize } from "./simulate";
import type { AgentBuilderLabels, AgentFile } from "./types";

export function FileRow({
  file,
  labels,
  onRemove,
  onRetry,
}: {
  file: AgentFile;
  labels: AgentBuilderLabels;
  onRemove: () => void;
  onRetry: () => void;
}) {
  const reduced = useReducedMotion();
  const status = file.status ?? "ready";
  const progress = Math.round((file.progress ?? 0) * 100);
  return (
    <motion.li
      layout={!reduced}
      initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className="overflow-hidden border-b border-border-subtle last:border-b-0"
    >
      <div className="flex h-[46px] items-center gap-3">
        <FileText size={16} aria-hidden="true" className="shrink-0 text-muted" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] leading-[18px] font-medium text-foreground">
            <bdi dir="ltr">{file.name}</bdi>
          </span>
          {status === "uploading" ? (
            <span className="flex items-center gap-2 text-xs leading-4 text-muted">
              <span
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={file.name}
                className="h-1 w-[72px] overflow-hidden rounded-full bg-surface-muted"
              >
                <span
                  className="block h-full rounded-full bg-accent transition-[width] duration-200"
                  style={{ width: `${progress}%` }}
                />
              </span>
              <span dir="ltr">{progress}%</span>
            </span>
          ) : status === "failed" ? (
            <span className="flex items-center gap-1 text-xs leading-4 text-danger">
              <TriangleAlert size={12} aria-hidden="true" />
              <span className="truncate">{file.error ?? "Upload failed"}</span>
            </span>
          ) : (
            <span className="block text-xs leading-4 text-muted">
              <bdi dir="ltr">
                {formatFileSize(file.size)} · {fileKind(file.name)}
              </bdi>
            </span>
          )}
        </span>
        {status === "failed" && (
          <button
            type="button"
            aria-label={labels.retryUpload(file.name)}
            onClick={onRetry}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[13px] text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          aria-label={labels.removeFile(file.name)}
          onClick={onRemove}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[13px] text-muted outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
    </motion.li>
  );
}
