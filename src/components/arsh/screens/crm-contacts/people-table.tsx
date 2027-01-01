import { useRef } from "react";
import { CompanyMark } from "./brand-marks";
import { cn } from "./cn";
import { BuildingIcon, ClockIcon, SortIcon, StatusIcon, UserIcon, WalletIcon } from "./glyphs";
import { CheckBox, Orb, StarButton, StatusPill } from "./primitives";
import type { CrmContact, CrmContactsLabels } from "./types";

export type ColumnId = "person" | "company" | "status" | "owner" | "pipeline" | "lastTouch" | "email" | "source" | "phone" | "location";
export const COLUMN_ORDER: ColumnId[] = ["person", "company", "status", "owner", "pipeline", "lastTouch", "email", "source", "phone", "location"];
export const DEFAULT_WIDTHS: Record<ColumnId, number> = {
  person: 236, company: 168, status: 116, owner: 150, pipeline: 144, lastTouch: 184,
  email: 230, source: 110, phone: 150, location: 130,
};

export interface PeopleTableProps {
  labels: CrmContactsLabels;
  rows: CrmContact[];
  columns: ColumnId[];
  widths: Record<ColumnId, number>;
  sortKey: ColumnId;
  sortDir: 1 | -1;
  selectedId?: string;
  checked: Set<string>;
  compact: boolean;
  money: (n: number) => string;
  openPipeline: (c: CrmContact) => number;
  isCold: (c: CrmContact) => boolean;
  ownerHue: (name: string) => number | undefined;
  onSort: (k: ColumnId) => void;
  onResize: (k: ColumnId, w: number) => void;
  onOpen: (id: string) => void;
  onCheck: (id: string) => void;
  onCheckAll: () => void;
  onStar: (id: string) => void;
  onKeyNav: (e: React.KeyboardEvent) => void;
  activeId?: string;
}

function headerMeta(id: ColumnId, L: CrmContactsLabels) {
  switch (id) {
    case "person": return { label: L.person, icon: <UserIcon size={16} /> };
    case "company": return { label: L.company, icon: <BuildingIcon size={16} /> };
    case "status": return { label: L.status, icon: <StatusIcon size={16} /> };
    case "owner": return { label: L.owner, icon: <UserIcon size={16} /> };
    case "pipeline": return { label: L.openPipeline, icon: <WalletIcon size={16} /> };
    case "lastTouch": return { label: L.lastTouch, icon: <ClockIcon size={16} /> };
    case "email": return { label: L.email, icon: <UserIcon size={16} /> };
    case "source": return { label: L.source, icon: <StatusIcon size={16} /> };
    case "phone": return { label: L.phone, icon: <UserIcon size={16} /> };
    case "location": return { label: L.location, icon: <BuildingIcon size={16} /> };
  }
}

const divider = "shadow-[inset_1px_0_0_0_var(--border-subtle)] rtl:shadow-[inset_-1px_0_0_0_var(--border-subtle)]";

export function PeopleTable(p: PeopleTableProps) {
  const L = p.labels;
  const drag = useRef<{ id: ColumnId; x: number; w: number } | null>(null);
  const allChecked = p.rows.length > 0 && p.rows.every((r) => p.checked.has(r.id));
  const someChecked = p.rows.some((r) => p.checked.has(r.id));

  const startResize = (id: ColumnId) => (e: React.PointerEvent) => {
    e.preventDefault();
    drag.current = { id, x: e.clientX, w: p.widths[id] };
    const move = (ev: PointerEvent) => {
      if (!drag.current) return;
      const rtl = document.dir === "rtl";
      const dx = (ev.clientX - drag.current.x) * (rtl ? -1 : 1);
      p.onResize(id, Math.max(84, Math.round(drag.current.w + dx)));
    };
    const up = () => {
      drag.current = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <div className="min-h-0 flex-1 overflow-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div role="grid" aria-label={L.contacts} aria-rowcount={p.rows.length} className="group min-w-full w-max outline-none" tabIndex={0} onKeyDown={p.onKeyNav}>
        <div role="row" className="sticky top-0 z-10 flex h-9 bg-surface">
          {p.columns.map((id, i) => {
            const meta = headerMeta(id, L);
            const sorted = p.sortKey === id;
            return (
              <div
                key={id}
                role="columnheader"
                aria-sort={sorted ? (p.sortDir === 1 ? "ascending" : "descending") : undefined}
                className={cn("relative flex shrink-0 items-center bg-surface", i > 0 && divider)}
                style={{ width: p.widths[id] }}
              >
                {id === "person" && (
                  <span className="absolute start-5 z-10">
                    <CheckBox checked={allChecked} mixed={!allChecked && someChecked} label={L.selected} onToggle={p.onCheckAll} />
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => p.onSort(id)}
                  className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md px-1.5 text-[13px] text-secondary outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
                >
                  <span className="text-muted">{meta.icon}</span>
                  <bdi dir="auto">{meta.label}</bdi>
                  {sorted && <SortIcon size={14} className={cn("text-muted", p.sortDir === 1 && "rotate-180")} />}
                </button>
                <span
                  role="separator"
                  aria-orientation="vertical"
                  aria-label={`${meta.label} width`}
                  aria-valuenow={p.widths[id]}
                  tabIndex={0}
                  onPointerDown={startResize(id)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") p.onResize(id, p.widths[id] + 8);
                    if (e.key === "ArrowLeft") p.onResize(id, Math.max(84, p.widths[id] - 8));
                  }}
                  className="absolute end-0 top-0 z-10 h-full w-2 translate-x-1/2 cursor-col-resize touch-none outline-none rtl:-translate-x-1/2"
                />
              </div>
            );
          })}
          <div className={cn("min-w-8 flex-1 bg-surface", divider)} aria-hidden="true" />
        </div>

        {p.rows.map((c) => {
          const open = p.openPipeline(c);
          const selected = p.selectedId === c.id;
          return (
            <div
              key={c.id}
              role="row"
              aria-selected={p.checked.has(c.id)}
              aria-current={selected || undefined}
              data-contact-id={c.id}
              onClick={() => p.onOpen(c.id)}
              className={cn(
                "flex cursor-default border-t border-border-subtle",
                p.compact ? "h-9" : "h-10",
                selected ? "bg-[color-mix(in_oklab,var(--foreground)_5.5%,transparent)]" : "hover:bg-[color-mix(in_oklab,var(--foreground)_3%,transparent)]",
                p.activeId === c.id && "group-focus-visible:shadow-[inset_0_0_0_1.5px_var(--focus-outline)]",
              )}
            >
              {p.columns.map((id, i) => (
                <div
                  key={id}
                  role="gridcell"
                  className={cn("flex shrink-0 items-center overflow-hidden px-3 whitespace-nowrap", i > 0 && divider, id === "person" && "ps-5")}
                  style={{ width: p.widths[id] }}
                >
                  {id === "person" && (
                    <>
                      <span className={cn("transition-opacity", !p.checked.has(c.id) && !selected && "opacity-0 group-hover:opacity-100 focus-within:opacity-100")}><CheckBox checked={p.checked.has(c.id)} label={c.name} onToggle={() => p.onCheck(c.id)} /></span>
                      <span className="ms-2.5 flex min-w-0 items-center gap-2">
                        <Orb hue={c.hue} size={22} avatar={c.avatar} name={c.name} />
                        <span className="truncate font-medium"><bdi dir="auto">{c.name}</bdi></span>
                        {c.starred && <StarButton starred size={14} label={L.favorite} onToggle={() => p.onStar(c.id)} />}
                      </span>
                    </>
                  )}
                  {id === "company" && (
                    <span className="flex min-w-0 items-center gap-2">
                      <CompanyMark company={c.company} brand={c.brand} />
                      <span className="truncate"><bdi dir="auto">{c.company || L.notAdded}</bdi></span>
                    </span>
                  )}
                  {id === "status" && <StatusPill status={c.tag} />}
                  {id === "owner" && (
                    <span className="flex min-w-0 items-center gap-2">
                      <Orb hue={p.ownerHue(c.owner)} size={20} name={c.owner} />
                      <span className="truncate"><bdi dir="auto">{c.owner.split(" ")[0]}</bdi></span>
                    </span>
                  )}
                  {id === "pipeline" && (
                    <span className={cn("ms-auto tabular-nums", open === 0 && "text-muted")}>
                      <bdi dir="ltr">{open === 0 ? L.noOpenDeals : p.money(open)}</bdi>
                    </span>
                  )}
                  {id === "lastTouch" && (
                    <span className="flex items-center gap-2">
                      <span className="text-secondary"><bdi dir="auto">{c.lastContact}</bdi></span>
                      {p.isCold(c) && <span className="text-[12px] text-[var(--tone-amber)]"><bdi dir="auto">{L.goingCold}</bdi></span>}
                    </span>
                  )}
                  {id === "email" && <span className="truncate text-secondary"><bdi dir="ltr">{c.email}</bdi></span>}
                  {id === "source" && <span className="text-secondary"><bdi dir="auto">{c.source ?? ""}</bdi></span>}
                  {id === "phone" && <span className="text-secondary"><bdi dir="ltr">{c.phone}</bdi></span>}
                  {id === "location" && <span className="truncate text-secondary"><bdi dir="auto">{c.location}</bdi></span>}
                </div>
              ))}
              <div className={cn("min-w-8 flex-1", divider)} aria-hidden="true" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
