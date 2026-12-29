import { useMemo, useRef } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { ClaudeLogo } from "../../lib/brand-icons";
import { buildRows } from "./build-rows";
import { Footer } from "./footer";
import { LineRow, ReviewBar } from "./rows";
import { normalizeHunks, SAMPLE_CODE, SAMPLE_HUNKS } from "./data";
import { DEFAULT_LABELS, type CodeSuggestionProps } from "./types";
import { useSuggestion } from "./use-suggestion";

export function CodeSuggestion(props: CodeSuggestionProps) {
  const {
    instruction = "Add retry with backoff",
    fileName = "fetch-invoice.ts",
    error = "The model stopped responding. Nothing was changed.",
    autoPlay = true,
    shortcuts = true,
    maxCodeHeight = 420,
    className,
    style,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const simulated = props.hunks === undefined;
  const code = props.code ?? SAMPLE_CODE;
  const filePath = props.filePath ?? (simulated ? "src/billing" : undefined);
  const model = props.model === undefined ? { name: "Claude Sonnet 5.5" } : props.model;
  const reduced = useReducedMotion();
  const lines = useMemo(() => code.split("\n"), [code]);
  const hunks = useMemo(
    () => normalizeHunks(props.hunks ?? SAMPLE_HUNKS, lines.length),
    [props.hunks, lines.length],
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLDivElement>(null);
  const acceptRefs = useRef(new Map<string, HTMLButtonElement>());
  const s = useSuggestion(props, {
    simulated, code, hunks, autoPlay, reduced, rootRef, codeRef, acceptRefs,
  });
  const { decisions, status, pending, done, totalInsert, streamed, decide, setTouched } = s;
  const rows = buildRows(lines, hunks, decisions, status, simulated ? streamed : totalInsert, totalInsert);
  const visibleRows =
    status === "error" || hunks.length === 0
      ? lines.map((text, i) => ({ key: `c${i}`, kind: "context" as const, number: i + 1, text, settled: false, hunkId: undefined }))
      : rows;
  const addedCount = pending.reduce((n, h) => n + (h.insert?.length ?? 0), 0);
  const removedCount = pending.reduce((n, h) => n + (h.remove ?? 0), 0);
  const accepted = hunks.filter(h => decisions[h.id] === "accepted").length;
  const rejected = hunks.filter(h => decisions[h.id] === "rejected").length;
  const announce =
    status === "error" ? error
    : done ? labels.applied(accepted, rejected) + (simulated ? `. ${labels.simulated}` : "")
    : hunks.length === 0 ? labels.noChanges
    : status === "ready" ? labels.changesToReview(pending.length)
    : labels.writing;
  const stop = s.stop;
  const regenerate = s.regenerate;
  const showRegenerate = simulated || !!props.onRegenerate;
  const footerProps = {
    status, labels, done, empty: hunks.length === 0, shortcuts,
    allRejected: accepted === 0 && rejected > 0, announce,
    label:
      status === "thinking" ? labels.reading(fileName)
      : status === "streaming" ? labels.writing
      : status === "error" ? error
      : done ? labels.applied(accepted, rejected)
      : hunks.length === 0 ? labels.noChanges
      : labels.changesToReview(pending.length),
    onStop: simulated || props.onStop ? stop : undefined,
    onRegenerate: showRegenerate ? regenerate : undefined,
    onAcceptAll: () => decide(pending.map(h => h.id), "accepted"),
    onRejectAll: () => decide(pending.map(h => h.id), "rejected"),
  };
  return (
    <div
      ref={rootRef}
      className={`@container w-full max-w-[720px] ${className ?? ""}`}
      style={style}
      role="group"
      aria-label={`Code suggestion: ${instruction}`}
      onPointerDownCapture={() => setTouched(true)}
      onKeyDownCapture={e => {
        setTouched(true);
        if (!shortcuts || !(e.metaKey || e.ctrlKey)) return;
        if (e.key === "Enter" && pending.length) {
          e.preventDefault();
          decide(pending.map(h => h.id), "accepted");
        } else if (e.key === "Backspace" && pending.length) {
          e.preventDefault();
          decide(pending.map(h => h.id), "rejected");
        }
      }}
    >
      <div className="rounded-[20px] border border-border-subtle bg-surface p-1.5 text-[13px] text-foreground @max-[440px]:border-transparent @max-[440px]:bg-transparent @max-[440px]:p-0">
        <div className="flex items-start gap-3 px-3 pb-3 pt-2.5 @max-[440px]:px-0">
          {model ? (
            <span className="mt-0.5 flex-none" aria-hidden="true">
              {model.mark ?? <ClaudeLogo size={16} />}
            </span>
          ) : null}
          <div className="min-w-0">
            <p className="truncate font-medium leading-5">{instruction}</p>
            {model ? <p className="text-[12px] leading-[18px] text-muted">{model.name}</p> : null}
          </div>
        </div>
        <div
          className="overflow-hidden rounded-[14px] border border-border-subtle"
          style={{ backgroundColor: "color-mix(in oklab, var(--foreground) 2%, var(--surface))" }}
        >
          <div className="flex h-[38px] items-center gap-2 border-b border-border-subtle px-3 text-[12px]">
            {props.fileMark === undefined ? (
              <span
                aria-hidden="true"
                className="flex size-3.5 flex-none items-center justify-center rounded-[3px] text-[8px] font-bold text-white"
                style={{ backgroundColor: "var(--series-1)" }}
              >
                TS
              </span>
            ) : (
              props.fileMark
            )}
            <bdi className="truncate">{fileName}</bdi>
            {filePath ? (
              <bdi className="truncate text-muted @max-[520px]:hidden">{filePath}</bdi>
            ) : null}
            <span dir="ltr" className="ms-auto flex flex-none gap-2.5 font-mono text-[12px] tabular-nums">
              <span className="sr-only">
                {addedCount} lines added, {removedCount} removed
              </span>
              <span aria-hidden="true" style={{ color: addedCount ? "var(--success)" : "var(--text-muted)" }}>
                +{addedCount}
              </span>
              <span aria-hidden="true" style={{ color: removedCount ? "var(--danger)" : "var(--text-muted)" }}>
                −{removedCount}
              </span>
            </span>
          </div>
          <div
            ref={codeRef}
            tabIndex={0}
            role="region"
            aria-label={fileName}
            dir="ltr"
            className="overflow-x-auto py-1 focus-visible:outline-2 focus-visible:outline-accent"
            style={{ maxHeight: maxCodeHeight, overflowY: "auto", scrollbarWidth: "none" }}
          >
            <AnimatePresence initial={false}>
              {visibleRows.map(row =>
                row.key.endsWith("-bar") ? (
                  <ReviewBar
                    key={row.key}
                    summary={hunks.find(h => h.id === row.hunkId)?.summary}
                    acceptLabel={`${labels.accept} ${hunks.find(h => h.id === row.hunkId)?.summary ?? ""}`.trim()}
                    rejectLabel={`${labels.reject} ${hunks.find(h => h.id === row.hunkId)?.summary ?? ""}`.trim()}
                    onAccept={() => decide([row.hunkId!], "accepted")}
                    onReject={() => decide([row.hunkId!], "rejected")}
                    reduced={reduced}
                    scrollRootRef={codeRef}
                    acceptRef={el => {
                      if (el) acceptRefs.current.set(row.hunkId!, el);
                    }}
                  />
                ) : (
                  <LineRow
                    key={row.key}
                    kind={row.kind}
                    number={row.number}
                    text={row.text}
                    settled={row.settled}
                    reduced={reduced}
                    signLabel={
                      row.kind === "added" && !row.settled
                        ? labels.added
                        : row.kind === "removed" && !row.settled
                          ? labels.removed
                          : undefined
                    }
                  />
                ),
              )}
            </AnimatePresence>
          </div>
        </div>
        <Footer {...footerProps} />
      </div>
    </div>
  );
}
