import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { ClaudeLogo } from "./brand-icons";
import { cn } from "./cn";
import type { SummaryPhase } from "./use-call";

interface Props {
  summary: string;
  words: string[];
  shown: number;
  phase: SummaryPhase;
  model: string;
  durationMin: number;
}

export function Summary(p: Props) {
  const [copied, setCopied] = useState(false);
  const streaming = p.phase === "thinking" || p.phase === "streaming" || p.phase === "waiting";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(p.summary);
    } catch {
      /* clipboard unavailable; still show the check briefly */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="border-t border-border-subtle px-6 py-4 @max-[460px]:px-4">
      <div className="flex h-7 items-center gap-2">
        <ClaudeLogo size={14} />
        <h3 className="text-[13px] leading-[14.3px] font-medium text-foreground">Summary</h3>
        <span className="text-xs leading-[13.2px] text-muted">
          <bdi dir="ltr">{p.model}</bdi>
        </span>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy summary"}
          className="ms-auto grid size-7 place-items-center rounded-lg text-secondary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        </button>
      </div>
      <div aria-busy={streaming} className="relative mt-3 min-h-5 text-[13px] leading-5 text-foreground">
        <p aria-hidden="true" className="invisible">
          {p.summary || "No summary yet."}
        </p>
        <p className="absolute inset-0" dir="auto">
          {p.phase === "thinking" || p.phase === "waiting" ? (
            <span aria-hidden="true" className="animate-pulse text-muted">
              Summarizing {p.durationMin} min call
            </span>
          ) : !p.summary ? (
            <span className="text-muted">No summary yet.</span>
          ) : (
            <span aria-hidden={p.phase !== "done"}>
              {p.words.slice(0, p.shown).join(" ")}
            </span>
          )}
        </p>
        {p.phase === "done" && p.summary ? <span className="sr-only">{p.summary}</span> : null}
      </div>
      <span className={cn("sr-only")} role="status">
        {copied ? "Summary copied" : ""}
      </span>
    </div>
  );
}
