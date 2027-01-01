import { cn } from "./cn";
import { CalendarGlyph, ClockGlyph, OrgGlyph, PeopleGlyph, PinGlyph } from "./glyphs";
import type { TeamDirectoryLabels } from "./labels";
import type { DirectoryPage, DirectoryPerson } from "./types";
import { Orb, WorkspaceMark } from "./ui";

export function Rail({ labels, page, onPage, viewer, onExpand }: {
  labels: TeamDirectoryLabels; page: DirectoryPage; onPage: (page: DirectoryPage) => void;
  viewer: DirectoryPerson; onExpand: () => void;
}) {
  const items: Array<{ page: DirectoryPage; label: string; icon: typeof PeopleGlyph }> = [
    { page: "people", label: labels.people, icon: PeopleGlyph },
    { page: "org", label: labels.orgChart, icon: OrgGlyph },
    { page: "timeoff", label: labels.timeOff, icon: CalendarGlyph },
  ];
  const sections = [
    { label: labels.pinned, icon: PinGlyph },
    { label: labels.departments, icon: OrgGlyph },
    { label: labels.offices, icon: ClockGlyph },
  ];
  return (
    <div className="flex h-full min-h-0 flex-col items-center px-2 pb-2 pt-[6px]">
      <button type="button" aria-label={labels.expandSidebar} title={labels.expandSidebar} onClick={onExpand}
        className="grid size-9 place-items-center rounded-[10px] text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]">
        <WorkspaceMark size={24} />
      </button>
      <nav className="mt-1.5 flex flex-col items-center gap-px" aria-label={labels.people}>
        {items.map((item) => (
          <button key={item.page} type="button" aria-label={item.label} title={item.label}
            aria-current={page === item.page ? "page" : undefined} onClick={() => onPage(item.page)}
            className={cn("grid size-8 place-items-center rounded-[8px] text-secondary transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground",
              page === item.page && "bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] text-foreground")}>
            <item.icon size={16} />
          </button>
        ))}
      </nav>
      <div className="mt-[14px] flex flex-col items-center gap-[6px]">
        {sections.map((section) => (
          <button key={section.label} type="button" aria-label={section.label} title={section.label} onClick={onExpand}
            className="grid size-8 place-items-center rounded-[8px] text-muted transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground">
            <section.icon size={16} />
          </button>
        ))}
      </div>
      <div className="mt-auto">
        <Orb person={viewer} size={28} />
      </div>
    </div>
  );
}
