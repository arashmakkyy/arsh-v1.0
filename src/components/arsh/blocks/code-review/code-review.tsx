import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, FileCode2, FileText, LoaderCircle, MessageSquare } from "lucide-react";
import type { CodeReviewLabels, DiffLine, Person, PullRequest, ReviewFile, ReviewThread } from "./types";
import { sampleFiles, samplePull, sampleThreads, sampleViewer } from "./sample-data";
import { DiffView, rowsOf, type Row } from "./diff";
import { Orb, ghostBtn, primaryBtn } from "./parts";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";

export interface CodeReviewProps {
  pull?: PullRequest; files?: ReviewFile[]; threads?: ReviewThread[];
  viewer?: Person; defaultFileId?: string; labels?: CodeReviewLabels;
  onComment?: (thread: ReviewThread) => void;
  onReply?: (threadId: string, comment: ReviewThread["comments"][number]) => void;
  onResolve?: (threadId: string, resolved: boolean) => void;
  onApplySuggestion?: (thread: ReviewThread, lines: DiffLine[]) => void;
  onViewedChange?: (fileId: string, viewed: boolean) => void;
  onSubmitReview?: (review: { event: "approve"; body: string; comments: ReviewThread[] }) => void | Promise<void>;
  className?: string;
}

export function CodeReview(props: CodeReviewProps) {
  const pull = props.pull ?? samplePull;
  const viewer = props.viewer ?? sampleViewer;
  const [files, setFiles] = useState<ReviewFile[]>(() => props.files ?? sampleFiles);
  const [threads, setThreads] = useState<ReviewThread[]>(() => props.threads ?? sampleThreads);
  const [activeId, setActiveId] = useState(() =>
    props.defaultFileId ?? (props.threads ?? sampleThreads).find(t => !t.resolved)?.fileId ?? files[0]?.id);
  const [viewed, setViewed] = useState<Set<string>>(new Set());
  const [openFolded, setOpenFolded] = useState<Set<string>>(new Set());
  const [approve, setApprove] = useState<"idle" | "submitting" | "approved" | "error">("idle");
  const [announce, setAnnounce] = useState("");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduced = useReducedMotion();
  const file = files.find(f => f.id === activeId) ?? files[0];
  const rows = useMemo(() => (file ? rowsOf(file) : []), [file]);
  const stats = (f: ReviewFile) => ({
    add: f.lines.filter(l => l.type === "add").length,
    del: f.lines.filter(l => l.type === "del").length,
  });
  const openCount = (fid: string) => threads.filter(t => t.fileId === fid && !t.resolved).length;
  if (!file) return null;
  const st = stats(file);
  const dir = file.path.slice(0, file.path.lastIndexOf("/") + 1);
  const base = file.path.slice(file.path.lastIndexOf("/") + 1);

  const selectFile = (i: number) => { const f = files[(i + files.length) % files.length]; if (f) setActiveId(f.id); };
  const tabKey = (e: React.KeyboardEvent, i: number) => {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1
      : e.key === "Home" ? 0 : e.key === "End" ? files.length - 1 : null;
    if (next === null) return;
    e.preventDefault(); selectFile(next);
    requestAnimationFrame(() => tabRefs.current[(next + files.length) % files.length]?.focus());
  };
  const toggleViewed = () => {
    const on = !viewed.has(file.id);
    setViewed(s => { const n = new Set(s); on ? n.add(file.id) : n.delete(file.id); return n; });
    props.onViewedChange?.(file.id, on);
    setAnnounce(on ? `${base} marked viewed` : `${base} marked not viewed`);
  };
  const applySuggestion = (t: ReviewThread) => {
    if (!t.suggestion) return;
    const newLines: DiffLine[] = [];
    for (const l of file.lines) {
      if (t.suggestion.replaces.includes(l.id)) {
        if (l.type === "ctx") newLines.push({ ...l, id: `${l.id}-del`, type: "del" });
        t.suggestion.lines.forEach((text, i) =>
          newLines.push({ id: `${t.id}-applied-${i}`, type: "add", text }));
      } else newLines.push(l);
    }
    setFiles(fs => fs.map(f => (f.id === file.id ? { ...f, lines: newLines } : f)));
    setThreads(ts => ts.map(x => x.id === t.id
      ? { ...x, resolved: true, lineId: `${t.id}-applied-${t.suggestion!.lines.length - 1}`,
          suggestion: { ...x.suggestion!, applied: true } } : x));
    setOpenFolded(s => { const n = new Set(s); n.delete(t.id); return n; });
    props.onApplySuggestion?.(t, newLines);
    props.onResolve?.(t.id, true);
    setAnnounce("Suggestion applied. Conversation resolved");
  };
  const resolve = (t: ReviewThread, resolved: boolean) => {
    setThreads(ts => ts.map(x => (x.id === t.id ? { ...x, resolved } : x)));
    if (resolved) setOpenFolded(s => { const n = new Set(s); n.delete(t.id); return n; });
    props.onResolve?.(t.id, resolved);
    setAnnounce(resolved ? "Conversation resolved" : "Conversation reopened");
  };
  const reply = (t: ReviewThread, body: string) => {
    const comment = { id: `c-${Date.now()}`, author: viewer, body, time: "now" };
    setThreads(ts => ts.map(x => (x.id === t.id ? { ...x, comments: [...x.comments, comment] } : x)));
    props.onReply?.(t.id, comment);
    setAnnounce("Reply posted");
  };
  const postComment = (row: Row, body: string, suggestionText?: string) => {
    const no = row.newNo ?? row.oldNo ?? 0;
    const thread: ReviewThread = {
      id: `th-${Date.now()}`, fileId: file.id, lineId: row.line.id, label: `Line ${no}`,
      pending: true,
      comments: [{ id: `c-${Date.now()}`, author: viewer, body, time: "now" }],
      suggestion: suggestionText?.trim()
        ? { replaces: [row.line.id], lines: suggestionText.replace(/\n$/, "").split("\n") } : undefined,
    };
    setThreads(ts => [...ts, thread]);
    props.onComment?.(thread);
    setAnnounce(`Comment added on line ${no}. It will be submitted with your review`);
  };
  const submitApprove = async () => {
    setApprove("submitting");
    try {
      if (props.onSubmitReview) {
        await props.onSubmitReview({ event: "approve", body: "", comments: threads.filter(t => t.pending) });
      } else await new Promise(r => setTimeout(r, reduced ? 60 : 900));
      setApprove("approved"); setAnnounce("You approved these changes");
    } catch { setApprove("error"); setAnnounce("Approval failed. Try again"); }
  };

  const progress = (
    <div className="flex items-center gap-2.5" dir="ltr">
      <span className="text-xs leading-[17.4px] whitespace-nowrap text-secondary">
        <bdi>{viewed.size}</bdi>/{files.length} viewed
      </span>
      <span className="h-1 w-14 overflow-hidden rounded-full bg-surface-muted @max-[560px]:flex-1" aria-hidden>
        <motion.span className="block h-full rounded-full bg-accent"
          animate={{ width: `${files.length ? (viewed.size / files.length) * 100 : 0}%` }}
          transition={pickTransition(reduced, motionTokens.spring.smooth)} />
      </span>
    </div>
  );

  return (
    <section className={cn("@container w-full font-sans text-[13px] leading-[18.85px] text-foreground antialiased", props.className)}>
      <div className="overflow-hidden rounded-3xl border border-border bg-surface">
        <header className="px-6 pt-6 @max-[560px]:px-4 @max-[560px]:pt-4">
          <div className="flex items-start justify-between gap-4 @max-[560px]:flex-col">
            <div className="min-w-0">
              <h2 className="text-[15px] leading-[16.5px] font-medium tracking-[-0.01em] @max-[560px]:max-w-[216px] @max-[560px]:leading-[19px]" dir="auto">
                {pull.title} <span className="font-normal text-muted">#{pull.number}</span>
              </h2>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-secondary" dir="auto">
                <Orb person={pull.author} size={20} />
                <span className="font-medium text-foreground">{pull.author.name}</span>
                <span>wants to merge {pull.commitCount} commits into</span>
                <code className="rounded-md bg-surface-muted px-1.5 py-px font-mono text-xs text-foreground" dir="ltr">{pull.baseBranch}</code>
                <span>from</span>
                <code className="rounded-md bg-surface-muted px-1.5 py-px font-mono text-xs text-foreground" dir="ltr">{pull.headBranch}</code>
              </p>
            </div>
            <button type="button" onClick={submitApprove} disabled={approve === "submitting" || approve === "approved"}
              className={cn(primaryBtn, "min-w-[116px]", approve === "approved" && "disabled:opacity-100")}>
              {approve === "submitting" && <LoaderCircle className="size-3.5 animate-spin" aria-hidden />}
              {approve === "approved" && <Check className="size-3.5" aria-hidden />}
              {approve === "approved" ? "Approved" : approve === "error" ? "Try again"
                : approve === "submitting" ? "Submitting…" : "Approve"}
            </button>
          </div>
          <AnimatePresence initial={false}>
            {approve === "approved" && (
              <motion.div key="band" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }} transition={pickTransition(reduced, motionTokens.spring.smooth)}
                className="overflow-hidden">
                <div className="mt-4 flex items-center gap-2 rounded-[14px] bg-[color-mix(in_oklab,var(--accent)_8%,transparent)] px-3.5 py-[5px]">
                  <Check className="size-3.5 shrink-0 text-[var(--tone-green)]" aria-hidden />
                  <span className="font-medium" dir="auto">You approved these changes</span>
                  <span className="flex-1" />
                  <button type="button" onClick={() => setApprove("idle")} className={cn(ghostBtn, "px-2 text-xs")}>Undo</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="mt-4 hidden @max-[560px]:block">{progress}</div>
          <div className="mt-[18px] flex items-center gap-2 @max-[560px]:mt-3">
            <div role="tablist" aria-label="Changed files"
              className="-mx-1 flex w-[calc(100%_-_144px)] min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none] @max-[560px]:w-full">
              {files.map((f, i) => {
                const name = f.path.slice(f.path.lastIndexOf("/") + 1);
                const active = f.id === file.id; const open = openCount(f.id);
                return (
                  <button key={f.id} type="button" role="tab" id={`cr-tab-${f.id}`}
                    ref={el => { tabRefs.current[i] = el; }}
                    aria-selected={active} aria-controls="cr-panel" tabIndex={active ? 0 : -1}
                    aria-label={`${f.path}${viewed.has(f.id) ? ", viewed" : ""}${open ? `, ${open} open conversation${open > 1 ? "s" : ""}` : ""}`}
                    onClick={() => selectFile(i)} onKeyDown={e => tabKey(e, i)}
                    className={cn("relative flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-[9px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                      active ? "text-accent" : "text-secondary hover:text-foreground")}>
                    {active && <motion.span layoutId="cr-tab-pill" aria-hidden
                      transition={pickTransition(reduced, motionTokens.spring.responsive)}
                      className="absolute inset-0 rounded-xl bg-[color-mix(in_oklab,var(--accent)_10%,transparent)]" />}
                    {f.language === "md"
                      ? <FileText className="relative size-3.5 shrink-0" aria-hidden />
                      : <FileCode2 className="relative size-3.5 shrink-0" aria-hidden />}
                    <span className="relative" dir="ltr">{name}</span>
                    {viewed.has(f.id) && <Check className="relative size-3.5 text-[var(--tone-green)]" aria-hidden />}
                    {open > 0 && (
                      <span className="relative flex items-center gap-1 text-xs text-muted" dir="ltr">
                        <MessageSquare className="size-3.5" aria-hidden />{open}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="ms-auto shrink-0 @max-[560px]:hidden">{progress}</div>
          </div>
        </header>

        <div id="cr-panel" role="tabpanel" aria-labelledby={`cr-tab-${file.id}`} className="mt-3.5 border-t border-border">
          <div className="relative flex flex-wrap items-center gap-x-2.5 gap-y-1.5 px-6 py-3 @max-[560px]:px-4">
            <span className="font-mono text-xs @max-[560px]:w-full" dir="ltr">
              <span className="text-muted">{dir}</span><span className="font-medium">{base}</span>
            </span>
            {file.status === "added" && (
              <span className="rounded-md bg-[color-mix(in_oklab,var(--tone-green)_12%,transparent)] px-1.5 py-px text-xs leading-[17.4px] font-medium text-[color-mix(in_oklab,var(--tone-green)_85%,var(--foreground))]">
                New
              </span>
            )}
            <span className="font-mono text-xs" dir="ltr">
              <span className="text-[color-mix(in_oklab,var(--tone-green)_85%,var(--foreground))]">+{st.add}</span>{" "}
              <span className="text-[color-mix(in_oklab,var(--tone-rose)_85%,var(--foreground))]">−{st.del}</span>
            </span>
            <span className="flex-1 @max-[560px]:hidden" />
            <button type="button" role="checkbox" aria-checked={viewed.has(file.id)} onClick={toggleViewed}
              className="ms-auto flex h-8 cursor-pointer @max-[560px]:absolute @max-[560px]:end-4 @max-[560px]:top-[42px] items-center gap-2 rounded-xl ps-2 pe-3 text-xs leading-[17.4px] font-medium text-secondary outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50">
              <span aria-hidden className={cn("flex size-4 items-center justify-center rounded-[5px] border transition-colors",
                viewed.has(file.id) ? "border-transparent bg-accent text-[var(--control-thumb)]" : "border-transparent bg-[color-mix(in_oklab,var(--foreground)_10%,transparent)]")}>
                {viewed.has(file.id) && <Check className="size-3" aria-hidden />}
              </span>
              <span className="@max-[560px]:hidden">Viewed</span>
            </button>
          </div>

          <DiffView file={file} rows={rows} threads={threads} viewer={viewer}
            openFolded={openFolded} setOpenFolded={fn => setOpenFolded(fn)}
            actions={{ onApply: applySuggestion, onResolve: resolve, onReply: reply }}
            onPostComment={postComment} />
        </div>
        <span aria-live="polite" className="sr-only">{announce}</span>
      </div>
    </section>
  );
}
export default CodeReview;
