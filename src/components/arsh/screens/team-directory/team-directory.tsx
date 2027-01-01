import { X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "./cn";
import { DIRECTORY_PEOPLE, DIRECTORY_TIME_OFF, statusOf } from "./data";
import { DEFAULT_LABELS, type TeamDirectoryLabels } from "./labels";
import { motionTokens, pickTransition } from "./motion";
import { OrgPage, TimeOffPage } from "./pages"; import { PeoplePage, type SortKey } from "./people";
import { ProfilePanel } from "./profile";
import { DirectoryHeader } from "./header";
import { Rail } from "./rail"; import { Sidebar } from "./sidebar";
import type { DirectoryPage, DirectoryPerson, DirectoryView, Team, TimeOffRequest } from "./types";

export interface TeamDirectoryProps {
  people?: DirectoryPerson[]; timeOff?: TimeOffRequest[]; viewerId?: string; workspaceName?: string; defaultView?: DirectoryView;
  defaultPage?: DirectoryPage; defaultSelectedId?: string; defaultProfileOpen?: boolean; labels?: Partial<TeamDirectoryLabels>;
  onPersonSelect?: (person: { id: string; name: string; team: Team }) => void; onInvite?: (invite: { email: string; team: Team }) => void;
  onManagerChange?: (personId: string, managerId: string) => void; onTimeOffDecision?: (requestId: string, decision: "approve" | "decline") => void;
  className?: string;
}


export function TeamDirectory(props: TeamDirectoryProps) {
  const L = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const reduced = useReducedMotion(); const [people, setPeople] = useState<DirectoryPerson[]>(props.people ?? DIRECTORY_PEOPLE);
  const [requests, setRequests] = useState<TimeOffRequest[]>(props.timeOff ?? DIRECTORY_TIME_OFF);
  const [page, setPage] = useState<DirectoryPage>(props.defaultPage ?? "people"); const [view, setView] = useState<DirectoryView>(props.defaultView ?? "grid");
  const [selectedId, setSelectedId] = useState<string | null>(props.defaultSelectedId ?? "marcus-johnson");
  const [profileOpen, setProfileOpen] = useState(props.defaultProfileOpen ?? false);
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(new Set(["nathan-cole", "jasmine-brooks"])); const [query, setQuery] = useState("");
  const [teamFilter, setTeamFilter] = useState(""); const [statusFilter, setStatusFilter] = useState("");
  const [officeFilter, setOfficeFilter] = useState<string | null>(null); const [listPage, setListPage] = useState(0);
  const [sortKey, setSortKey] = useState<SortKey>("name"); const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [collapsed, setCollapsed] = useState(false); const [sheet, setSheet] = useState(false);
  const [appearAway, setAppearAway] = useState(false); const [pendingInvites, setPendingInvites] = useState<Array<{ email: string; team: Team }>>([]);
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null); const [width, setWidth] = useState(1440);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const viewer = people.find((person) => person.id === (props.viewerId ?? "diane-foster")) ?? people[0]!;
  const selected = people.find((person) => person.id === selectedId) ?? viewer;
  const workspaceName = props.workspaceName ?? "Saltmarsh";
  const pendingCount = requests.filter((request) => request.status === "pending").length;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const announce = (message: string, undo?: () => void) => {
    window.clearTimeout(toastTimer.current);
    setToast({ message, undo });
    toastTimer.current = window.setTimeout(() => setToast(null), 6000);
  };

  const selectPerson = (person: DirectoryPerson) => {
    setSelectedId(person.id);
    setProfileOpen(true);
    setSheet(false);
    props.onPersonSelect?.({ id: person.id, name: person.name, team: person.team });
  };

  const goPage = (next: DirectoryPage) => { setPage(next); setSheet(false); };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = people.filter((person) =>
      (!q || `${person.name} ${person.role} ${person.team} ${person.office}`.toLowerCase().includes(q)) &&
      (!teamFilter || person.team === teamFilter) &&
      (!statusFilter || statusOf(person).kind === statusFilter) &&
      (!officeFilter || person.officeGroup === officeFilter));
    if (view === "list") {
      const value = (person: DirectoryPerson): string => {
        switch (sortKey) {
          case "team": return person.team;
          case "office": return person.office;
          case "status": return statusOf(person).card;
          case "reports": return people.find((c) => c.id === person.managerId)?.name ?? "";
          case "started": return new Date(person.started).toISOString();
          default: return person.name;
        }
      };
      list = [...list].sort((a, b) => value(a).localeCompare(value(b)) * sortDir);
    }
    return list;
  }, [people, query, teamFilter, statusFilter, officeFilter, view, sortKey, sortDir]);

  const isFiltered = Boolean(query || teamFilter || statusFilter || officeFilter);
  const clearFilters = () => {
    setQuery(""); setTeamFilter(""); setStatusFilter(""); setOfficeFilter(null); setListPage(0);
  };

  const managerChange = (personId: string, managerId: string) => {
    const before = people;
    setPeople(people.map((person) => person.id === personId ? { ...person, managerId } : person));
    props.onManagerChange?.(personId, managerId);
    const person = people.find((candidate) => candidate.id === personId);
    const manager = people.find((candidate) => candidate.id === managerId);
    announce(`${person?.name} now reports to ${manager?.name}`, () => setPeople(before));
  };

  const decision = (request: TimeOffRequest, kind: "approve" | "decline") => {
    const before = requests;
    setRequests(requests.map((candidate) => candidate.id === request.id
      ? { ...candidate, status: kind === "approve" ? "approved" as const : candidate.status }
      : candidate).filter((candidate) => !(candidate.id === request.id && kind === "decline")));
    props.onTimeOffDecision?.(request.id, kind);
    const person = people.find((candidate) => candidate.id === request.personId);
    announce(`${person?.name}'s ${request.kind.toLowerCase()} ${kind === "approve" ? "approved" : "declined"}`,
      () => setRequests(before));
  };

  const title = page === "people"
    ? officeFilter ?? L.teamDirectory
    : page === "org" ? L.orgChart : L.timeOff;
  const subtitle = page === "people"
    ? isFiltered ? L.of(String(filtered.length), people.length) : null
    : page === "org" ? L.teamsPeople(4, people.length)
    : L.waitingCount(pendingCount);

  const sidebar = (
    <Sidebar labels={L} workspaceName={workspaceName} page={page} onPage={goPage}
      people={people} pinned={people.filter((person) => pinnedIds.has(person.id))}
      viewer={viewer} timeOffCount={pendingCount} officeFilter={officeFilter}
      onOffice={(office) => { setOfficeFilter(office); setListPage(0); goPage("people"); }}
      onPerson={selectPerson}
      onTeam={(team) => { setTeamFilter(team); setListPage(0); goPage("people"); }}
      onFindPerson={() => { goPage("people"); requestAnimationFrame(() => searchRef.current?.focus()); }}
      onCollapse={width >= 900 ? () => setCollapsed(true) : undefined}
      onClose={width < 900 ? () => setSheet(false) : undefined}
      appearAway={appearAway} onAppearAway={setAppearAway} />
  );

  const profile = (
    <ProfilePanel labels={L} person={selected} viewer={viewer} people={people} timeOff={requests}
      pinned={pinnedIds.has(selected.id)}
      onTogglePin={() => setPinnedIds((prev) => {
        const next = new Set(prev);
        if (next.has(selected.id)) next.delete(selected.id); else next.add(selected.id);
        return next;
      })}
      onPerson={selectPerson} onManagerChange={managerChange}
      onClose={width < 1080 ? () => setProfileOpen(false) : undefined}
      announce={(message) => announce(message)} />
  );

  return (
    <div ref={rootRef}
      onKeyDown={(e) => {
        const target = e.target as HTMLElement;
        const typing = target.tagName === "INPUT" || target.tagName === "TEXTAREA";
        if (!typing && (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k"))) {
          e.preventDefault(); goPage("people");
          requestAnimationFrame(() => searchRef.current?.focus());
        }
      }}
      className={cn("relative flex h-full min-h-0 w-full bg-[color-mix(in_oklab,var(--foreground)_1.6%,var(--background))] font-sans text-[13px] leading-[18.2px] tracking-[-0.13px] text-foreground", props.className)}>
      {width >= 900 && !collapsed ? <aside className="w-[248px] shrink-0">{sidebar}</aside> : null}
      {width >= 900 && collapsed ? (
        <aside className="w-14 shrink-0">
          <Rail labels={L} page={page} onPage={goPage} viewer={viewer} onExpand={() => setCollapsed(false)} />
        </aside>
      ) : null}
      {width < 900 && sheet ? (
        <div className="fixed inset-0 z-40">
          <button type="button" aria-label={L.closeNavigation} className="absolute inset-0 bg-black/30" onClick={() => setSheet(false)} />
          <aside className="absolute inset-y-0 start-0 w-[288px] bg-[color-mix(in_oklab,var(--foreground)_1.6%,var(--background))] shadow-floating">{sidebar}</aside>
        </div>
      ) : null}

      <div className={cn("flex min-w-0 flex-1", width >= 900 && "gap-2 py-2 pe-2")}>
        <main className={cn("relative flex min-w-0 flex-1 flex-col overflow-hidden bg-surface",
          width >= 900 && "rounded-[12px] border border-border shadow-resting")}>
          <DirectoryHeader labels={L} title={title} subtitle={subtitle} page={page} view={view}
            onView={(next) => { setView(next); setListPage(0); }}
            profileOpen={profileOpen} onToggleProfile={() => setProfileOpen(!profileOpen)}
            onMenu={width < 900 ? () => setSheet(true) : undefined}
            onInvite={() => goPage("people")} wide={width >= 900} />

          {page === "people" ? (
            <PeoplePage labels={L} workspaceName={workspaceName} view={view}
              people={filtered} allPeople={people} total={people.length}
              query={query} onQuery={(value) => { setQuery(value); setListPage(0); }}
              searchRef={searchRef}
              teamFilter={teamFilter} onTeamFilter={(value) => { setTeamFilter(value); setListPage(0); }}
              statusFilter={statusFilter} onStatusFilter={(value) => { setStatusFilter(value); setListPage(0); }}
              officeFilter={officeFilter} onClearOffice={() => { setOfficeFilter(null); setListPage(0); }}
              filtered={isFiltered} onClear={clearFilters}
              page={listPage} onPage={setListPage}
              sortKey={sortKey} sortDir={sortDir}
              onSort={(key) => {
                if (key === sortKey) setSortDir(sortDir === 1 ? -1 : 1);
                else { setSortKey(key); setSortDir(1); }
              }}
              selectedId={selectedId} profileOpen={profileOpen} pinnedIds={pinnedIds}
              onPerson={selectPerson} pendingInvites={pendingInvites}
              onInvite={(invite) => {
                setPendingInvites([...pendingInvites, invite]);
                props.onInvite?.(invite);
                announce(`Invite sent to ${invite.email}`);
              }}
              compact={width < 900} collapsed={collapsed} />
          ) : page === "org" ? (
            <OrgPage labels={L} people={people} selectedId={selectedId} profileOpen={profileOpen}
              onPerson={selectPerson} onManagerChange={managerChange} />
          ) : (
            <TimeOffPage labels={L} people={people} requests={requests}
              onPerson={selectPerson} onDecision={decision} />
          )}
        </main>

        {profileOpen && width >= 1080 ? (
          <motion.aside key={selected.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={pickTransition(reduced, { duration: motionTokens.duration.fast, ease: motionTokens.ease.standard })}
            className="w-[344px] shrink-0 overflow-hidden rounded-[12px] border border-border bg-surface shadow-resting">
            {profile}
          </motion.aside>
        ) : null}
      </div>

      {profileOpen && width < 1080 ? (
        <div className="fixed inset-0 z-40">
          <button type="button" aria-label={L.closeProfile} className="absolute inset-0 bg-black/30" onClick={() => setProfileOpen(false)} />
          <aside className="absolute inset-y-0 end-0 w-[min(390px,100%)] bg-surface shadow-floating">{profile}</aside>
        </div>
      ) : null}

      {toast ? (
        <div role="status" className="fixed bottom-5 start-1/2 z-50 flex h-11 -translate-x-1/2 items-center gap-3 rounded-[14px] bg-foreground px-4 text-[13px] leading-[18.2px] text-background shadow-floating rtl:translate-x-1/2">
          <span><bdi dir="auto">{toast.message}</bdi></span>
          {toast.undo ? (
            <button type="button" className="font-medium underline-offset-2 hover:underline"
              onClick={() => { toast.undo?.(); setToast(null); }}>{L.undo}</button>
          ) : null}
          <button type="button" aria-label={L.close} onClick={() => setToast(null)}
            className="grid size-6 place-items-center rounded-full opacity-70 hover:opacity-100">
            <X size={14} strokeWidth={1.6} />
          </button>
        </div>
      ) : null}
      <span aria-live="polite" className="sr-only">{toast?.message ?? ""}</span>
    </div>
  );
}