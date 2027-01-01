import { ArrowLeft, Check, ChevronDown, ChevronUp, Clock, NotebookPen, PanelRight, Plus, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";
import { SAVED_REPLIES } from "./data";
import type { InboxTriageLabels } from "./labels";
import type { TriageAgent, TriageConversation, TriageCustomer, TriageTag } from "./types";
import { ChannelIcon, DuePill, Menu, MenuItem, Orb, iconBtn, pillBtn } from "./ui";

interface Props {
  labels: InboxTriageLabels;
  c: TriageConversation;
  customer: TriageCustomer;
  agents: TriageAgent[];
  current: TriageAgent;
  tags: TriageTag[];
  index: number;
  total: number;
  panelOpen: boolean;
  composerRef: React.RefObject<HTMLTextAreaElement | null>;
  mode: "reply" | "note";
  onMode: (m: "reply" | "note") => void;
  onPrev: () => void;
  onNext: () => void;
  onAssign: (id?: string) => void;
  onSnooze: (until: string) => void;
  onResolve: () => void;
  onReopen: () => void;
  onSend: (body: string, mode: "reply" | "note") => void;
  onTogglePanel: () => void;
  onBack?: () => void;
}

const SNOOZE_OPTIONS = ["Later today, 5:00 PM", "Tomorrow, Fri 9:00 AM", "Next week, Mon, Nov 16", "Until they reply"];

export function Thread(p: Props) {
  const L = p.labels;
  const assignee = p.agents.find((a) => a.id === p.c.assigneeId);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { setDraft(""); }, [p.c.id]);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight }); }, [p.c.id, p.c.messages.length]);

  const send = () => { if (draft.trim()) { p.onSend(draft.trim(), p.mode); setDraft(""); } };
  const replyTarget = p.c.channel === "email" ? `To ${p.customer.email}`
    : p.c.channel === "chat" ? "Reply in live chat"
    : p.c.channel === "x" ? "Reply on X as @fieldnote" : "Reply in fieldnote/sdk discussions";
  const firstName = p.customer.name.split(" ")[0];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-[52px] shrink-0 items-center gap-1 px-3 pt-2 max-[679px]:h-[55px] max-[679px]:border-b max-[679px]:border-border-subtle max-[679px]:pt-0">
        {p.onBack ? (
          <button type="button" aria-label={L.back} onClick={p.onBack} className={cn(iconBtn, "max-[679px]:-ms-[5px]")}>
            <ArrowLeft size={16} strokeWidth={1.6} className="rtl:-scale-x-100" aria-hidden="true" />
          </button>
        ) : null}
        <button type="button" aria-label="Previous conversation" onClick={p.onPrev} className={cn(iconBtn, p.onBack && "hidden")}>
          <ChevronUp size={16} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Next conversation" onClick={p.onNext} className={cn(iconBtn, "-ms-1", p.onBack && "hidden")}>
          <ChevronDown size={16} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <span className={cn("ms-1 text-[12px] whitespace-nowrap text-muted tabular-nums", p.onBack && "hidden")}><bdi dir="ltr">{p.index + 1} of {p.total}</bdi></span>
        <div className="ms-auto flex items-center gap-2 max-[679px]:gap-1.5">
          <Menu trigger={
            <button type="button" className={pillBtn}>
              {assignee ? <Orb name={assignee.name} size={16} /> : null}
              <span><bdi>{assignee ? (assignee.id === p.current.id ? L.you : assignee.name.split(" ")[0]) : L.assign}</bdi></span>
              <ChevronDown size={14} strokeWidth={1.6} className="text-muted" aria-hidden="true" />
            </button>
          }>
            {p.agents.map((a) => (
              <MenuItem key={a.id} onSelect={() => p.onAssign(a.id)}>
                <Orb name={a.name} size={18} />
                <span className="flex-1"><bdi>{a.name}{a.id === p.current.id ? " (you)" : ""}</bdi></span>
                {assignee?.id === a.id ? <Check size={14} strokeWidth={1.6} aria-hidden="true" /> : null}
              </MenuItem>
            ))}
            <MenuItem onSelect={() => p.onAssign(undefined)}>{L.unassign}</MenuItem>
          </Menu>
          {p.c.status === "open" ? (
            <>
              <Menu trigger={
                <button type="button" className={pillBtn}>
                  <Clock size={14} strokeWidth={1.6} aria-hidden="true" />
                  <span>{L.snooze}</span>
                  <ChevronDown size={14} strokeWidth={1.6} className="text-muted" aria-hidden="true" />
                </button>
              }>
                {SNOOZE_OPTIONS.map((o) => <MenuItem key={o} onSelect={() => p.onSnooze(o)}><bdi>{o}</bdi></MenuItem>)}
              </Menu>
              <button type="button" onClick={p.onResolve}
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-[13px] text-background transition-transform hover:opacity-90 active:scale-[0.97] max-[679px]:w-8 max-[679px]:justify-center max-[679px]:px-0">
                <Check size={14} strokeWidth={1.8} aria-hidden="true" /><span className="max-[679px]:hidden">{L.resolve}</span>
              </button>
            </>
          ) : (
            <button type="button" onClick={p.onReopen}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-[13px] text-background transition-transform hover:opacity-90 active:scale-[0.97]">
              {L.reopen}
            </button>
          )}
          <button type="button" aria-label={L.customerPanel} aria-pressed={p.panelOpen} onClick={p.onTogglePanel} className={iconBtn}>
            <PanelRight size={16} strokeWidth={1.6} className="rtl:-scale-x-100" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-6 pt-4 max-[679px]:px-[17px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <h2 className="font-[family-name:var(--font-display)] text-[17px] leading-[18.7px] font-medium tracking-[-0.17px] text-foreground"><bdi>{p.c.subject}</bdi></h2>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-muted">
          <span className="tabular-nums"><bdi dir="ltr">#{p.c.number}</bdi></span>
          <span className="inline-flex items-center gap-1.5"><ChannelIcon channel={p.c.channel} size={13} />{L.channels[p.c.channel]}</span>
          <span className="inline-flex items-center gap-1.5">
            {p.c.priority === "urgent" ? <span aria-hidden="true" className="grid size-3.5 place-items-center rounded-[4px] bg-tone-rose text-[9px] font-bold text-white">!</span> : null}
            {L.priorities[p.c.priority]}
          </span>
          {p.c.status === "open" && p.c.dueInMinutes !== undefined
            ? <DuePill dueInMinutes={p.c.dueInMinutes} replyIn={L.replyIn} overdue={L.overdue} />
            : p.c.status === "snoozed" ? <span><bdi>{L.snoozedUntil} {p.c.snoozedUntil}</bdi></span>
            : <span>{L.resolvedLabel}</span>}
        </div>

        <div className="mt-6 flex flex-col gap-6 pb-6">
          {p.c.messages.map((m) => m.kind === "event" ? (
            <div key={m.id} className="flex items-center gap-3 text-[12px] text-muted" role="note">
              <span aria-hidden="true" className="h-px flex-1 bg-border-subtle" />
              <span><bdi>{m.author}</bdi> <span className="ms-1 tabular-nums"><bdi dir="ltr">{m.at}</bdi></span></span>
              <span aria-hidden="true" className="h-px flex-1 bg-border-subtle" />
            </div>
          ) : (
            <article key={m.id} className={cn(m.kind === "note" && "rounded-panel bg-[color-mix(in_oklab,var(--tone-amber)_10%,var(--surface))] px-4 py-3.5 max-[679px]:-mx-[9px]")}>
              <header className="flex items-center gap-2.5">
                <Orb name={m.author} size={26} />
                <span className="text-[13px] font-medium text-foreground"><bdi>{m.author}</bdi></span>
                {m.kind === "note" ? (
                  <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[color-mix(in_oklab,var(--tone-amber)_82%,var(--foreground))]">
                    <NotebookPen size={12} strokeWidth={1.6} aria-hidden="true" />{L.internalNote}
                  </span>
                ) : m.role ? <span className="truncate text-[12px] text-muted"><bdi>{m.role}</bdi></span> : null}
                <time className="ms-auto shrink-0 text-[12px] text-muted tabular-nums"><bdi dir="ltr">{m.at}</bdi></time>
              </header>
              <div className={cn("mt-2 max-w-[568px] text-[13.5px] leading-[20px] text-foreground", m.kind === "note" ? "ps-[36px] max-[679px]:ps-[30px]" : "ps-[36px] max-[679px]:ps-[37px]")}>
                {m.body.split("\n\n").map((para, i) => <p key={i} className={i > 0 ? "mt-3" : undefined}><bdi>{para}</bdi></p>)}
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="shrink-0 px-4 pb-4 max-[679px]:px-2">
        <div className={cn("rounded-surface border bg-surface p-2 shadow-[0_1px_2px_color-mix(in_oklab,var(--foreground)_5%,transparent)]",
          p.mode === "note" ? "border-[color-mix(in_oklab,var(--tone-amber)_45%,var(--border))]" : "border-border")}>
          <div className="flex items-center gap-2">
            <div className="flex rounded-full bg-surface-muted p-0.5" role="tablist" aria-label="Composer mode">
              {(["reply", "note"] as const).map((m) => (
                <button key={m} type="button" role="tab" aria-selected={p.mode === m} onClick={() => p.onMode(m)}
                  className={cn("h-7 rounded-full px-3 text-[13px] whitespace-nowrap transition-colors",
                    p.mode === m ? "bg-surface font-medium text-foreground shadow-[0_0_0_1px_var(--border-subtle)]" : "text-secondary hover:text-foreground")}>
                  {m === "reply" ? L.reply : L.internalNote}
                </button>
              ))}
            </div>
            <span className="ms-auto truncate pe-2 text-[12px] text-muted max-[679px]:hidden"><bdi>{p.mode === "note" ? "Only your team can see this" : replyTarget}</bdi></span>
          </div>
          <textarea ref={p.composerRef} value={draft} onChange={(e) => setDraft(e.target.value)} rows={3}
            placeholder={p.mode === "note" ? "Add an internal note" : `Write a reply to ${firstName}`}
            aria-label={p.mode === "note" ? L.internalNote : L.reply}
            onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); send(); } }}
            className="mt-1 w-full resize-none bg-transparent px-3 pt-2.5 pb-1 text-[13px] leading-[19.5px] text-foreground outline-none placeholder:text-muted" />
          <div className="flex items-center gap-2 px-1 pb-1">
            <Menu align="start" trigger={
              <button type="button" className={cn(pillBtn, "whitespace-nowrap")}>
                <Plus size={14} strokeWidth={1.6} aria-hidden="true" />{L.savedReply}
                <ChevronDown size={14} strokeWidth={1.6} className="text-muted" aria-hidden="true" />
              </button>
            }>
              {SAVED_REPLIES.map((r) => <MenuItem key={r.title} onSelect={() => { setDraft(r.body); p.composerRef.current?.focus(); }}>{r.title}</MenuItem>)}
            </Menu>
            <div className="ms-auto flex items-center gap-1.5">
              <kbd className="rounded-[5px] border border-border px-1.5 py-0.5 text-[11px] text-muted max-[679px]:hidden">Ctrl</kbd>
              <kbd className="rounded-[5px] border border-border px-1.5 py-0.5 text-[11px] text-muted max-[679px]:hidden">Enter</kbd>
              <button type="button" onClick={send} disabled={!draft.trim()}
                className="ms-1 inline-flex h-8 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-[13px] text-background transition-opacity disabled:opacity-40">
                <Send size={14} strokeWidth={1.6} className="rtl:-scale-x-100" aria-hidden="true" />
                {p.mode === "note" ? L.addNote : L.send}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
