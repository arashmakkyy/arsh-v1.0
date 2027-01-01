import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { cn } from "./cn";
import {
  BellIcon, BuildingIcon, ChevronDown, ChevronRight, ClockIcon, DealsIcon, ListIcon,
  PanelIcon, PeopleIcon, StarIcon, SwitchIcon, TasksIcon, UserIcon, WorkspaceMark,
} from "./glyphs";
import { Menu, menuItem, Orb, Switch } from "./primitives";
import type { CrmContactsLabels, CrmPage, CrmTask, CrmView } from "./types";

export interface SidebarProps {
  labels: CrmContactsLabels;
  workspace: string;
  page: CrmPage;
  view: CrmView;
  counts: { contacts: number; companies: number; deals: number; tasks: number; mine: number; favorites: number; cold: number };
  followUps: Array<{ task: CrmTask; name: string; hue?: number; dueLabel: string; overdue: boolean }>;
  followOpen: boolean;
  currentUser: string;
  currentUserEmail: string;
  currentHue?: number;
  compact: boolean;
  onPage: (p: CrmPage) => void;
  onView: (v: CrmView) => void;
  onToggleFollow: () => void;
  onOpenContact: (id: string) => void;
  onCollapse: () => void;
  onToggleCompact: () => void;
}

function NavRow({
  active, icon, label, count, onClick, chevron,
}: {
  active?: boolean; icon: React.ReactNode; label: string; count?: number; onClick: () => void; chevron?: "right" | "down";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex h-8 w-full items-center gap-2.5 rounded-[8px] px-3 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]",
        active ? "text-foreground" : "text-secondary hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]",
      )}
    >
      {active && <span aria-hidden="true" className="absolute inset-0 rounded-[8px] bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)]" />}
      <span className={cn("relative shrink-0", active ? "text-[color-mix(in_oklab,var(--foreground)_60%,transparent)]" : "text-muted")}>{icon}</span>
      <span className={cn("relative min-w-0 truncate text-start", chevron ? "shrink-0" : "flex-1")}><bdi dir="auto">{label}</bdi></span>
      {chevron === "down" ? <ChevronDown size={14} className="relative shrink-0 text-muted" />
        : chevron === "right" ? <ChevronRight size={14} className="relative shrink-0 text-muted rtl:-scale-x-100" /> : null}
      {chevron && <span className="flex-1" />}
      {count !== undefined && <span className="relative shrink-0 text-[12px] text-muted tabular-nums">{count}</span>}
    </button>
  );
}

export function Sidebar(p: SidebarProps) {
  const L = p.labels;
  return (
    <aside className="flex h-full w-[248px] shrink-0 flex-col bg-[color-mix(in_oklab,var(--surface-muted)_55%,var(--background))] p-2 text-[13px]">
      <div className="flex h-10 items-center gap-1">
        <button
          type="button"
          className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-[10px] px-[9px] outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
          aria-label={p.workspace}
        >
          <span className="grid size-[22px] shrink-0 place-items-center">
            <WorkspaceMark size={22} />
          </span>
          <span className="truncate font-medium"><bdi dir="auto">{p.workspace}</bdi></span>
          <ChevronDown size={14} className="shrink-0 text-muted" />
        </button>
        <button
          type="button"
          onClick={p.onCollapse}
          aria-label="Collapse sidebar"
          className="grid size-8 shrink-0 place-items-center rounded-[12px] text-secondary outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
        >
          <PanelIcon size={16} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-0 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <nav aria-label={L.contacts} className="flex flex-col gap-px">
          <NavRow active={p.page === "people" && p.view === "all"} icon={<PeopleIcon />} label={L.contacts} count={p.counts.contacts} onClick={() => { p.onPage("people"); p.onView("all"); }} />
          <NavRow active={p.page === "companies"} icon={<BuildingIcon />} label={L.companies} count={p.counts.companies} onClick={() => p.onPage("companies")} />
          <NavRow active={p.page === "deals"} icon={<DealsIcon />} label={L.deals} count={p.counts.deals} onClick={() => p.onPage("deals")} />
          <NavRow active={p.page === "tasks"} icon={<TasksIcon />} label={L.tasks} count={p.counts.tasks} onClick={() => p.onPage("tasks")} />
        </nav>

        <p className="px-3 pt-4 pb-1.5 text-muted"><bdi dir="auto">{L.savedLists}</bdi></p>
        <nav aria-label={L.savedLists} className="flex flex-col gap-px">
          <NavRow active={p.page === "people" && p.view === "mine"} icon={<UserIcon />} label={L.myContacts} count={p.counts.mine} onClick={() => { p.onPage("people"); p.onView("mine"); }} />
          <NavRow active={p.page === "people" && p.view === "starred"} icon={<StarIcon />} label={L.favorites} count={p.counts.favorites} onClick={() => { p.onPage("people"); p.onView("starred"); }} />
          <NavRow active={p.page === "people" && p.view === "cold"} icon={<ClockIcon />} label={L.goingCold} count={p.counts.cold} onClick={() => { p.onPage("people"); p.onView("cold"); }} />
        </nav>

        <div className="mt-1 flex items-center">
          <div className="min-w-0 flex-1">
            <NavRow icon={<BellIcon />} label={L.followUps} chevron={p.followOpen ? "down" : "right"} onClick={p.onToggleFollow} />
          </div>
          <span className="grid size-8 shrink-0 place-items-center text-muted" aria-hidden="true">
            <ListIcon size={14} />
          </span>
        </div>
        {p.followOpen && (
          <ul className="mt-1 flex flex-col">
            {p.followUps.map(({ task, name, hue, dueLabel, overdue }) => (
              <li key={task.id}>
                <button
                  type="button"
                  onClick={() => p.onOpenContact(task.contactId)}
                  className="flex h-[45px] w-full items-center gap-2.5 rounded-[8px] px-3 text-start outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
                >
                  <Orb hue={hue} size={20} name={name} vivid />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] leading-[16px] font-normal text-[color-mix(in_oklab,var(--foreground)_72%,var(--background))]"><bdi dir="auto">{name}</bdi></span>
                    <span className="block truncate text-[12px] leading-[15px] text-muted"><bdi dir="auto">{name.split(" ")[0]}</bdi></span>
                  </span>
                  <span className={cn("mt-[19px] shrink-0 self-start text-[12px] whitespace-nowrap", overdue ? "text-[var(--tone-rose)]" : "text-muted")}>
                    <bdi dir="auto">{dueLabel}</bdi>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Menu
        label={p.currentUser}
        trigger={
          <button
            type="button"
            className="flex h-11 w-full items-center gap-2.5 rounded-[10px] px-1.5 text-start outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
          >
            <Orb hue={p.currentHue} size={28} name={p.currentUser} />
            <span className="min-w-0 flex-1">
              <span className="block truncate leading-[17.5px] font-medium"><bdi dir="auto">{p.currentUser}</bdi></span>
              <span className="block truncate text-[12px] leading-[16.8px] text-muted"><bdi dir="ltr">{p.currentUserEmail}</bdi></span>
            </span>
            <SwitchIcon size={14} className="shrink-0 text-muted" />
          </button>
        }
      >
        <div className="px-2.5 py-1.5">
          <p className="text-[13px] font-medium"><bdi dir="auto">{p.currentUser}</bdi></p>
          <p className="text-[12px] text-muted"><bdi dir="ltr">{p.currentUserEmail}</bdi></p>
        </div>
        <DropdownMenu.Separator className="my-1 h-px bg-border-subtle" />
        <div className={cn(menuItem, "justify-between")}>
          <span><bdi dir="auto">{L.compactRows}</bdi></span>
          <Switch on={p.compact} label={L.compactRows} onToggle={p.onToggleCompact} />
        </div>
        <DropdownMenu.Item className={menuItem} onSelect={(e) => e.preventDefault()}>
          <bdi dir="auto">{L.openSandbox}</bdi>
        </DropdownMenu.Item>
        <DropdownMenu.Item className={menuItem} onSelect={(e) => e.preventDefault()}>
          <bdi dir="auto">{L.signOut}</bdi>
        </DropdownMenu.Item>
      </Menu>
    </aside>
  );
}
