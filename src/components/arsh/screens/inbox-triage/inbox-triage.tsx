import { Check, Clock, Menu as MenuIcon, UserRound, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "./cn";
import { AGENTS, CUSTOMERS, TAGS } from "./data";
import { CONVERSATIONS } from "./data-conversations"; import { CONVERSATIONS_B } from "./data-conversations-b";
import { DEFAULT_LABELS } from "./labels";
import { ConversationList, type Segment, type Sort } from "./list";
import { ShortcutsDialog, UndoToast } from "./overlays"; import { CustomerPanel } from "./panel";
import { Sidebar, type View } from "./sidebar"; import { Thread } from "./thread";
import type { InboxTriageProps, TriageConversation } from "./types";
import { iconBtn } from "./ui";
export function InboxTriage(props: InboxTriageProps) {
  const labels = DEFAULT_LABELS;
  const agents = props.agents ?? AGENTS;
  const customers = props.customers ?? CUSTOMERS;
  const tags = props.tags ?? TAGS;
  const current = agents.find((a) => a.id === props.currentAgent) ?? agents[0]!;
  const [conversations, setConversations] = useState<TriageConversation[]>(() => props.defaultConversations ?? [...CONVERSATIONS, ...CONVERSATIONS_B]);
  const [view, setView] = useState<View>({ kind: "queue", id: "inbox" });
  const [segment, setSegment] = useState<Segment>("all");
  const [sort, setSort] = useState<Sort>("newest");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | undefined>(conversations[0]?.id);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [panelOpen, setPanelOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => typeof window === "undefined" || window.innerWidth >= 900);
  const [mobilePane, setMobilePane] = useState<"list" | "thread">("list");
  const [available, setAvailable] = useState(true); const [mode, setMode] = useState<"reply" | "note">("reply");
  const [toast, setToast] = useState<{ text: string; snapshot: TriageConversation[] } | null>(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false); const [refunded, setRefunded] = useState<Set<string>>(new Set());
  const [width, setWidth] = useState(() => (typeof window === "undefined" ? 1440 : window.innerWidth));
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null); const composerRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const customerMap = useMemo(() => new Map(customers.map((c) => [c.id, c])), [customers]);
  const agentMap = useMemo(() => new Map(agents.map((a) => [a.id, a])), [agents]);

  const inView = useCallback((c: TriageConversation) => {
    if (view.kind === "label") return c.status === "open" && c.tagIds.includes(view.id);
    if (view.kind === "agent") return c.status === "open" && c.assigneeId === view.id;
    switch (view.id) {
      case "mine": return c.status === "open" && c.assigneeId === current.id;
      case "unassigned": return c.status === "open" && !c.assigneeId;
      case "snoozed": return c.status === "snoozed";
      case "resolved": return c.status === "resolved";
      default: return c.status === "open";
    }
  }, [view, current.id]);

  const viewRows = useMemo(() => conversations.filter(inView), [conversations, inView]);
  const segmentCounts = useMemo<Record<Segment, number>>(() => ({
    all: viewRows.length,
    unread: viewRows.filter((c) => c.unread).length,
    due: viewRows.filter((c) => c.dueInMinutes !== undefined && c.dueInMinutes <= 30).length,
  }), [viewRows]);

  const rows = useMemo(() => {
    let list = viewRows.filter((c) =>
      segment === "all" ? true : segment === "unread" ? c.unread : c.dueInMinutes !== undefined && c.dueInMinutes <= 30);
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((c) => {
      const cust = customerMap.get(c.customerId);
      return [c.subject, cust?.name, cust?.company].some((s) => s?.toLowerCase().includes(q));
    });
    if (sort === "waiting") list = [...list].reverse();
    if (sort === "due") list = [...list].sort((a, b) => (a.dueInMinutes ?? 1e9) - (b.dueInMinutes ?? 1e9));
    return list;
  }, [viewRows, segment, query, sort, customerMap]);

  const active = rows.find((c) => c.id === activeId) ?? rows[0];
  const activeIndex = active ? rows.indexOf(active) : 0;

  const counts = useMemo(() => {
    const open = conversations.filter((c) => c.status === "open");
    const out: Record<string, number> = {
      inbox: open.length,
      mine: open.filter((c) => c.assigneeId === current.id).length,
      unassigned: open.filter((c) => !c.assigneeId).length,
      snoozed: conversations.filter((c) => c.status === "snoozed").length,
    };
    for (const t of tags) out[`label:${t.id}`] = open.filter((c) => c.tagIds.includes(t.id)).length;
    return out;
  }, [conversations, current.id, tags]);
  const loads = useMemo(() => {
    const out: Record<string, number> = {};
    for (const c of conversations) if (c.status === "open" && c.assigneeId) out[c.assigneeId] = (out[c.assigneeId] ?? 0) + 1;
    return out;
  }, [conversations]);

  const commit = useCallback((next: TriageConversation[], toastText?: string) => {
    setConversations((prev) => {
      if (toastText) setToast({ text: toastText, snapshot: prev });
      return next;
    });
    props.onConversationsChange?.(next);
  }, [props]);

  const patch = useCallback((ids: string[], fn: (c: TriageConversation) => TriageConversation, toastText?: string) => {
    commit(conversations.map((c) => (ids.includes(c.id) ? fn(c) : c)), toastText);
  }, [conversations, commit]);

  const targets = checked.size ? [...checked] : active ? [active.id] : [];
  const act = (fn: (c: TriageConversation) => TriageConversation, text: string) => { patch(targets, fn, text); setChecked(new Set()); };
  const doResolve = () => act((c) => ({ ...c, status: "resolved", resolvedAt: "Today", dueInMinutes: undefined }), "Conversation resolved");
  const doReopen = () => act((c) => ({ ...c, status: "open", resolvedAt: undefined, snoozedUntil: undefined }), "Conversation reopened");
  const doSnooze = (until: string) => act((c) => ({ ...c, status: "snoozed", snoozedUntil: until.replace(/^(Later today|Tomorrow|Next week), /, "") }), "Conversation snoozed");
  const doAssign = (id?: string) => act((c) => ({ ...c, assigneeId: id }), id ? `Assigned to ${agentMap.get(id)?.name ?? ""}` : "Unassigned");

  const openRow = (id: string) => {
    setActiveId(id);
    setMobilePane("thread");
    if (conversations.find((c) => c.id === id)?.unread) commit(conversations.map((c) => (c.id === id ? { ...c, unread: false } : c)));
  };
  const step = (d: number) => {
    const next = rows[Math.min(rows.length - 1, Math.max(0, activeIndex + d))];
    if (next) openRow(next.id);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable;
      if (e.key === "Escape") { setChecked(new Set()); setMobilePane("list"); return; }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      switch (e.key.toLowerCase()) {
        case "j": step(1); break;
        case "k": step(-1); break;
        case "e": active?.status === "open" ? doResolve() : doReopen(); break;
        case "h": doSnooze("Tomorrow, Fri 9:00 AM"); break;
        case "a": doAssign(current.id); break;
        case "x": if (active) setChecked((s) => { const n = new Set(s); n.has(active.id) ? n.delete(active.id) : n.add(active.id); return n; }); break;
        case "r": setMode("reply"); composerRef.current?.focus(); break;
        case "n": setMode("note"); composerRef.current?.focus(); break;
        case "/": e.preventDefault(); searchRef.current?.focus(); break;
        case "?": setShortcutsOpen(true); break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const narrow = width < 680;
  const showSidebar = sidebarOpen && width >= 900;
  const showPanelDocked = panelOpen && width >= 1080;
  const customer = active ? customerMap.get(active.customerId) : undefined;

  const sidebar = (
    <Sidebar labels={labels} workspace={props.workspace ?? "Fieldnote"} view={view} counts={counts}
      tags={tags} agents={agents} loads={loads} current={current} available={available}
      onAvailable={setAvailable} onCollapse={width >= 900 ? () => setSidebarOpen(false) : undefined}
      onView={(v) => { setView(v); setSegment("all"); setChecked(new Set()); setMobilePane("list"); if (width < 900) setSidebarOpen(false); }} />
  );

  const panel = active && customer ? (
    <CustomerPanel labels={labels} c={active} customer={customer} tags={tags}
      refunded={refunded.has(active.id)}
      onPriority={(pr) => patch([active.id], (c) => ({ ...c, priority: pr }))}
      onToggleTag={(id) => patch([active.id], (c) => ({ ...c, tagIds: c.tagIds.includes(id) ? c.tagIds.filter((t) => t !== id) : [...c.tagIds, id] }))}
      onRefund={() => { setRefunded((s) => new Set(s).add(active.id)); setToast({ text: "Refund issued", snapshot: conversations }); }}
      onCreateIssue={() => patch([active.id], (c) => ({ ...c, linkedIssue: { ref: "fieldnote/app#2320", title: c.subject } }), "Issue created")}
      onUnlink={() => patch([active.id], (c) => ({ ...c, linkedIssue: undefined }), "Issue unlinked")} />
  ) : null;

  return (
    <div ref={rootRef} className={cn("relative flex h-full min-h-0 w-full overflow-hidden bg-background font-sans text-foreground", props.className)}>
      {showSidebar ? <div className="w-[248px] shrink-0">{sidebar}</div> : null}
      {width < 900 && sidebarOpen ? (
        <div className="absolute inset-0 z-40">
          <button type="button" aria-label="Close sidebar" className="absolute inset-0 bg-foreground/30" onClick={() => setSidebarOpen(false)} />
          <div className="absolute inset-y-0 start-0 w-[280px] shadow-raised">{sidebar}</div>
        </div>
      ) : null}

      <div className={cn("flex min-w-0 flex-1 gap-2 p-2 ps-0 max-[899px]:ps-2", narrow && "flex-col gap-0 p-0 max-[899px]:ps-0")}>
        {narrow ? <div className="flex h-[52px] shrink-0 items-center gap-2 border-b border-border-subtle bg-surface px-4">
          <button type="button" aria-label="Open sidebar" onClick={() => setSidebarOpen(true)} className={iconBtn}><MenuIcon size={16} strokeWidth={1.6} aria-hidden="true" /></button>
          <span className="text-[13px] font-medium"><bdi>{props.workspace ?? "Fieldnote"} support</bdi></span></div> : null}
        <div className={cn("flex min-w-0 flex-1 overflow-hidden rounded-panel border border-border bg-surface", narrow && "min-h-0 rounded-none border-0")}>
          <div className={cn("w-[360px] shrink-0 border-e border-border-subtle", narrow && "w-full border-e-0", narrow && mobilePane === "thread" && "hidden")}>
            {!narrow && (width < 900 || !sidebarOpen) ? (
              <div className="flex items-center gap-2 px-3 pt-2">
                <button type="button" aria-label="Open sidebar" onClick={() => setSidebarOpen(true)} className={iconBtn}>
                  <MenuIcon size={16} strokeWidth={1.6} aria-hidden="true" />
                </button>
                <span className="text-[13px] font-medium"><bdi>{props.workspace ?? "Fieldnote"} support</bdi></span>
              </div>
            ) : null}
            <ConversationList labels={labels} rows={rows} customers={customerMap} agents={agentMap}
              activeId={active?.id} checked={checked} segment={segment} counts={segmentCounts}
              sort={sort} query={query} searchRef={searchRef}
              onSegment={setSegment} onSort={setSort} onQuery={setQuery} onOpen={openRow}
              onCheck={(id, v) => setChecked((s) => { const n = new Set(s); v ? n.add(id) : n.delete(id); return n; })}
              onCheckAll={(v) => setChecked(v ? new Set(rows.map((r) => r.id)) : new Set())}
              bulk={<>
                <button type="button" aria-label="Assign selected" onClick={() => doAssign(current.id)} className={iconBtn}><UserRound size={15} strokeWidth={1.6} /></button>
                <button type="button" aria-label="Snooze selected" onClick={() => doSnooze("Tomorrow, Fri 9:00 AM")} className={iconBtn}><Clock size={15} strokeWidth={1.6} /></button>
                <button type="button" aria-label="Resolve selected" onClick={doResolve} className={iconBtn}><Check size={15} strokeWidth={1.6} /></button>
                <button type="button" aria-label="Clear selection" onClick={() => setChecked(new Set())} className={iconBtn}><X size={15} strokeWidth={1.6} /></button>
              </>} />
          </div>

          <div className={cn("min-w-0 flex-1", narrow && mobilePane === "list" && "hidden")}>
            {active && customer ? (
              <Thread labels={labels} c={active} customer={customer} agents={agents} current={current}
                tags={tags} index={activeIndex} total={rows.length} panelOpen={panelOpen}
                composerRef={composerRef} mode={mode} onMode={setMode}
                onPrev={() => step(-1)} onNext={() => step(1)}
                onAssign={doAssign} onSnooze={doSnooze} onResolve={doResolve} onReopen={doReopen}
                onTogglePanel={() => setPanelOpen((v) => !v)}
                onBack={narrow ? () => setMobilePane("list") : undefined}
                onSend={(body, m) => patch([active.id], (c) => ({ ...c, messages: [...c.messages, {
                  id: `m${Date.now()}`, author: current.name, role: m === "note" ? undefined : "You",
                  at: "Just now", kind: m === "note" ? "note" : "agent", body,
                }] }))} />
            ) : <p className="p-10 text-center text-[13px] text-muted">Select a conversation.</p>}
          </div>
        </div>

        {showPanelDocked ? (
          <div className="w-[320px] shrink-0 overflow-hidden rounded-panel border border-border bg-surface">{panel}</div>
        ) : null}
      </div>

      {panelOpen && width < 1080 ? (
        <div className="absolute inset-0 z-40">
          <button type="button" aria-label="Close customer panel" className="absolute inset-0 bg-foreground/30" onClick={() => setPanelOpen(false)} />
          <div className="absolute inset-y-0 end-0 w-[min(340px,92vw)] bg-surface shadow-raised">{panel}</div>
        </div>
      ) : null}

      <UndoToast toast={toast} undoLabel={labels.undo} onUndo={(snap) => { commit(snap); setToast(null); }} />
      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} title={labels.shortcuts} />
    </div>
  );
}
