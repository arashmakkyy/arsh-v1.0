import { cn } from "./cn";
import { localTime, overlapHours } from "./data";
import type { TeamDirectoryLabels } from "./labels";
import type { DirectoryPerson } from "./types";

export function HoursStrip({ person, viewer, labels: L }: { person: DirectoryPerson; viewer: DirectoryPerson; labels: TeamDirectoryLabels }) {
  const isViewer = person.id === viewer.id;
  const row = (label: string, start: number, end: number, dark: boolean) => (
    <div className="flex items-center gap-2">
      <span className="w-11 shrink-0 truncate text-[12px] leading-[16.8px] text-muted">
        <bdi dir="auto">{label}</bdi>
      </span>
      <span className="relative h-2 min-w-0 flex-1 rounded-full bg-[color-mix(in_oklab,var(--foreground)_8%,transparent)]">
        <span className={cn("absolute inset-y-0 rounded-full",
          dark ? "bg-foreground" : "bg-[color-mix(in_oklab,var(--foreground)_38%,transparent)]")}
          style={{ insetInlineStart: `${(start / 24) * 100}%`, width: `${((end - start) / 24) * 100}%` }} />
        <span aria-hidden="true" className="absolute -inset-y-[3px] w-[2px] rounded bg-foreground"
          style={{ insetInlineStart: `calc(${(14.533 / 24) * 100}% - 1px)` }} />
      </span>
    </div>
  );
  return (
    <div className="rounded-[12px] border border-border bg-surface p-3.5 shadow-resting">
      <div className="flex items-baseline gap-2">
        <h3 className="flex-1 text-[13px] font-medium leading-[18.2px] text-foreground">{L.workingHours}</h3>
        <span className="text-[12px] leading-[16.8px] text-muted">
          {isViewer ? L.yourDay : L.overlap(overlapHours(person, viewer))}
        </span>
      </div>
      <p className="mt-1 text-[12px] leading-[16.8px] text-secondary">
        <bdi dir="ltr">{`${String(person.hours[0]).padStart(2, "0")}:00 to ${String(person.hours[1]).padStart(2, "0")}:00 in ${person.office}, `}</bdi>
        <span className="text-muted"><bdi dir="ltr">{`${localTime(person)} ${L.now}`}</bdi></span>
      </p>
      <div className="mt-3 flex flex-col gap-2">
        {row(isViewer ? L.you : person.name.split(" ")[0]!, person.hours[0] - person.utcOffset, person.hours[1] - person.utcOffset, true)}
        {!isViewer ? row(L.you, viewer.hours[0] - viewer.utcOffset, viewer.hours[1] - viewer.utcOffset, false) : null}
      </div>
      <div className="ms-[52px] mt-1.5 flex justify-between text-[11px] leading-[15.4px] text-muted" dir="ltr">
        {["00", "06", "12", "18", "24"].map((tick) => <span key={tick}>{tick}</span>)}
      </div>
    </div>
  );
}

