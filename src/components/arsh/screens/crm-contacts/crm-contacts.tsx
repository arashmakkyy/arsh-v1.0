import { useState } from "react"; import { MobileChips, MobileList, ScreenHeader } from "./chrome"; import { cn } from "./cn";
import { NewContactForm } from "./new-contact";
import { CompaniesPage, DealsPage } from "./pages"; import { COLUMN_ORDER, DEFAULT_WIDTHS, PeopleTable } from "./people-table";
import { RecordPanel } from "./record"; import { Sidebar } from "./sidebar";
import { TasksPage } from "./tasks"; import { PeopleToolbar } from "./toolbar";
import { useCrm } from "./use-crm"; import type { CrmContact, CrmContactsLabels, CrmOwner, CrmPage, CrmTask, CrmView } from "./types";

export interface CrmContactsProps {
  contacts?: CrmContact[];
  defaultContacts?: CrmContact[];
  onContactsChange?: (contacts: CrmContact[]) => void;
  stages?: string[];
  selectedId?: string;
  defaultSelectedId?: string;
  onSelectedChange?: (id: string) => void;
  currentUser?: string;
  currentUserEmail?: string;
  owners?: CrmOwner[];
  defaultTasks?: CrmTask[];
  onTasksChange?: (tasks: CrmTask[]) => void;
  today?: string;
  workspace?: string;
  monthlyTarget?: number;
  defaultView?: CrmView;
  defaultPage?: CrmPage;
  currency?: string;
  locale?: string;
  title?: string;
  labels?: Partial<CrmContactsLabels>;
  className?: string;
}



export function CrmContacts(props: CrmContactsProps) {
  const {
    L, stages, today, currentUser, owners, locale, contacts, tasks, setTasks, page, setPage,
    view, setView, selectedId, panelOpen, setPanelOpen, creating, setCreating, setSidebarOpen, followOpen, setFollowOpen, compact, setCompact, query, setQuery,
    statusFilter, setStatusFilter, ownerFilter, setOwnerFilter, columns, setColumns, widths,
    setWidths, sortKey, setSortKey, sortDir, setSortDir, checked, setChecked, deleted, setDeleted,
    copied, setCopied, csvState, logged, setLogged, announce, setAnnounce, rootRef, searchRef,
    updateContacts, patchContact, select, money, fmtDate, ownerHue, openPipeline, isCold, 
    viewRows, selected, companyRows, dealRows, openDeals, dueCount, counts, followUps, isMobile,
    isNarrow, panelBeside, showSidebar, showPanel, toggleIn, toggleCheck, onKeyNav, copyCsv, DEFAULT_COLUMNS,
  } = useCrm(props);
  const pageTitle = page === "people" ? (props.title ?? L.contacts)
    : page === "companies" ? L.companies : page === "deals" ? L.deals : L.tasks;
  const pageMeta = page === "people" ? `${contacts.length} ${L.people}`
    : page === "companies" ? `${companyRows.length} companies`
    : page === "deals" ? `${openDeals} ${L.open}` : `${dueCount} ${L.dueOrOverdue}`;
  const [sheetOpen, setSheetOpen] = useState(false);
  const goPage = (p: typeof page) => { setPage(p); setPanelOpen(false); setCreating(false); setSheetOpen(false); };
  const openContact = (id: string) => { setPage("people"); setSheetOpen(false); select(id); };

  const sidebar = (
    <Sidebar
      labels={L} workspace={props.workspace ?? "Vela"} page={page} view={view} counts={counts}
      followUps={followUps} followOpen={followOpen} currentUser={currentUser}
      currentUserEmail={props.currentUserEmail ?? "ryan@vela.so"} currentHue={ownerHue(currentUser)}
      compact={compact} onPage={goPage} onView={setView}
      onToggleFollow={() => setFollowOpen((v) => !v)} onOpenContact={openContact}
      onCollapse={() => { setSidebarOpen(false); setSheetOpen(false); }} onToggleCompact={() => setCompact((v) => !v)}
    />
  );

  const panel = selected && (creating ? (
    <NewContactForm
      labels={L} owners={owners.map((o) => o.name)} currentUser={currentUser}
      onCancel={() => { setCreating(false); setPanelOpen(false); }}
      onCreate={(c) => { updateContacts([c, ...contacts]); setCreating(false); select(c.id); setAnnounce(c.name); }}
    />
  ) : (
    <RecordPanel
      key={selected.id} labels={L} contact={selected} stages={stages}
      owners={owners.map((o) => o.name)} ownerHue={ownerHue} money={money} fmtDate={fmtDate}
      copied={copied} logged={logged}
      onStar={() => patchContact(selected.id, { starred: !selected.starred })}
      onStatus={(s) => patchContact(selected.id, { tag: s })}
      onOwner={(name) => patchContact(selected.id, { owner: name })}
      onCopyEmail={async () => {
        try { await navigator.clipboard.writeText(selected.email); setCopied(true); setAnnounce(L.copied); }
        catch { setAnnounce(L.failed); }
      }}
      onLogCall={() => {
        setLogged(true);
        patchContact(selected.id, {
          lastContact: L.today, lastContactAt: today,
          activity: [{ id: `a-${Date.now()}`, kind: "call", title: L.logCall, at: L.today, author: currentUser, date: L.today }, ...selected.activity],
        });
      }}
      onAddNote={(title, body) => patchContact(selected.id, {
        activity: [{ id: `a-${Date.now()}`, kind: "note", title, body, at: L.today, author: currentUser, date: L.today }, ...selected.activity],
      })}
      onMoveDeal={(dealId) => patchContact(selected.id, {
        deals: selected.deals.map((d) => (d.id === dealId ? { ...d, stage: Math.min(stages.length - 1, d.stage + 1) } : d)),
      })}
    />
  ));

  const wonThisMonth = dealRows
    .filter((d) => d.stage >= stages.length - 1 && (d.closeDate ?? "").startsWith(today.slice(0, 7)))
    .reduce((s, d) => s + d.amount, 0);
  const monthName = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" })
    .format(new Date(`${today}T00:00:00Z`));

  return (
    <div
      ref={rootRef}
      className={cn(
        "flex h-full min-h-0 w-full bg-[color-mix(in_oklab,var(--surface-muted)_55%,var(--background))] font-sans text-[13px] leading-[18.2px] tracking-[-0.13px] text-foreground",
        props.className,
      )}
    >
      <span aria-live="polite" className="sr-only">{announce}</span>
      {showSidebar && sidebar}
      {isNarrow && sheetOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div className="shadow-[0_12px_32px_oklch(0_0_0/0.18)]">{sidebar}</div>
          <button type="button" aria-label="Close sidebar" className="flex-1 bg-[oklch(0_0_0/0.32)]" onClick={() => setSheetOpen(false)} />
        </div>
      )}
      <div className={cn("flex min-w-0 flex-1 gap-2", isMobile ? "p-0" : "p-2 ps-0")}>
        <main className={cn("flex min-w-0 flex-1 flex-col bg-surface", !isMobile && "rounded-[12px] border border-border shadow-[0_1px_2px_oklch(0_0_0/0.035)]")}>
          <ScreenHeader
            labels={L} page={page} title={pageTitle} meta={pageMeta} workspace={props.workspace ?? "Vela"}
            isMobile={isMobile} isNarrow={isNarrow} showSidebar={showSidebar} panelOpen={panelOpen}
            csvState={csvState} onOpenSidebar={() => (isNarrow ? setSheetOpen(true) : setSidebarOpen(true))} onCopyCsv={copyCsv}
            onNew={() => { setCreating(true); setPanelOpen(true); }}
            onViewPeople={() => goPage("people")}
            onTogglePanel={() => { setCreating(false); setPanelOpen((v) => !v); }}
          />
          {page === "people" && isMobile && (
            <MobileChips labels={L} view={view} counts={counts} onView={setView} />
          )}
          {page === "people" && (
            <PeopleToolbar
              labels={L} isMobile={isMobile} query={query} searchRef={searchRef}
              statusFilter={statusFilter} ownerFilter={ownerFilter} owners={owners}
              currentUser={currentUser} columns={columns} checkedCount={checked.size}
              hasDeleted={!!deleted} onQuery={setQuery}
              onToggleStatus={(s) => setStatusFilter((prev) => toggleIn(prev, s))}
              onToggleOwner={(name) => setOwnerFilter((prev) => toggleIn(prev, name))}
              onToggleColumn={(id) => setColumns((prev) => prev.includes(id)
                ? prev.filter((x) => x !== id)
                : COLUMN_ORDER.filter((x) => x === "person" || prev.includes(x) || x === id))}
              onResetColumns={() => { setColumns(DEFAULT_COLUMNS); setWidths(DEFAULT_WIDTHS); }}
              onFavorite={() => updateContacts(contacts.map((c) => (checked.has(c.id) ? { ...c, starred: true } : c)))}
              onSetStatus={(s) => updateContacts(contacts.map((c) => (checked.has(c.id) ? { ...c, tag: s } : c)))}
              onDelete={() => {
                const removed = contacts.filter((c) => checked.has(c.id));
                setDeleted(removed);
                updateContacts(contacts.filter((c) => !checked.has(c.id)));
                setChecked(new Set());
                setAnnounce(`${removed.length} ${L.delete}`);
              }}
              onClearSelection={() => setChecked(new Set())}
              onUndo={() => { if (deleted) updateContacts([...contacts, ...deleted]); setDeleted(null); }}
            />
          )}
          {page === "people" && (isMobile ? (
            <MobileList rows={viewRows} selectedId={selectedId} onOpen={(id) => select(id)} />
          ) : (
            <PeopleTable
              labels={L} rows={viewRows} columns={columns} widths={widths} sortKey={sortKey}
              sortDir={sortDir} selectedId={selectedId} activeId={selectedId} checked={checked}
              compact={compact} money={money} openPipeline={openPipeline} isCold={isCold}
              ownerHue={ownerHue}
              onSort={(k) => { if (sortKey === k) setSortDir((d) => (d === 1 ? -1 : 1)); else { setSortKey(k); setSortDir(1); } }}
              onResize={(k, w) => setWidths((prev) => ({ ...prev, [k]: w }))}
              onOpen={(id) => select(id)} onCheck={toggleCheck}
              onCheckAll={() => setChecked(viewRows.every((r) => checked.has(r.id)) ? new Set() : new Set(viewRows.map((r) => r.id)))}
              onStar={(id) => { const c = contacts.find((x) => x.id === id); if (c) patchContact(id, { starred: !c.starred }); }}
              onKeyNav={onKeyNav}
            />
          ))}
          {page === "companies" && (
            <CompaniesPage labels={L} rows={companyRows} money={money} ownerHue={ownerHue} onOpen={openContact} />
          )}
          {page === "deals" && (
            <DealsPage labels={L} rows={dealRows} stages={stages} money={money} fmtDate={fmtDate} ownerHue={ownerHue} onOpen={openContact} />
          )}
          {page === "tasks" && selected && (
            <TasksPage
              labels={L} tasks={tasks} contacts={contacts} today={today} fmtDate={fmtDate}
              selectedName={selected.name}
              onToggle={(id) => {
                const next = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
                setTasks(next); props.onTasksChange?.(next);
              }}
              onAdd={(title) => {
                const next = [...tasks, { id: `t-${Date.now()}`, title, contactId: selected.id, due: today }];
                setTasks(next); props.onTasksChange?.(next);
              }}
              onOpen={openContact}
            />
          )}
          {page !== "tasks" && (<footer className="flex h-9 shrink-0 items-center justify-between gap-3 border-t border-border-subtle px-5 text-[12.5px] text-muted">
            {page === "people" && (<>
              <span className="tabular-nums"><bdi dir="ltr">{viewRows.length} {L.ofPeople} {contacts.length} {L.people}</bdi></span>
              <span className="tabular-nums">
                <bdi dir="ltr">
                  {L.openPipeline}{" "}
                  <strong className="font-medium text-foreground">{money(viewRows.reduce((s, c) => s + openPipeline(c), 0))}</strong>
                </bdi>
              </span>
            </>)}
            {page === "companies" && (<>
              <span className="tabular-nums"><bdi dir="ltr">{companyRows.length} companies</bdi></span>
              <span><bdi dir="auto">{L.openCompanyHint}</bdi></span>
            </>)}
            {page === "deals" && (<>
              <span className="tabular-nums">
                {dealRows.length} deals,{" "}
                <strong className="font-medium text-foreground"><bdi dir="ltr">{money(dealRows.reduce((s, d) => s + d.amount, 0))}</bdi></strong>
              </span>
              <span className="tabular-nums">
                <bdi dir="auto">{L.wonIn} {monthName}</bdi>{" "}
                <strong className="font-medium text-foreground"><bdi dir="ltr">{money(wonThisMonth)}</bdi></strong>{" "}
                {L.of} <bdi dir="ltr">{money(props.monthlyTarget ?? 250000)}</bdi>
              </span>
            </>)}
          </footer>)}
        </main>
        {showPanel && panelBeside && (
          <section
            aria-label={creating ? L.newContact : selected?.name}
            className="w-[380px] shrink-0 overflow-hidden rounded-[12px] border border-border bg-surface shadow-[0_1px_2px_oklch(0_0_0/0.035)]"
          >
            {panel}
          </section>
        )}
      </div>
      {showPanel && !panelBeside && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <button type="button" aria-label="Close record" className="flex-1 bg-[oklch(0_0_0/0.32)]" onClick={() => { setPanelOpen(false); setCreating(false); }} />
          <section
            aria-label={creating ? L.newContact : selected?.name}
            className="w-[min(380px,92vw)] shrink-0 overflow-hidden bg-surface shadow-[0_12px_32px_oklch(0_0_0/0.18)]"
          >
            {panel}
          </section>
        </div>
      )}
    </div>
  );
}
