import { cn } from "./cn";
import { CopyIcon, MenuIcon, PanelIcon, PeopleIcon, PlusIcon, StarIcon } from "./glyphs";
import { btnOutline, btnPrimary, Orb, StatusPill } from "./primitives";
import type { CrmContact, CrmContactsLabels, CrmPage, CrmView } from "./types";

export function ScreenHeader({
  labels, page, title, meta, workspace, isMobile, isNarrow, showSidebar, panelOpen, csvState,
  onOpenSidebar, onCopyCsv, onNew, onViewPeople, onTogglePanel,
}: {
  labels: CrmContactsLabels;
  page: CrmPage;
  title: string;
  meta: string;
  workspace: string;
  isMobile: boolean;
  isNarrow: boolean;
  showSidebar: boolean;
  panelOpen: boolean;
  csvState: "idle" | "copied" | "failed";
  onOpenSidebar: () => void;
  onCopyCsv: () => void;
  onNew: () => void;
  onViewPeople: () => void;
  onTogglePanel: () => void;
}) {
  const L = labels;
  const iconBtn =
    "grid size-8 shrink-0 place-items-center rounded-[10px] text-secondary outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]";
  return (
    <header className="flex h-[52px] shrink-0 items-center gap-2 border-b border-border-subtle ps-5 pe-3">
      {isNarrow && (
        <button type="button" aria-label="Open sidebar" onClick={onOpenSidebar} className={iconBtn}>
          <MenuIcon size={17} />
        </button>
      )}
      {!showSidebar && !isNarrow && (
        <button type="button" aria-label="Open sidebar" onClick={onOpenSidebar} className={iconBtn}>
          <PanelIcon size={16} />
        </button>
      )}
      <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-1.5 whitespace-nowrap">
        {!isMobile && (
          <>
            <span className="text-muted"><bdi dir="auto">{workspace}</bdi></span>
            <span aria-hidden="true" className="text-muted">›</span>
          </>
        )}
        <span className="font-medium"><bdi dir="auto">{title}</bdi></span>
        {!isMobile && <span className="text-[12px] text-muted"><bdi dir="auto">{meta}</bdi></span>}
      </nav>
      {page === "people" && !isMobile && (
        <button type="button" className={btnOutline} onClick={onCopyCsv}>
          <CopyIcon size={16} />
          <bdi dir="auto">{csvState === "copied" ? L.copied : csvState === "failed" ? L.failed : L.copyCsv}</bdi>
        </button>
      )}
      {page === "people" && (
        <button
          type="button"
          className={cn(btnPrimary, isMobile && "size-9 justify-center rounded-[12px] px-0")}
          aria-label={L.newContact}
          onClick={onNew}
        >
          <PlusIcon size={16} />
          {!isMobile && <bdi dir="auto">{L.newContact}</bdi>}
        </button>
      )}
      {page === "deals" && !isMobile && (
        <button type="button" className={btnOutline} onClick={onViewPeople}>
          <PeopleIcon size={16} /> <bdi dir="auto">{L.viewPeople}</bdi>
        </button>
      )}
      <button
        type="button"
        aria-label="Toggle record panel"
        aria-pressed={panelOpen}
        onClick={onTogglePanel}
        className={cn(iconBtn, "rounded-[12px]", panelOpen && "bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] text-foreground")}
      >
        <PanelIcon size={16} />
      </button>
    </header>
  );
}

export function MobileChips({
  labels, view, counts, onView,
}: {
  labels: CrmContactsLabels;
  view: CrmView;
  counts: { contacts: number; mine: number; favorites: number; cold: number };
  onView: (v: CrmView) => void;
}) {
  const L = labels;
  const items: Array<[CrmView, string, number]> = [
    ["all", L.allContacts, counts.contacts],
    ["mine", L.myContacts, counts.mine],
    ["starred", L.favorites, counts.favorites],
    ["cold", L.goingCold, counts.cold],
  ];
  return (
    <div
      className="flex shrink-0 gap-1.5 overflow-x-auto px-3 pt-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="tablist"
      aria-label={L.savedLists}
    >
      {items.map(([id, label, n]) => (
        <button
          key={id}
          role="tab"
          aria-selected={view === id}
          type="button"
          onClick={() => onView(id)}
          className={cn(
            "flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]",
            view === id ? "border-border bg-surface font-medium" : "border-transparent text-secondary",
          )}
        >
          <bdi dir="auto">{label}</bdi>
          <span className="text-[12px] text-muted tabular-nums">{n}</span>
        </button>
      ))}
    </div>
  );
}

export function MobileList({
  rows, selectedId, onOpen,
}: {
  rows: CrmContact[];
  selectedId: string;
  onOpen: (id: string) => void;
}) {
  return (
    <ul className="min-h-0 flex-1 overflow-y-auto pb-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {rows.map((c) => (
        <li key={c.id}>
          <button
            type="button"
            onClick={() => onOpen(c.id)}
            className={cn(
              "flex h-[61px] w-full items-center gap-3 border-b border-border-subtle px-4 text-start outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]",
              selectedId === c.id && "bg-[color-mix(in_oklab,var(--foreground)_5.5%,transparent)]",
            )}
          >
            <Orb hue={c.hue} size={24} avatar={c.avatar} name={c.name} />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <span className="truncate text-[14px] leading-[18px] font-medium"><bdi dir="auto">{c.name}</bdi></span>
                {c.starred && <StarIcon size={13} className="shrink-0 text-[var(--tone-amber)]" />}
              </span>
              <span className="block truncate text-[13px] leading-[17px] text-muted"><bdi dir="auto">{c.company}</bdi></span>
            </span>
            <StatusPill status={c.tag} />
          </button>
        </li>
      ))}
    </ul>
  );
}
