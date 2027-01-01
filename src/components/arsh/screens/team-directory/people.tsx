import { ArrowDown, ArrowUp, X } from "lucide-react";
import type { RefObject } from "react";
import { cn } from "./cn";
import { TEAMS, localTime } from "./data";
import {
  ChevronLeftGlyph, ChevronRightGlyph, HorizonGlyph, SearchGlyph,
  StarGlyph, SunGlyph, UserPlusGlyph,
} from "./glyphs";
import type { TeamDirectoryLabels } from "./labels";
import type { DirectoryPerson, DirectoryView, Team } from "./types";
import { InviteButton } from "./invite";
import { Orb, Picker, StatusLine, TeamIcon } from "./ui";

export type SortKey = "name" | "team" | "office" | "status" | "reports" | "started";

export interface PeopleProps {
  labels: TeamDirectoryLabels; workspaceName: string; view: DirectoryView; people: DirectoryPerson[]; allPeople: DirectoryPerson[];
  total: number; query: string; onQuery: (value: string) => void; searchRef: RefObject<HTMLInputElement | null>;
  teamFilter: string; onTeamFilter: (value: string) => void; statusFilter: string; onStatusFilter: (value: string) => void;
  officeFilter: string | null; onClearOffice: () => void; filtered: boolean; onClear: () => void; page: number;
  onPage: (page: number) => void; sortKey: SortKey; sortDir: 1 | -1; onSort: (key: SortKey) => void; selectedId: string | null;
  profileOpen: boolean; pinnedIds: Set<string>; onPerson: (person: DirectoryPerson) => void; pendingInvites: Array<{ email: string; team: Team }>;
  onInvite: (invite: { email: string; team: Team }) => void; compact: boolean; collapsed?: boolean;
}

const PAGE_SIZE = 6;

function SunIcon({ person }: { person: DirectoryPerson }) {
  return person.officeGroup === "New York"
    ? <HorizonGlyph size={16} className="text-[var(--tone-amber)]" />
    : <SunGlyph size={16} className="text-[var(--tone-amber)]" />;
}

function PersonCard({ person, selected, pinned, onSelect }: {
  person: DirectoryPerson; selected: boolean; pinned: boolean; onSelect: () => void;
}) {
  return (
    <button type="button" role="option" aria-selected={selected} onClick={onSelect}
      className={cn("rounded-[12px] border border-border px-3 pb-[11px] pt-3 text-start shadow-resting transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_2%,var(--surface))] max-[899px]:pb-[10px] max-[899px]:pt-[11px]",
        selected ? "bg-[color-mix(in_oklab,var(--foreground)_7%,var(--surface))] hover:bg-[color-mix(in_oklab,var(--foreground)_7%,var(--surface))]" : "bg-surface")}>
      <span className="flex items-center gap-4">
        <Orb person={person} size={44} />
        <span className="min-w-0">
          <span className="flex items-center gap-1.5 text-[13px] font-medium leading-[18.2px] text-foreground">
            <span className="truncate"><bdi dir="auto">{person.name}</bdi></span>
            {pinned ? <StarGlyph size={14} className="text-muted" /> : null}
          </span>
          <span className="block truncate text-[12px] leading-[16.8px] text-secondary">
            <bdi dir="auto">{person.role}</bdi>
          </span>
        </span>
      </span>
      <span className="mt-[18px] flex items-center gap-1.5 border-t border-border-subtle pt-3 max-[899px]:mt-[15px] text-[12px] leading-[16.8px] text-secondary">
        <SunIcon person={person} />
        <span><bdi dir="auto">{person.office}</bdi></span>
        <span className="text-muted"><bdi dir="ltr">{localTime(person)}</bdi></span>
        <span className="ms-auto"><StatusLine person={person} /></span>
      </span>
    </button>
  );
}

export function PeoplePage(p: PeopleProps) {
  const L = p.labels;
  const pageCount = Math.max(1, Math.ceil(p.people.length / PAGE_SIZE));
  const page = Math.min(p.page, pageCount - 1);
  const visible = p.people.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const managerName = (person: DirectoryPerson) =>
    p.allPeople.find((candidate) => candidate.id === person.managerId)?.name ?? "No one";

  const inviteRow = (
    <div className="flex items-center gap-3">
      <InviteButton {...p} />
      <span className="flex-1" />
      {p.people.length > PAGE_SIZE ? (
        <>
          <span className="text-[12px] leading-[16.8px] text-muted">
            <bdi dir="ltr">{`${page * PAGE_SIZE + 1}–${Math.min(p.people.length, page * PAGE_SIZE + PAGE_SIZE)} of ${p.people.length}`}</bdi>
          </span>
          <button type="button" aria-label={L.previousPeople} disabled={page === 0}
            onClick={() => p.onPage(page - 1)}
            className="grid size-8 place-items-center rounded-[12px] text-secondary transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground disabled:opacity-40">
            <ChevronLeftGlyph size={16} className="rtl:-scale-x-100" />
          </button>
          <button type="button" aria-label={L.nextPeople} disabled={page >= pageCount - 1}
            onClick={() => p.onPage(page + 1)}
            className="grid size-8 place-items-center rounded-[12px] text-secondary transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground disabled:opacity-40">
            <ChevronRightGlyph size={16} className="rtl:-scale-x-100" />
          </button>
        </>
      ) : null}
    </div>
  );

  const columns: Array<{ key: SortKey; label: string; className?: string }> = [
    { key: "name", label: L.name },
    { key: "team", label: L.team },
    { key: "office", label: L.office },
    { key: "status", label: L.status },
    { key: "reports", label: L.reportsTo, className: "max-[759px]:hidden" },
    { key: "started", label: L.started, className: "max-[759px]:hidden" },
  ];

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-7 pb-7 pt-6 max-[899px]:px-4 max-[899px]:pt-4">
      {p.compact ? <div className="mb-4">{inviteRow}</div> : null}
      <div className="flex flex-wrap items-center gap-1.5 max-[899px]:gap-2">
        <span className="relative max-[899px]:w-full">
          <SearchGlyph size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
          <input ref={p.searchRef} type="search" value={p.query} aria-label={L.searchPeople}
            placeholder={L.findTeammate} onChange={(e) => p.onQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Escape") p.onQuery(""); }}
            className="h-[30px] w-[264px] rounded-[14px] bg-transparent pe-8 ps-6 text-[13px] leading-[18.2px] text-foreground outline-none placeholder:text-muted max-[899px]:w-full" />
          {!p.compact && !p.query ? (
            <kbd aria-hidden="true" className="pointer-events-none absolute end-2 top-1/2 grid size-[18px] -translate-y-1/2 place-items-center rounded-[5px] border border-border bg-surface text-[11px] leading-none text-muted shadow-resting">/</kbd>
          ) : null}
        </span>
        <span className="flex gap-1.5 max-[899px]:w-full max-[899px]:gap-2">
          <Picker ariaLabel={L.team} value={p.teamFilter} onChange={p.onTeamFilter}
            className="max-[899px]:flex-1"
            options={[{ value: "", label: L.allTeams }, ...TEAMS.map((team) => ({ value: team, label: team }))]} />
          <Picker ariaLabel={L.status} value={p.statusFilter} onChange={p.onStatusFilter}
            className="max-[899px]:flex-1"
            options={[{ value: "", label: L.allStatuses },
              ...Object.entries(L.statusOptions).map(([value, label]) => ({ value, label }))]} />
        </span>
        {p.officeFilter ? (
          <span className="flex h-10 items-center gap-1.5 rounded-[14px] border border-border bg-surface ps-3 pe-1.5 text-[13px] leading-[18.2px] text-foreground">
            <SunGlyph size={16} className="text-[var(--tone-amber)]" />
            <bdi dir="auto">{p.officeFilter}</bdi>
            <button type="button" aria-label={L.clear} onClick={p.onClearOffice}
              className="grid size-6 place-items-center rounded-[8px] text-secondary hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground">
              <X size={14} strokeWidth={1.6} />
            </button>
          </span>
        ) : null}
        {p.filtered ? (
          <button type="button" onClick={p.onClear}
            className="h-10 rounded-[14px] px-2 text-[13px] leading-[18.2px] text-secondary transition-colors hover:text-foreground">
            {L.clear}
          </button>
        ) : null}
      </div>

      {p.view === "grid" ? (
        <div role="listbox" aria-label={L.people}
          className={cn("mt-9 grid gap-2 max-[899px]:mt-8",
            p.profileOpen ? "grid-cols-3 max-[1199px]:grid-cols-2" : p.collapsed ? "grid-cols-5 max-[1199px]:grid-cols-4" : "grid-cols-4 max-[1199px]:grid-cols-3",
            "max-[899px]:grid-cols-1")}>
          {visible.map((person) => (
            <PersonCard key={person.id} person={person}
              selected={p.profileOpen && p.selectedId === person.id}
              pinned={p.pinnedIds.has(person.id)} onSelect={() => p.onPerson(person)} />
          ))}
        </div>
      ) : (
        <div className="mt-9 overflow-hidden rounded-[12px] border border-border bg-surface shadow-resting max-[899px]:mt-8">
          <div role="table" aria-label={L.people} className="min-w-0">
            <div role="row" className="grid grid-cols-[263px_183px_159px_178px_179px_1fr] border-b border-border-subtle max-[1199px]:grid-cols-[220px_150px_130px_150px_150px_1fr] max-[759px]:grid-cols-[1fr_120px]">
              {columns.map((column) => (
                <span key={column.key} role="columnheader"
                  aria-sort={p.sortKey === column.key ? (p.sortDir === 1 ? "ascending" : "descending") : undefined}
                  className={cn("ps-[15px]", column.className)}>
                  <button type="button" onClick={() => p.onSort(column.key)}
                    className="flex h-[37px] items-center gap-1 rounded-[12px] px-3 text-[12px] leading-[16.8px] text-muted transition-colors hover:text-foreground">
                    {column.label}
                    {p.sortKey === column.key
                      ? p.sortDir === 1
                        ? <ArrowUp size={12} strokeWidth={1.8} />
                        : <ArrowDown size={12} strokeWidth={1.8} />
                      : null}
                  </button>
                </span>
              ))}
            </div>
            {visible.map((person) => (
              <button key={person.id} type="button" onClick={() => p.onPerson(person)}
                className={cn("grid h-[54px] w-full grid-cols-[263px_183px_159px_178px_179px_1fr] items-center border-b border-border-subtle text-start transition-colors last:border-b-0 hover:bg-[color-mix(in_oklab,var(--foreground)_2%,transparent)] max-[1199px]:grid-cols-[220px_150px_130px_150px_150px_1fr] max-[759px]:grid-cols-[1fr_120px]",
                  p.profileOpen && p.selectedId === person.id && "bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]")}>
                <span className="flex min-w-0 items-center gap-3 ps-[15px]">
                  <Orb person={person} size={32} />
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium leading-[18.2px] text-foreground">
                      <bdi dir="auto">{person.name}</bdi>
                    </span>
                    <span className="block truncate text-[12px] leading-[16.8px] text-secondary">
                      <bdi dir="auto">{person.role}</bdi>
                    </span>
                  </span>
                </span>
                <span className="flex items-center gap-2 ps-[15px] text-[13px] leading-[18.2px] text-secondary max-[759px]:hidden">
                  <TeamIcon team={person.team} size={16} /><bdi dir="auto">{person.team}</bdi>
                </span>
                <span className="ps-[15px] text-[13px] leading-[18.2px] text-secondary max-[759px]:hidden">
                  <bdi dir="auto">{person.office}</bdi>{" "}
                  <span className="text-muted"><bdi dir="ltr">{localTime(person)}</bdi></span>
                </span>
                <span className="ps-[15px]"><StatusLine person={person} /></span>
                <span className="truncate ps-[15px] text-[13px] leading-[18.2px] text-secondary max-[759px]:hidden">
                  <bdi dir="auto">{managerName(person)}</bdi>
                </span>
                <span className="ps-[15px] text-[13px] leading-[18.2px] text-secondary max-[759px]:hidden">
                  <bdi dir="ltr">{person.started.replace(/, \d{4}$/, "")} {person.started.slice(-4)}</bdi>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {p.pendingInvites.length ? (
        <div className="mt-6">
          <h2 className="text-[13px] font-medium leading-[18.2px] text-foreground">
            {L.pendingInvites} <span className="font-normal text-muted">{p.pendingInvites.length}</span>
          </h2>
          <div className="mt-2 overflow-hidden rounded-[12px] border border-border bg-surface shadow-resting">
            {p.pendingInvites.map((invite) => (
              <div key={invite.email} className="flex h-[52px] items-center gap-3 border-b border-border-subtle px-3.5 last:border-b-0">
                <UserPlusGlyph size={16} className="text-muted" />
                <span className="min-w-0 flex-1 truncate text-[13px] leading-[18.2px] text-foreground">
                  <bdi dir="ltr">{invite.email}</bdi>
                </span>
                <span className="flex items-center gap-2 text-[13px] leading-[18.2px] text-secondary">
                  <TeamIcon team={invite.team} size={16} /><bdi dir="auto">{invite.team}</bdi>
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {!p.compact ? <div className="mt-6">{inviteRow}</div> : null}
    </div>
  );
}
