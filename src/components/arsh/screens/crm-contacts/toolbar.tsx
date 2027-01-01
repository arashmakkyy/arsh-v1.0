import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { BuildingIcon, ChevronDown, ClockIcon, MailIcon, PeopleIcon, PhoneIcon, PinIcon, PropertiesIcon, SearchIcon, SourceIcon, StarIcon, StatusIcon, TrashIcon, WalletIcon } from "./glyphs";
import { COLUMN_ORDER, type ColumnId } from "./people-table";
import { btnGhost, btnOutline, ClearButton, Menu, MenuLabel, menuItem, Orb, StatusPill, Switch } from "./primitives";
import type { CrmContactsLabels, CrmOwner, CrmStatus } from "./types";

const STATUSES: CrmStatus[] = ["Customer", "Lead", "Partner", "At risk"];
const filterBtn =
  "flex h-8 shrink-0 items-center gap-1.5 rounded-[8px] border border-border px-2.5 text-secondary outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]";

export interface ToolbarProps {
  labels: CrmContactsLabels;
  isMobile: boolean;
  query: string;
  searchRef: React.RefObject<HTMLInputElement | null>;
  statusFilter: Set<CrmStatus>;
  ownerFilter: Set<string>;
  owners: CrmOwner[];
  currentUser: string;
  columns: ColumnId[];
  checkedCount: number;
  hasDeleted: boolean;
  onQuery: (q: string) => void;
  onToggleStatus: (s: CrmStatus) => void;
  onToggleOwner: (name: string) => void;
  onToggleColumn: (id: ColumnId) => void;
  onResetColumns: () => void;
  onFavorite: () => void;
  onSetStatus: (s: CrmStatus) => void;
  onDelete: () => void;
  onClearSelection: () => void;
  onUndo: () => void;
}

export function PeopleToolbar(p: ToolbarProps) {
  const L = p.labels;
  const reduced = useReducedMotion();
  const fade = {
    initial: reduced ? false : { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.16 },
  } as const;
  const columnIcon = (id: ColumnId) =>
    id === "company" ? <BuildingIcon size={16} /> : id === "status" ? <StatusIcon size={16} />
    : id === "owner" ? <PeopleIcon size={16} /> : id === "pipeline" ? <WalletIcon size={16} />
    : id === "lastTouch" ? <ClockIcon size={16} /> : id === "email" ? <MailIcon size={16} />
    : id === "source" ? <SourceIcon size={16} /> : id === "phone" ? <PhoneIcon size={16} /> : <PinIcon size={16} />;
  const columnLabel = (id: ColumnId) =>
    id === "company" ? L.company : id === "status" ? L.status : id === "owner" ? L.owner
    : id === "pipeline" ? L.openPipeline : id === "lastTouch" ? L.lastTouch
    : id === "email" ? L.email : id === "source" ? L.source : id === "phone" ? L.phone : L.location;
  return (
    <div className="relative flex h-12 shrink-0 items-center gap-1.5 overflow-x-auto ps-5 pe-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <AnimatePresence mode="wait" initial={false}>
        {p.checkedCount > 0 ? (
          <motion.div key="bulk" {...fade} className="flex items-center gap-1.5">
            <span className="me-1 font-medium whitespace-nowrap tabular-nums">
              {p.checkedCount} <bdi dir="auto">{L.selected}</bdi>
            </span>
            <button type="button" className={btnOutline} onClick={p.onFavorite}>
              <StarIcon size={15} /> <bdi dir="auto">{L.favorite}</bdi>
            </button>
            <Menu
              label={L.setStatus}
              trigger={
                <button type="button" className={btnOutline}>
                  <StatusIcon size={15} /> <bdi dir="auto">{L.setStatus}</bdi>
                  <ChevronDown size={13} className="text-muted" />
                </button>
              }
            >
              {STATUSES.map((s) => (
                <DropdownMenu.Item key={s} className={menuItem} onSelect={() => p.onSetStatus(s)}>
                  <StatusPill status={s} />
                </DropdownMenu.Item>
              ))}
            </Menu>
            <button type="button" className={cn(btnOutline, "text-[var(--tone-rose)]")} onClick={p.onDelete}>
              <TrashIcon size={15} /> <bdi dir="auto">{L.delete}</bdi>
            </button>
            <button type="button" className={btnGhost} onClick={p.onClearSelection}>
              <bdi dir="auto">{L.clearSelection}</bdi>
            </button>
          </motion.div>
        ) : p.hasDeleted ? (
          <motion.div key="undo" {...fade} className="flex items-center gap-1.5">
            <button type="button" className={btnOutline} onClick={p.onUndo}>
              <bdi dir="auto">{L.undo}</bdi>
            </button>
          </motion.div>
        ) : (
          <motion.div key="filters" {...fade} className="flex items-center gap-1.5">
            <div className="flex h-[34px] w-[220px] shrink-0 items-center gap-2 rounded-[8px] border border-border bg-surface ps-2.5 pe-[3px] focus-within:ring-2 focus-within:ring-[var(--focus-outline)]">
              <SearchIcon size={16} className="shrink-0 text-muted" />
              <input
                ref={p.searchRef}
                value={p.query}
                onChange={(e) => p.onQuery(e.target.value)}
                placeholder={p.isMobile ? L.search : L.searchContacts}
                aria-label={L.searchContacts}
                className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
              />
              {p.query && <ClearButton label="Clear search" onClick={() => p.onQuery("")} />}
            </div>
            <Menu
              label={L.status}
              contentClassName="w-[200px] min-w-0"
              trigger={
                <button type="button" className={filterBtn}>
                  <StatusIcon size={16} /> <bdi dir="auto">{L.status}</bdi>
                  {p.statusFilter.size > 0 && <span className="text-[12px] text-muted tabular-nums">{p.statusFilter.size}</span>}
                  <ChevronDown size={13} className="text-muted" />
                </button>
              }
            >
              <MenuLabel>{L.statusIsAnyOf}</MenuLabel>
              {STATUSES.map((s) => (
                <div key={s} className={cn(menuItem, "h-[34px] justify-between gap-6 py-0")}>
                  <StatusPill status={s} />
                  <Switch on={p.statusFilter.has(s)} label={s} onToggle={() => p.onToggleStatus(s)} />
                </div>
              ))}
            </Menu>
            <Menu
              label={L.owner}
              contentClassName="w-[200px] min-w-0"
              trigger={
                <button type="button" className={filterBtn}>
                  <PeopleIcon size={16} /> <bdi dir="auto">{L.owner}</bdi>
                  {p.ownerFilter.size > 0 && <span className="text-[12px] text-muted tabular-nums">{p.ownerFilter.size}</span>}
                  <ChevronDown size={13} className="text-muted" />
                </button>
              }
            >
              <MenuLabel>{L.ownerIsAnyOf}</MenuLabel>
              {p.owners.map((o) => (
                <div key={o.name} className={cn(menuItem, "h-[34px] justify-between gap-6 py-0")}>
                  <span className="flex items-center gap-2">
                    <Orb hue={o.hue} size={20} avatar={o.avatar} name={o.name} />
                    <bdi dir="auto">{o.name}{o.name === p.currentUser ? ` (${L.you})` : ""}</bdi>
                  </span>
                  <Switch on={p.ownerFilter.has(o.name)} label={o.name} onToggle={() => p.onToggleOwner(o.name)} />
                </div>
              ))}
            </Menu>
          </motion.div>
        )}
      </AnimatePresence>
      {!p.isMobile && (
        <span className="ms-auto shrink-0">
          <Menu
            label={L.properties}
            align="end"
            contentClassName="max-h-[341px] w-[232px] min-w-0 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            trigger={
              <button type="button" className={btnOutline}>
                <PropertiesIcon size={16} /> <bdi dir="auto">{L.properties}</bdi>
              </button>
            }
          >
            <MenuLabel className="pb-[1px]">{L.shownInTable}</MenuLabel>
            {COLUMN_ORDER.filter((id) => id !== "person").map((id) => (
              <div key={id} className={cn(menuItem, "h-8 justify-between gap-8 py-0")}>
                <span className="flex items-center gap-2.5">
                  <span className="text-muted">{columnIcon(id)}</span>
                  <bdi dir="auto">{columnLabel(id)}</bdi>
                </span>
                <Switch on={p.columns.includes(id)} label={columnLabel(id)} onToggle={() => p.onToggleColumn(id)} />
              </div>
            ))}
            <DropdownMenu.Separator className="my-1 h-px bg-border-subtle" />
            <DropdownMenu.Item className={cn(menuItem, "py-[5px]")} onSelect={p.onResetColumns}>
              <bdi dir="auto">{L.resetColumns}</bdi>
            </DropdownMenu.Item>
          </Menu>
        </span>
      )}
    </div>
  );
}
