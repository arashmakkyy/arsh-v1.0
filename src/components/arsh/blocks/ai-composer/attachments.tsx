import { motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check, ClipboardPaste, FileText, X } from "lucide-react";
import { GitHubLogo, GoogleDriveLogo } from "./brand-icons";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import type { AiComposerLabels, ComposerAttachment } from "./types";

function SourceMark({ att }: { att: ComposerAttachment }) {
  if (att.thumbUrl) {
    return <img src={att.thumbUrl} alt="" className="size-8 shrink-0 rounded-[8px] object-cover" />;
  }
  if (att.source === "drive") return <GoogleDriveLogo size={18} />;
  if (att.source === "github") {
    return (
      <span className="inline-flex shrink-0 text-foreground [&_path]:fill-current" aria-hidden="true">
        <GitHubLogo size={18} />
      </span>
    );
  }
  if (att.source === "paste") return <ClipboardPaste size={18} aria-hidden="true" className="shrink-0 text-secondary" />;
  return <FileText size={18} aria-hidden="true" className="shrink-0 text-secondary" />;
}

function ProgressRing({ value }: { value: number }) {
  const r = 7;
  const c = 2 * Math.PI * r;
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="-rotate-90">
      <circle cx="9" cy="9" r={r} fill="none" strokeWidth="2" className="stroke-border-strong" />
      <circle
        cx="9" cy="9" r={r} fill="none" strokeWidth="2" strokeLinecap="round"
        className="stroke-accent transition-[stroke-dashoffset] duration-150"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))}
      />
    </svg>
  );
}

export function AttachmentRow({
  attachments,
  labels,
  onRemove,
}: {
  attachments: ComposerAttachment[];
  labels: AiComposerLabels;
  onRemove: (id: string) => void;
}) {
  const reduced = useReducedMotion();
  if (attachments.length === 0) return null;
  return (
    <div className="flex gap-2 overflow-x-auto px-1 pb-1 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {attachments.map(att => (
        <motion.div
          key={att.id}
          initial={reduced ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={pickTransition(reduced, motionTokens.spring.snappy)}
          className={cn(
            "flex max-w-[240px] shrink-0 items-center gap-2.5 rounded-[12px] border border-border-subtle bg-surface-muted py-2 pe-1.5 ps-3",
            att.status === "error" && "border-[color-mix(in_oklab,var(--danger)_40%,transparent)]",
          )}
        >
          <SourceMark att={att} />
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-medium leading-[17px] text-foreground">
              <bdi dir="auto">{att.name}</bdi>
            </span>
            <span
              className={cn(
                "block truncate text-[12px] leading-4",
                att.status === "error" ? "text-danger" : "text-muted",
              )}
            >
              {att.status === "error" ? att.error ?? att.detail : att.detail}
            </span>
          </span>
          {att.status === "uploading" ? (
            <span className="relative ms-1 inline-flex shrink-0">
              <ProgressRing value={att.progress} />
              <button
                type="button"
                aria-label={labels.cancelUpload(att.name)}
                onClick={() => onRemove(att.id)}
                className="absolute inset-0 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
              />
            </span>
          ) : att.status === "done" ? (
            <span className="ms-1 inline-flex size-[18px] shrink-0 items-center justify-center text-accent" aria-hidden="true">
              <Check size={15} />
            </span>
          ) : att.status === "error" ? (
            <span className="ms-1 inline-flex shrink-0 items-center gap-1">
              <AlertCircle size={15} aria-hidden="true" className="text-danger" />
              <button
                type="button"
                aria-label={labels.removeAttachment(att.name)}
                onClick={() => onRemove(att.id)}
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-muted outline-none transition-colors hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <X size={13} aria-hidden="true" />
              </button>
            </span>
          ) : (
            <button
              type="button"
              aria-label={labels.removeAttachment(att.name)}
              onClick={() => onRemove(att.id)}
              className="ms-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted outline-none transition-colors hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </motion.div>
      ))}
    </div>
  );
}
