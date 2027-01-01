import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Crosshair, Flag, Search, UserRound, Users } from "lucide-react";
import { Avatar } from "./avatar";
import { PEOPLE } from "./data";
import type { GanttGrouping, GanttLabels, GanttZoom } from "./types";

interface Props {
  labels: GanttLabels; filter: string; owners: string[]; grouping: GanttGrouping;
  zoom: GanttZoom; showZoom: boolean;
  onFilter: (v: string) => void; onOwners: (v: string[]) => void;
  onGrouping: (g: GanttGrouping) => void; onZoom: (z: GanttZoom) => void; onToday: () => void;
}
export function Toolbar(p: Props) {
  const [open, setOpen] = useState<"owner" | "group" | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(null); };
    const key = (e: KeyboardEvent) => {
      if (e.key === "/" && !(e.target instanceof HTMLInputElement)) { e.preventDefault(); input.current?.focus(); }
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", key); };
  }, []);
  const pill = "flex h-11 min-[600px]:h-8 items-center gap-2 rounded-[14px] min-[600px]:rounded-full border border-border bg-surface px-3 text-[13px] hover:bg-surface-muted";
  const menu = "absolute start-0 top-10 z-40 min-w-44 rounded-2xl border border-border bg-surface p-1.5 shadow-[var(--shadow-floating)]";
  const groupLabel = p.grouping === "phase" ? p.labels.byPhase : p.grouping === "team" ? p.labels.byTeam : p.labels.byOwner;
  return (
    <div ref={ref} className="relative flex flex-wrap items-center gap-2 px-4 pb-2 min-[600px]:h-12 min-[600px]:flex-nowrap min-[600px]:px-8 min-[600px]:pb-0">
      <label className="relative order-1 flex h-11 w-full min-[600px]:h-8 items-center min-[600px]:w-52">
        <span className="sr-only">Filter tasks by name</span>
        <Search size={15} strokeWidth={1.5} className="pointer-events-none absolute start-3 text-[color:var(--text-muted)]" />
        <input ref={input} value={p.filter} onChange={(e) => p.onFilter(e.target.value)}
          placeholder={p.labels.filterPlaceholder}
          className="h-11 w-full rounded-[14px] min-[600px]:rounded-full border min-[600px]:h-8 border-border bg-[color:var(--background)] ps-9 pe-3 text-[13px] min-[600px]:pe-9 outline-none placeholder:text-[color:var(--text-muted)] focus:ring-2 focus:ring-accent" />
        <kbd aria-hidden className="absolute end-2.5 grid max-[599px]:hidden size-[18px] place-items-center rounded-full border border-border text-[11px] font-medium text-[color:var(--text-muted)]">/</kbd>
      </label>
      <div className="relative order-2 max-[599px]:flex-1">
        <button type="button" aria-haspopup="true" aria-expanded={open === "owner"} onClick={() => setOpen(open === "owner" ? null : "owner")}
          className={`${pill} max-[599px]:w-full max-[599px]:justify-center`}>
          <Users size={15} strokeWidth={1.5} className="text-[color:var(--text-secondary)]" />
          {p.labels.owner}
          {p.owners.length > 0 && <span className="grid size-4 place-items-center rounded-full bg-accent text-[11px] font-medium text-[color:var(--accent-foreground)]">{p.owners.length}</span>}
          <ChevronDown size={14} strokeWidth={1.5} className="text-[color:var(--text-muted)]" />
        </button>
        {open === "owner" && (
          <div role="group" aria-label="Filter by owner" className={`${menu} max-h-72 overflow-y-auto`}>
            {PEOPLE.map((person) => {
              const on = p.owners.includes(person.id);
              return (
                <label key={person.id} className="flex cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-[13px] hover:bg-surface-muted">
                  <input type="checkbox" checked={on} className="size-3.5 accent-[var(--accent)]"
                    onChange={() => p.onOwners(on ? p.owners.filter((o) => o !== person.id) : [...p.owners, person.id])} />
                  <Avatar person={person.id} size={20} />{person.name}
                </label>
              );
            })}
          </div>
        )}
      </div>
      <div className="relative order-3 max-[599px]:flex-1">
        <button type="button" aria-haspopup="listbox" aria-expanded={open === "group"} onClick={() => setOpen(open === "group" ? null : "group")}
          className={`${pill} min-w-36 justify-between max-[599px]:w-full`}>
          <span className="flex items-center gap-2">
            {p.grouping === "owner" ? <UserRound size={15} strokeWidth={1.5} /> : p.grouping === "team" ? <Users size={15} strokeWidth={1.5} /> : <Flag size={15} strokeWidth={1.5} />}
            {groupLabel}
          </span>
          <ChevronDown size={14} strokeWidth={1.5} className="text-[color:var(--text-muted)]" />
        </button>
        {open === "group" && (
          <div role="listbox" aria-label="Group rows" className={menu}>
            {([["phase", p.labels.byPhase, Flag], ["team", p.labels.byTeam, Users], ["owner", p.labels.byOwner, UserRound]] as const).map(([id, label, Icon]) => (
              <button key={id} type="button" role="option" aria-selected={p.grouping === id}
                onClick={() => { p.onGrouping(id); setOpen(null); }}
                className={`flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-start text-[13px] hover:bg-surface-muted ${p.grouping === id ? "bg-[color-mix(in_oklab,var(--accent)_11%,transparent)] font-medium" : ""}`}>
                <Icon size={15} strokeWidth={1.5} />{label}
                {p.grouping === id && <Check size={14} strokeWidth={1.5} className="ms-auto text-accent" />}
              </button>
            ))}
          </div>
        )}
      </div>
      {p.showZoom && (
        <div className="order-4 ms-auto flex items-center gap-2 max-[599px]:ms-0 max-[599px]:w-full">
          <div role="group" aria-label="Zoom" className="flex h-11 min-[600px]:h-8 items-center gap-0.5 rounded-[14px] min-[600px]:rounded-full bg-surface-muted p-0.5 max-[599px]:flex-1">
            {([["day", p.labels.day], ["week", p.labels.week], ["month", p.labels.month]] as const).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={p.zoom === id} onClick={() => p.onZoom(id)}
                className={`h-10 min-[600px]:h-7 rounded-[12px] min-[600px]:rounded-full px-3.5 text-[13px] max-[599px]:flex-1 ${p.zoom === id ? "bg-surface font-medium text-accent shadow-[var(--shadow-resting)]" : "text-[color:var(--text-secondary)] hover:text-foreground"}`}>
                {label}
              </button>
            ))}
          </div>
          <button type="button" onClick={p.onToday} className={`${pill} max-[599px]:px-2.5`} aria-label={p.labels.today}>
            <Crosshair size={15} strokeWidth={1.5} /><span className="max-[599px]:hidden">{p.labels.today}</span>
          </button>
        </div>
      )}
    </div>
  );
}
