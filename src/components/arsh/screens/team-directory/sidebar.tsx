import { Moon, User, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";
import { OFFICES, TEAMS, byRoster } from "./data";
import {
  CalendarGlyph, ChevronDownGlyph, ChevronRightGlyph, ClockGlyph, HorizonGlyph, OrgGlyph,
  PanelLeftGlyph, PeopleGlyph, PinGlyph, SunGlyph, UpDownGlyph,
} from "./glyphs";
import type { TeamDirectoryLabels } from "./labels";
import type { DirectoryPage, DirectoryPerson, Team } from "./types";
import { Orb, TeamIcon, WorkspaceMark } from "./ui";

export interface SidebarProps {
  labels: TeamDirectoryLabels;
  workspaceName: string;
  page: DirectoryPage;
  onPage: (page: DirectoryPage) => void;
  people: DirectoryPerson[];
  pinned: DirectoryPerson[];
  viewer: DirectoryPerson;
  timeOffCount: number;
  officeFilter: string | null;
  onOffice: (office: string | null) => void;
  onPerson: (person: DirectoryPerson) => void;
  onTeam: (team: Team) => void;
  onFindPerson: () => void;
  onCollapse?: () => void;
  onClose?: () => void;
  appearAway: boolean;
  onAppearAway: (value: boolean) => void;
}

const rowCls = "flex h-8 w-full items-center gap-2.5 rounded-[8px] px-3 text-start text-[13px] leading-[18.2px] text-secondary transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]";
const activeCls = "bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] text-foreground";
const menuCls = "absolute z-50 rounded-[14px] border border-border bg-surface-raised p-1.5 shadow-floating";
const menuItemCls = "flex h-9 w-full items-center gap-2.5 rounded-[8px] px-2.5 text-start text-[13px] leading-[18.2px] text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]";

function SectionLabel({ icon, label, open, onToggle }: {
  icon: React.ReactNode; label: string; open: boolean; onToggle: () => void;
}) {
  return (
    <button type="button" aria-expanded={open} onClick={onToggle}
      className="ms-2 flex h-[22px] self-start items-center gap-2.5 rounded-[6px] px-1 text-[13px] leading-[18.2px] text-muted transition-colors hover:text-foreground">
      {icon}<span>{label}</span>
    </button>
  );
}

export function Sidebar(p: SidebarProps) {
  const L = p.labels;
  const [wsOpen, setWsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(true);
  const [deptOpen, setDeptOpen] = useState(true);
  const [officesOpen, setOfficesOpen] = useState(true);
  const [expandedTeam, setExpandedTeam] = useState<Team | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) { setWsOpen(false); setAccountOpen(false); }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const nav: Array<{ page: DirectoryPage; label: string; icon: typeof PeopleGlyph; count?: number }> = [
    { page: "people", label: L.people, icon: PeopleGlyph, count: p.people.length },
    { page: "org", label: L.orgChart, icon: OrgGlyph },
    { page: "timeoff", label: L.timeOff, icon: CalendarGlyph, count: p.timeOffCount },
  ];

  return (
    <div ref={rootRef} className="flex h-full min-h-0 flex-col px-2 pb-2 pt-2.5">
      <div className="relative flex items-center gap-[2px]">
        <button type="button" aria-haspopup="menu" aria-expanded={wsOpen} onClick={() => setWsOpen(!wsOpen)}
          className={cn("flex h-9 min-w-0 flex-1 items-center gap-2 rounded-[10px] ps-[9px] pe-2 text-start transition-colors", !p.onClose && "hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]",
            wsOpen && "bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)]")}>
          <WorkspaceMark size={24} className="text-foreground" />
          <span className="truncate text-[13px] font-medium leading-[18.2px] text-foreground">
            <bdi dir="auto">{p.workspaceName}</bdi>
          </span>
          <ChevronDownGlyph size={14} className="shrink-0 text-muted" />
        </button>
        {p.onClose ? (
          <button type="button" aria-label={L.closeNavigation} onClick={p.onClose}
            className="grid size-8 shrink-0 place-items-center rounded-[12px] text-secondary hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground">
            <X size={16} strokeWidth={1.6} />
          </button>
        ) : p.onCollapse ? (
          <button type="button" aria-label={L.collapseSidebar} title={L.collapseSidebar} onClick={p.onCollapse}
            className="grid size-8 shrink-0 place-items-center rounded-[12px] text-secondary hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground">
            <PanelLeftGlyph size={16} />
          </button>
        ) : null}
        {wsOpen ? (
          <div role="menu" className={cn(menuCls, "start-0 top-[calc(100%+6px)] w-[254px]")}>
            <button type="button" role="menuitem" className={menuItemCls}
              onClick={() => { setWsOpen(false); p.onFindPerson(); }}>
              <PeopleGlyph size={16} className="text-secondary" />{L.findPerson}
            </button>
          </div>
        ) : null}
      </div>

      <nav className="mt-1.5 flex flex-col gap-px" aria-label={L.people}>
        {nav.map((item) => (
          <button key={item.page} type="button" aria-current={p.page === item.page ? "page" : undefined}
            onClick={() => p.onPage(item.page)}
            className={cn(rowCls, p.page === item.page && activeCls)}>
            <item.icon size={16} />
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {item.count != null ? <span className="text-[12px] leading-[16.8px] font-normal text-muted">{item.count}</span> : null}
          </button>
        ))}
      </nav>

      <div className="mt-[14px] flex min-h-0 flex-1 flex-col overflow-y-auto">
        <SectionLabel icon={<PinGlyph size={16} />} label={L.pinned} open={pinnedOpen} onToggle={() => setPinnedOpen(!pinnedOpen)} />
        {pinnedOpen ? (
          <div className="mt-1 flex flex-col gap-px">
            {p.pinned.map((person) => (
              <button key={person.id} type="button" onClick={() => p.onPerson(person)} className={rowCls}>
                <Orb person={person} size={16} />
                <span className="min-w-0 flex-1 truncate"><bdi dir="auto">{person.name}</bdi></span>
              </button>
            ))}
          </div>
        ) : null}

        <div className="mt-[14px]">
          <SectionLabel icon={<OrgGlyph size={16} />} label={L.departments} open={deptOpen} onToggle={() => setDeptOpen(!deptOpen)} />
        </div>
        {deptOpen ? (
          <div className="mt-1 flex flex-col gap-px">
            {TEAMS.map((team) => {
              const members = p.people.filter((person) => person.team === team).sort(byRoster);
              const expanded = expandedTeam === team;
              return (
                <div key={team}>
                  <button type="button" aria-expanded={expanded}
                    onClick={() => setExpandedTeam(expanded ? null : team)}
                    className={cn(rowCls, expanded && activeCls)}>
                    <TeamIcon team={team} size={16} className="text-secondary" />
                    <span className="min-w-0 flex-1 truncate"><bdi dir="auto">{team}</bdi></span>
                    <span className="text-[12px] leading-[16.8px] font-normal text-muted">{members.length}</span>
                    <ChevronRightGlyph size={14} className={cn("text-muted transition-transform rtl:-scale-x-100", expanded && "rotate-90 rtl:-rotate-90")} />
                  </button>
                  {expanded ? (
                    <div className="ms-4 flex flex-col gap-px">
                      <button type="button" onClick={() => p.onTeam(team)} className={rowCls}>
                        <PeopleGlyph size={16} />
                        <span className="min-w-0 flex-1 truncate">{L.allMembers}</span>
                      </button>
                      {members.map((person) => (
                        <button key={person.id} type="button" onClick={() => p.onPerson(person)} className={rowCls}>
                          <Orb person={person} size={16} />
                          <span className="min-w-0 flex-1 truncate"><bdi dir="auto">{person.name}</bdi></span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}

        <div className="mt-[14px]">
          <SectionLabel icon={<ClockGlyph size={16} />} label={L.offices} open={officesOpen} onToggle={() => setOfficesOpen(!officesOpen)} />
        </div>
        {officesOpen ? (
          <div className="mt-1 flex flex-col gap-px">
            {OFFICES.map((office) => (
              <button key={office.name} type="button" aria-pressed={p.officeFilter === office.name}
                aria-label={`${office.name}, ${office.time} local time, ${L.workingNow(office.working, office.total)}`}
                onClick={() => p.onOffice(p.officeFilter === office.name ? null : office.name)}
                className={cn("flex h-11 w-full items-start gap-2.5 rounded-[8px] px-3 pt-[5px] text-start transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]",
                  p.officeFilter === office.name && "bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)]")}>
                {office.sun === "day"
                  ? <SunGlyph size={16} className="mt-[3px] text-[var(--tone-amber)]" />
                  : <HorizonGlyph size={16} className="mt-[3px] text-[var(--tone-amber)]" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] leading-[18.2px] text-foreground">
                    <bdi dir="auto">{office.name}</bdi>
                  </span>
                  <span className="block truncate text-[12px] leading-[16.8px] text-muted">
                    <bdi dir="ltr">{L.workingNow(office.working, office.total)}</bdi>
                  </span>
                </span>
                <span className="pt-px text-[13px] leading-[18.2px] text-secondary"><bdi dir="ltr">{office.time}</bdi></span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="relative mt-2">
        {accountOpen ? (
          <div role="menu" className={cn(menuCls, "bottom-[calc(100%+6px)] start-0 w-[288px] max-w-[calc(100vw-16px)]")}>
            <div className="flex items-center gap-2.5 px-2.5 py-2">
              <Orb person={p.viewer} size={32} />
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-medium leading-[18.2px] text-foreground">
                  <bdi dir="auto">{p.viewer.name}</bdi>
                </span>
                <span className="block truncate text-[12px] leading-[16.8px] text-muted">
                  <bdi dir="ltr">{p.viewer.email}</bdi>
                </span>
              </span>
            </div>
            <div className="my-1.5 border-t border-border-subtle" />
            <button type="button" role="menuitem" className={menuItemCls}
              onClick={() => { setAccountOpen(false); p.onPerson(p.viewer); }}>
              <User size={16} strokeWidth={1.6} className="text-secondary" />{L.yourProfile}
            </button>
            <button type="button" role="menuitemcheckbox" aria-checked={p.appearAway} className={menuItemCls}
              onClick={() => p.onAppearAway(!p.appearAway)}>
              <Moon size={16} strokeWidth={1.6} className="text-secondary" />
              <span className="flex-1">{L.appearAway}</span>
              <span aria-hidden="true" className={cn("flex h-4 w-7 shrink-0 items-center rounded-full p-0.5 transition-colors",
                p.appearAway ? "justify-end bg-[var(--control-on)]" : "justify-start bg-[color-mix(in_oklab,var(--foreground)_18%,transparent)]")}>
                <span className="size-3 rounded-full bg-[var(--control-thumb)] shadow-resting" />
              </span>
            </button>
          </div>
        ) : null}
        <button type="button" aria-haspopup="menu" aria-expanded={accountOpen} onClick={() => setAccountOpen(!accountOpen)}
          className={cn("flex h-11 w-full items-center gap-2.5 rounded-[10px] px-1.5 text-start transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]",
            accountOpen && "bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)]")}>
          <Orb person={p.viewer} size={28} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-medium leading-[18.2px] text-foreground">
              <bdi dir="auto">{p.viewer.name}</bdi>
            </span>
            <span className="block truncate text-[12px] leading-[16.8px] text-muted">
              <bdi dir="ltr">{p.viewer.email}</bdi>
            </span>
          </span>
          <UpDownGlyph size={14} className="text-muted" />
        </button>
      </div>
    </div>
  );
}

