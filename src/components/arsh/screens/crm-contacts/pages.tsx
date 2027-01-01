import { CompanyMark } from "./brand-marks";
import { cn } from "./cn";
import { BuildingIcon, ClockIcon, DealsIcon, DomainIcon, PeopleIcon, SortIcon, StatusIcon, UserIcon, WalletIcon } from "./glyphs";
import { Orb, StatusPill } from "./primitives";
import type { CrmContact, CrmContactsLabels } from "./types";

export interface CompanyRow {
  company: string;
  contact: CrmContact;
  open: number;
  won: number;
}

const divider = "shadow-[inset_1px_0_0_0_var(--border-subtle)] rtl:shadow-[inset_-1px_0_0_0_var(--border-subtle)]";

function HeadCell({ icon, label, width, sorted, sortUp, onSort }: { icon: React.ReactNode; label: string; width: number; sorted?: boolean; sortUp?: boolean; onSort?: () => void }) {
  return (
    <div className={cn("flex shrink-0 items-center bg-surface", divider)} style={{ width }}>
      <button
        type="button"
        onClick={onSort}
        className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md px-1.5 text-[13px] text-secondary outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
      >
        <span className="text-muted">{icon}</span>
        <bdi dir="auto">{label}</bdi>
        {sorted && <SortIcon size={14} className={cn("text-muted", sortUp && "rotate-180")} />}
      </button>
    </div>
  );
}

export function CompaniesPage({
  labels, rows, money, ownerHue, onOpen,
}: {
  labels: CrmContactsLabels;
  rows: CompanyRow[];
  money: (n: number) => string;
  ownerHue: (name: string) => number | undefined;
  onOpen: (id: string) => void;
}) {
  const L = labels;
  const cols: Array<[string, React.ReactNode, number]> = [
    [L.company, <BuildingIcon key="i" size={16} />, 216],
    ["Domain", <DomainIcon key="i" size={16} />, 180],
    [L.people === "people" ? "People" : L.people, <PeopleIcon key="i" size={16} />, 140],
    [L.status, <StatusIcon key="i" size={16} />, 140],
    [L.openPipeline, <WalletIcon key="i" size={16} />, 150],
    [L.won, <DealsIcon key="i" size={16} />, 110],
    [L.owner, <UserIcon key="i" size={16} />, 120],
    [L.lastTouch, <ClockIcon key="i" size={16} />, 130],
  ];
  return (
    <div className="min-h-0 flex-1 overflow-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="w-max min-w-full">
        <div className="sticky top-0 z-10 flex h-9 bg-surface">
          {cols.map(([label, icon, w], i) => (
            <HeadCell key={label} label={label} icon={icon} width={w} sorted={i === 4} />
          ))}
          <div className={cn("min-w-8 flex-1 bg-surface", divider)} aria-hidden="true" />
        </div>
        {rows.map(({ company, contact: c, open, won }) => (
          <button
            key={company}
            type="button"
            onClick={() => onOpen(c.id)}
            className="flex h-10 w-full border-t border-border-subtle text-start text-[13px] outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_3%,transparent)] focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
          >
            <span className="flex shrink-0 items-center gap-2 overflow-hidden px-3 whitespace-nowrap" style={{ width: 216 }}>
              <CompanyMark company={company} brand={c.brand} />
              <span className="truncate font-medium"><bdi dir="auto">{company}</bdi></span>
            </span>
            <span className={cn("flex shrink-0 items-center overflow-hidden px-3 whitespace-nowrap text-secondary", divider)} style={{ width: 180 }}>
              <bdi dir="ltr">{c.domain ?? ""}</bdi>
            </span>
            <span className={cn("flex shrink-0 items-center gap-2 overflow-hidden px-3 whitespace-nowrap", divider)} style={{ width: 140 }}>
              <Orb hue={c.hue} size={16} avatar={c.avatar} name={c.name} />
              <bdi dir="auto">{c.name.split(" ")[0]}</bdi>
            </span>
            <span className={cn("flex shrink-0 items-center overflow-hidden px-3 whitespace-nowrap", divider)} style={{ width: 140 }}>
              <StatusPill status={c.tag} />
            </span>
            <span className={cn("flex shrink-0 items-center overflow-hidden px-3 whitespace-nowrap tabular-nums", divider)} style={{ width: 150 }}>
              <span className={cn("ms-auto", open === 0 && "text-muted")}><bdi dir="ltr">{open === 0 ? "None" : money(open)}</bdi></span>
            </span>
            <span className={cn("flex shrink-0 items-center overflow-hidden px-3 whitespace-nowrap tabular-nums", divider)} style={{ width: 110 }}>
              <span className={cn("ms-auto", won === 0 && "text-muted")}><bdi dir="ltr">{won === 0 ? "None" : money(won)}</bdi></span>
            </span>
            <span className={cn("flex shrink-0 items-center gap-2 overflow-hidden px-3 whitespace-nowrap", divider)} style={{ width: 120 }}>
              <Orb hue={ownerHue(c.owner)} size={16} name={c.owner} />
              <bdi dir="auto">{c.owner.split(" ")[0]}</bdi>
            </span>
            <span className={cn("flex shrink-0 items-center overflow-hidden px-3 whitespace-nowrap text-secondary", divider)} style={{ width: 130 }}>
              <bdi dir="auto">{c.lastContact}</bdi>
            </span>
            <span className={cn("min-w-8 flex-1", divider)} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}

export interface DealRow {
  dealId: string;
  name: string;
  amount: number;
  stage: number;
  closeDate?: string;
  contact: CrmContact;
}

export function DealsPage({
  labels, rows, stages, money, fmtDate, ownerHue, onOpen,
}: {
  labels: CrmContactsLabels;
  rows: DealRow[];
  stages: string[];
  money: (n: number) => string;
  fmtDate: (iso?: string) => string;
  ownerHue: (name: string) => number | undefined;
  onOpen: (id: string) => void;
}) {
  const L = labels;
  const totals = stages.map((_, i) => rows.filter((r) => r.stage === i));
  const max = Math.max(1, ...totals.map((t) => t.reduce((s, r) => s + r.amount, 0)));
  const cols: Array<[string, React.ReactNode, number]> = [
    ["Deal", <DealsIcon key="i" size={16} />, 264],
    [L.company, <BuildingIcon key="i" size={16} />, 150],
    ["Contact", <UserIcon key="i" size={16} />, 190],
    ["Stage", <StatusIcon key="i" size={16} />, 140],
    ["Amount", <WalletIcon key="i" size={16} />, 120],
    ["Close date", <ClockIcon key="i" size={16} />, 130],
    [L.owner, <UserIcon key="i" size={16} />, 120],
  ];
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid shrink-0 grid-cols-2 gap-3 px-5 pt-4 pb-4 lg:grid-cols-4">
        {stages.map((stage, i) => {
          const sum = totals[i]!.reduce((s, r) => s + r.amount, 0);
          const isWon = i === stages.length - 1;
          return (
            <div key={stage} className="rounded-[12px] border border-border px-3.5 py-3">
              <div className="flex items-baseline justify-between">
                <p className="text-[12.5px] text-secondary"><bdi dir="auto">{stage}</bdi></p>
                <p className="text-[12.5px] text-muted tabular-nums">{totals[i]!.length}</p>
              </div>
              <p className="mt-0.5 text-[19px] font-semibold tabular-nums"><bdi dir="ltr">{money(sum)}</bdi></p>
              <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--foreground)_12%,transparent)]">
                <div
                  className={cn("h-full rounded-full", isWon ? "bg-[var(--tone-green)]" : "bg-foreground")}
                  style={{ width: `${Math.round((sum / max) * 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="min-h-0 flex-1 overflow-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="w-max min-w-full">
          <div className="sticky top-0 z-10 flex h-9 bg-surface">
            {cols.map(([label, icon, w], i) => (
              <HeadCell key={label} label={label} icon={icon} width={w} sorted={i === 5} sortUp />
            ))}
            <div className={cn("min-w-8 flex-1 bg-surface", divider)} aria-hidden="true" />
          </div>
          {rows.map((r) => (
            <button
              key={r.dealId}
              type="button"
              onClick={() => onOpen(r.contact.id)}
              className="flex h-10 w-full border-t border-border-subtle text-start text-[13px] outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_3%,transparent)] focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
            >
              <span className="flex shrink-0 items-center gap-2 overflow-hidden px-3 whitespace-nowrap" style={{ width: 264 }}>
                <CompanyMark company={r.contact.company} brand={r.contact.brand} />
                <span className="truncate font-medium"><bdi dir="auto">{r.name}</bdi></span>
              </span>
              <span className={cn("flex shrink-0 items-center overflow-hidden px-3 whitespace-nowrap text-secondary", divider)} style={{ width: 150 }}>
                <bdi dir="auto">{r.contact.company}</bdi>
              </span>
              <span className={cn("flex shrink-0 items-center gap-2 overflow-hidden px-3 whitespace-nowrap", divider)} style={{ width: 190 }}>
                <Orb hue={r.contact.hue} size={16} avatar={r.contact.avatar} name={r.contact.name} />
                <span className="truncate"><bdi dir="auto">{r.contact.name}</bdi></span>
              </span>
              <span className={cn("flex shrink-0 items-center overflow-hidden px-3 whitespace-nowrap", divider)} style={{ width: 140 }}>
                <bdi dir="auto">{stages[r.stage]}</bdi>
              </span>
              <span className={cn("flex shrink-0 items-center overflow-hidden px-3 whitespace-nowrap tabular-nums", divider)} style={{ width: 120 }}>
                <span className="ms-auto"><bdi dir="ltr">{money(r.amount)}</bdi></span>
              </span>
              <span className={cn("flex shrink-0 items-center overflow-hidden px-3 whitespace-nowrap text-secondary", divider)} style={{ width: 130 }}>
                <bdi dir="auto">{fmtDate(r.closeDate)}</bdi>
              </span>
              <span className={cn("flex shrink-0 items-center gap-2 overflow-hidden px-3 whitespace-nowrap", divider)} style={{ width: 120 }}>
                <Orb hue={ownerHue(r.contact.owner)} size={16} name={r.contact.owner} />
                <bdi dir="auto">{r.contact.owner.split(" ")[0]}</bdi>
              </span>
              <span className={cn("min-w-8 flex-1", divider)} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
