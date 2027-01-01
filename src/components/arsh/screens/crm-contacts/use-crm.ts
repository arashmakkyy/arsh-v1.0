import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SAMPLE_CONTACTS, SAMPLE_OWNERS, SAMPLE_TASKS, SAMPLE_TODAY } from "./data";
import { companyRowsOf, dealRowsOf, followUpsOf, isColdOf, openPipelineOf } from "./derive";
import type { ColumnId } from "./people-table";
import { DEFAULT_WIDTHS } from "./people-table";
import {
  DEFAULT_LABELS, type CrmContact, type CrmContactsLabels, type CrmPage,
  type CrmStatus, type CrmTask, type CrmView,
} from "./types";
import type { CrmContactsProps } from "./crm-contacts";

const DEFAULT_COLUMNS: ColumnId[] = ["person", "company", "status", "pipeline", "lastTouch"];

export function useCrm(props: CrmContactsProps) {
  const L: CrmContactsLabels = { ...DEFAULT_LABELS, ...props.labels };
  const stages = props.stages ?? ["Qualified", "Proposal", "Negotiation", "Won"];
  const today = props.today ?? SAMPLE_TODAY;
  const currentUser = props.currentUser ?? "Ryan Sullivan";
  const owners = props.owners ?? SAMPLE_OWNERS;
  const locale = props.locale ?? "en-US";

  const [innerContacts, setInnerContacts] = useState<CrmContact[]>(props.defaultContacts ?? SAMPLE_CONTACTS);
  const contacts = props.contacts ?? innerContacts;
  const [tasks, setTasks] = useState<CrmTask[]>(props.defaultTasks ?? SAMPLE_TASKS);
  const [page, setPage] = useState<CrmPage>(props.defaultPage ?? "people");
  const [view, setView] = useState<CrmView>(props.defaultView ?? "all");
  const [innerSelected, setInnerSelected] = useState<string>(props.defaultSelectedId ?? contacts[0]?.id ?? "");
  const selectedId = props.selectedId ?? innerSelected;
  const [panelOpen, setPanelOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [followOpen, setFollowOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Set<CrmStatus>>(new Set());
  const [ownerFilter, setOwnerFilter] = useState<Set<string>>(new Set());
  const [columns, setColumns] = useState<ColumnId[]>(DEFAULT_COLUMNS);
  const [widths, setWidths] = useState(DEFAULT_WIDTHS);
  const [sortKey, setSortKey] = useState<ColumnId>("lastTouch");
  const [sortDir, setSortDir] = useState<1 | -1>(-1);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [deleted, setDeleted] = useState<CrmContact[] | null>(null);
  const [copied, setCopied] = useState(false);
  const [csvState, setCsvState] = useState<"idle" | "copied" | "failed">("idle");
  const [logged, setLogged] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [width, setWidth] = useState(1440);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const updateContacts = useCallback((next: CrmContact[]) => {
    setInnerContacts(next);
    props.onContactsChange?.(next);
  }, [props]);
  const patchContact = useCallback(
    (id: string, patch: Partial<CrmContact>) =>
      updateContacts(contacts.map((c) => (c.id === id ? { ...c, ...patch } : c))),
    [contacts, updateContacts],
  );
  const select = useCallback((id: string, open = true) => {
    setInnerSelected(id);
    props.onSelectedChange?.(id);
    if (open) { setCreating(false); setPanelOpen(true); }
    setCopied(false);
    setLogged(false);
  }, [props]);

  const money = useCallback(
    (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency: props.currency ?? "USD", maximumFractionDigits: 0 }).format(n),
    [locale, props.currency],
  );
  const fmtDate = useCallback((iso?: string) => {
    if (!iso) return "";
    const d = new Date(`${iso}T00:00:00Z`);
    const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", timeZone: "UTC" };
    if (d.getUTCFullYear() !== new Date(`${today}T00:00:00Z`).getUTCFullYear()) opts.year = "numeric";
    return new Intl.DateTimeFormat(locale, opts).format(d);
  }, [locale, today]);
  const ownerHue = useCallback((name: string) => owners.find((o) => o.name === name)?.hue, [owners]);
  const openPipeline = useCallback((c: CrmContact) => openPipelineOf(c, stages.length), [stages.length]);
  const isCold = useCallback((c: CrmContact) => isColdOf(c, today), [today]);

  const viewRows = useMemo(() => {
    const rows = contacts.filter((c) => {
      if (view === "mine" && c.owner !== currentUser) return false;
      if (view === "starred" && !c.starred) return false;
      if (view === "cold" && !isCold(c)) return false;
      if (statusFilter.size && !statusFilter.has(c.tag)) return false;
      if (ownerFilter.size && !ownerFilter.has(c.owner)) return false;
      if (query && !`${c.name} ${c.company} ${c.email}`.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
    const key = (c: CrmContact): string | number =>
      sortKey === "person" ? c.name : sortKey === "company" ? c.company : sortKey === "status" ? c.tag
      : sortKey === "owner" ? c.owner : sortKey === "pipeline" ? openPipeline(c) : sortKey === "email" ? c.email
      : sortKey === "source" ? (c.source ?? "") : sortKey === "phone" ? c.phone
      : sortKey === "location" ? c.location : (c.lastContactAt ?? "");
    return [...rows].sort((a, b) => {
      const ka = key(a); const kb = key(b);
      const cmp = typeof ka === "number" && typeof kb === "number" ? ka - kb : String(ka).localeCompare(String(kb));
      return cmp * sortDir;
    });
  }, [contacts, view, statusFilter, ownerFilter, query, sortKey, sortDir, currentUser, isCold, openPipeline]);

  const selected = contacts.find((c) => c.id === selectedId) ?? contacts[0];
  const companyRows = useMemo(() => companyRowsOf(contacts, stages.length), [contacts, stages.length]);
  const dealRows = useMemo(() => dealRowsOf(contacts), [contacts]);
  const openDeals = dealRows.filter((d) => d.stage < stages.length - 1).length;
  const dueCount = tasks.filter((t) => !t.done && t.due <= today).length;
  const counts = {
    contacts: contacts.length, companies: companyRows.length, deals: openDeals,
    tasks: tasks.filter((t) => !t.done).length,
    mine: contacts.filter((c) => c.owner === currentUser).length,
    favorites: contacts.filter((c) => c.starred).length, cold: contacts.filter(isCold).length,
  };
  const followUps = useMemo(
    () => followUpsOf(tasks, contacts, today, L, fmtDate),
    [tasks, contacts, today, L, fmtDate],
  );

  const isMobile = width < 600;
  const isNarrow = width < 900;
  const panelBeside = width >= 1080;
  const showSidebar = !isNarrow && sidebarOpen;
  const showPanel = (panelOpen || creating) && !!selected;

  const toggleIn = <T,>(set: Set<T>, v: T): Set<T> => {
    const next = new Set(set);
    if (next.has(v)) next.delete(v); else next.add(v);
    return next;
  };
  const toggleCheck = (id: string) => setChecked((prev) => toggleIn(prev, id));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === "Escape") {
        if (query) setQuery("");
        else if (!panelBeside) setPanelOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [query, panelBeside]);

  const onKeyNav = (e: React.KeyboardEvent) => {
    const idx = viewRows.findIndex((c) => c.id === selectedId);
    const move = (next: number) => {
      const row = viewRows[Math.max(0, Math.min(viewRows.length - 1, next))];
      if (row) select(row.id, panelBeside ? panelOpen : false);
    };
    if (e.key === "ArrowDown" || e.key === "j" || e.key === "J") { e.preventDefault(); move(idx + 1); }
    else if (e.key === "ArrowUp" || e.key === "k" || e.key === "K") { e.preventDefault(); move(idx - 1); }
    else if (e.key === "Home") { e.preventDefault(); move(0); }
    else if (e.key === "End") { e.preventDefault(); move(viewRows.length - 1); }
    else if (e.key === "Enter") { e.preventDefault(); if (selected) select(selected.id); }
    else if ((e.key === " " || e.key === "x" || e.key === "X") && selected) { e.preventDefault(); toggleCheck(selected.id); }
    else if ((e.key === "s" || e.key === "S") && selected) patchContact(selected.id, { starred: !selected.starred });
  };

  const copyCsv = async () => {
    const header = "Name,Company,Status,Owner,Email,Phone,Location,Open pipeline,Last touch";
    const lines = viewRows.map((c) =>
      [c.name, c.company, c.tag, c.owner, c.email, c.phone, c.location, openPipeline(c), c.lastContact]
        .map((v) => `"${String(v).replaceAll('"', '""')}"`).join(","));
    try {
      await navigator.clipboard.writeText([header, ...lines].join("\n"));
      setCsvState("copied");
    } catch { setCsvState("failed"); }
    setTimeout(() => setCsvState("idle"), 2200);
  };

  return {
    L, stages, today, currentUser, owners, locale, contacts, tasks, setTasks, page, setPage,
    view, setView, selectedId, panelOpen, setPanelOpen, creating, setCreating, sidebarOpen,
    setSidebarOpen, followOpen, setFollowOpen, compact, setCompact, query, setQuery,
    statusFilter, setStatusFilter, ownerFilter, setOwnerFilter, columns, setColumns, widths,
    setWidths, sortKey, setSortKey, sortDir, setSortDir, checked, setChecked, deleted,
    setDeleted, copied, setCopied, csvState, logged, setLogged, announce, setAnnounce, width, rootRef, searchRef,
    updateContacts, patchContact, select, money, fmtDate, ownerHue, openPipeline, isCold,
    viewRows, selected, companyRows, dealRows, openDeals, dueCount, counts, followUps,
    isMobile, isNarrow, panelBeside, showSidebar, showPanel, toggleIn, toggleCheck, onKeyNav,
    copyCsv, DEFAULT_COLUMNS,
  };
}
