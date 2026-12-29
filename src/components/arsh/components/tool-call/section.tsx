import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ToolCallLabels } from "./types";

function CopyButton({
  text,
  label,
  labels,
  announce,
}: {
  text: string;
  label: string;
  labels: ToolCallLabels;
  announce: (msg: string) => void;
}) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
      announce(labels.copied);
    } catch {
      setState("failed");
      announce(labels.copyFailed);
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 1600);
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`${labels.copy} ${label}`}
      className="relative z-10 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
    >
      {state === "done" ? (
        <Check size={14} strokeWidth={1.5} aria-hidden />
      ) : (
        <Copy size={14} strokeWidth={1.5} aria-hidden />
      )}
      <span className="sr-only" role="status">
        {state === "done" ? labels.copied : state === "failed" ? labels.copyFailed : ""}
      </span>
    </button>
  );
}

export function Section({
  title,
  copyText,
  labels,
  announce,
  children,
}: {
  title: string;
  copyText?: string;
  labels: ToolCallLabels;
  announce: (msg: string) => void;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="flex h-6 items-center justify-between gap-2">
        <span className="text-[12px] leading-[17.4px] text-muted">
          <bdi>{title}</bdi>
        </span>
        {copyText !== undefined && (
          <CopyButton text={copyText} label={title} labels={labels} announce={announce} />
        )}
      </div>
      {children}
    </div>
  );
}

