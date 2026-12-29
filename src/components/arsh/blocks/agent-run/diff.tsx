import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { DiffStat, GhostButton, PrimaryButton } from "./parts";
import type { AgentRunLabels, ProposedChange } from "./types";

const fileCounts = (change: ProposedChange, i: number) => {
  const lines = change.files[i]?.lines ?? [];
  return {
    additions: lines.filter((l) => l.type === "add").length,
    deletions: lines.filter((l) => l.type === "del").length,
  };
};

const baseName = (path: string) => path.split("/").pop() ?? path;

export function ChangeDiff({
  change,
  labels,
  waiting,
  onApprove,
  onReject,
}: {
  change: ProposedChange;
  labels: AgentRunLabels;
  waiting: boolean;
  onApprove?: (change: ProposedChange) => void;
  onReject?: (change: ProposedChange, reason: string) => void;
}) {
  const [tab, setTab] = useState(0);
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rejectRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();

  const onTabKey = (e: React.KeyboardEvent) => {
    const n = change.files.length;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (tab + 1) % n;
    if (e.key === "ArrowLeft") next = (tab - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next != null) {
      e.preventDefault();
      setTab(next);
      tabRefs.current[next]?.focus();
    }
  };

  const openReject = () => {
    setRejecting(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  };
  const cancelReject = () => {
    setRejecting(false);
    setNote("");
    requestAnimationFrame(() => rejectRef.current?.focus());
  };
  const sendBack = () => {
    if (!note.trim()) return;
    onReject?.(change, note.trim());
  };

  return (
    <div>
      <p className="text-[13px] leading-[19px] text-secondary" dir="auto">
        {change.summary}
      </p>
      <div className="mt-2.5 overflow-hidden rounded-lg border border-border bg-surface">
        <div
          role="tablist"
          aria-label={change.summary}
          className="flex items-center gap-1 overflow-x-auto p-1.5"
          onKeyDown={onTabKey}
        >
          {change.files.map((file, i) => (
            <button
              key={file.path}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`${change.id}-tab-${i}`}
              aria-selected={tab === i}
              aria-controls={`${change.id}-panel-${i}`}
              tabIndex={tab === i ? 0 : -1}
              title={file.path}
              onClick={() => setTab(i)}
              className={cn(
                "inline-flex h-[31px] shrink-0 items-center gap-2 rounded-lg px-2.5 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                tab === i
                  ? "bg-[color-mix(in_oklab,var(--accent)_10%,transparent)] text-accent"
                  : "text-secondary hover:bg-surface-muted",
              )}
            >
              <bdi dir="ltr">{baseName(file.path)}</bdi>
              <span className="hidden min-[520px]:inline-flex">
                <DiffStat {...fileCounts(change, i)} labels={labels} />
              </span>
            </button>
          ))}
        </div>
        <div className="grid border-t border-border-subtle">
          {change.files.map((file, i) => (
            <div
              key={file.path}
              role="tabpanel"
              id={`${change.id}-panel-${i}`}
              aria-labelledby={`${change.id}-tab-${i}`}
              aria-label={file.path}
              inert={tab !== i}
              className={cn(
                "col-start-1 row-start-1 max-h-[268px] overflow-auto py-1.5 transition-opacity duration-150 max-[519px]:max-h-[262px]",
                tab === i ? "opacity-100" : "pointer-events-none opacity-0",
              )}
              tabIndex={tab === i ? 0 : -1}
            >
              <div dir="ltr" className="min-w-max font-mono text-xs leading-5 max-[519px]:min-w-0">
                {file.lines.map((line, li) => (
                  <div
                    key={li}
                    className={cn(
                      "flex",
                      line.type === "add" &&
                        "bg-[color-mix(in_oklab,var(--tone-green)_13%,transparent)]",
                      line.type === "del" &&
                        "bg-[color-mix(in_oklab,var(--tone-rose)_13%,transparent)]",
                    )}
                  >
                    <span className="w-[34px] shrink-0 pe-2 text-end text-muted tabular-nums select-none">
                      {line.type === "del" ? line.old : line.new}
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        "w-[17px] shrink-0 select-none",
                        line.type === "add" && "text-[var(--tone-green)]",
                        line.type === "del" && "text-[var(--tone-rose)]",
                      )}
                    >
                      {line.type === "add" ? "+" : line.type === "del" ? "−" : ""}
                    </span>
                    <code className="pe-4 whitespace-pre text-foreground max-[519px]:whitespace-pre-wrap">
                      {line.type !== "ctx" && (
                        <span className="sr-only">
                          {line.type === "add" ? labels.added : labels.removed}:{" "}
                        </span>
                      )}
                      {line.text || " "}
                    </code>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        {waiting && (
          <div className="border-t border-border-subtle">
            <AnimatePresence mode="wait" initial={false}>
              {rejecting ? (
                <motion.div
                  key="note"
                  initial={reduced ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -4 }}
                  transition={pickTransition(reduced, motionTokens.spring.smooth)}
                  className="px-3.5 py-3"
                >
                  <label
                    htmlFor={`${change.id}-note`}
                    className="text-[13px] leading-5 font-medium text-foreground"
                  >
                    {labels.whatShouldChange}
                  </label>
                  <input
                    ref={inputRef}
                    id={`${change.id}-note`}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") sendBack();
                      if (e.key === "Escape") cancelReject();
                    }}
                    placeholder={labels.notePlaceholder}
                    className="mt-2 h-9 w-full rounded-[10px] border border-border bg-surface px-3 text-[13px] text-foreground outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/30"
                  />
                  <div className="mt-2.5 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={cancelReject}
                      className="h-8 rounded-[13px] px-3 text-[13px] font-medium text-secondary outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50"
                    >
                      {labels.cancel}
                    </button>
                    <PrimaryButton onClick={sendBack} disabled={!note.trim()}>
                      {labels.sendBack}
                    </PrimaryButton>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="decide"
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduced ? undefined : { opacity: 0 }}
                  transition={pickTransition(reduced, motionTokens.reduced.fade)}
                  className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 ps-3.5 pe-2.5"
                >
                  <p className="me-auto text-[13px] leading-5 text-muted" dir="auto">
                    {labels.nothingWritten}
                  </p>
                  <div className="flex gap-2 max-[519px]:w-full">
                    <GhostButton
                      ref={rejectRef}
                      onClick={openReject}
                      className="max-[519px]:flex-1"
                    >
                      {labels.reject}
                    </GhostButton>
                    <PrimaryButton
                      onClick={() => onApprove?.(change)}
                      className="max-[519px]:flex-1"
                    >
                      {labels.approve}
                    </PrimaryButton>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
