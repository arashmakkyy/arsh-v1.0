import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useState } from "react";
import { BrandMark } from "./brand-marks";
import { cn } from "./cn";
import { ChevronDown, CopyIcon, NoteIcon, PhoneIcon } from "./glyphs";
import { btnOutline, Menu, menuItem, Orb, StarButton, StatusPill } from "./primitives";
import { RecordTabs } from "./record-tabs";
import type { CrmContact, CrmContactsLabels, CrmStatus } from "./types";

export interface RecordProps {
  labels: CrmContactsLabels;
  contact: CrmContact;
  stages: string[];
  owners: string[];
  ownerHue: (name: string) => number | undefined;
  money: (n: number) => string;
  fmtDate: (iso?: string) => string;
  onStar: () => void;
  onStatus: (s: CrmStatus) => void;
  onOwner: (name: string) => void;
  onCopyEmail: () => void;
  onLogCall: () => void;
  onAddNote: (title: string, body: string) => void;
  onMoveDeal: (dealId: string) => void;
  copied: boolean;
  logged: boolean;
}

type Tab = "activity" | "deals" | "notes";
const STATUSES: CrmStatus[] = ["Customer", "Lead", "Partner", "At risk"];

export function RecordPanel(p: RecordProps) {
  const L = p.labels;
  const c = p.contact;
  const [tab, setTab] = useState<Tab>("activity");
  const notes = c.activity.filter((a) => a.kind === "note");



  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-5 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex items-start gap-3">
          <Orb hue={c.hue} size={40} avatar={c.avatar} name={c.name} />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[17px] leading-[22px] font-semibold tracking-[-0.17px]"><bdi dir="auto">{c.name}</bdi></h2>
            <p className="flex items-center gap-1.5 truncate text-[13px] text-secondary">
              <bdi dir="auto">{c.role} {L.at}</bdi>
              {c.brand && <BrandMark brand={c.brand} size={13} />}
              <bdi dir="auto">{c.company}</bdi>
            </p>
          </div>
          <StarButton starred={c.starred} filled size={17} label={L.favorite} onToggle={p.onStar} />
        </div>

        <div className="mt-4 flex gap-2">
          <button type="button" className={btnOutline} onClick={p.onCopyEmail}>
            <CopyIcon size={15} /> <bdi dir="auto">{p.copied ? L.copied : L.copyEmail}</bdi>
          </button>
          <button type="button" className={btnOutline} onClick={p.onLogCall}>
            <PhoneIcon size={15} /> <bdi dir="auto">{p.logged ? L.logged : L.logCall}</bdi>
          </button>
          <button type="button" className={btnOutline} onClick={() => setTab("notes")}>
            <NoteIcon size={15} /> <bdi dir="auto">{L.addNote}</bdi>
          </button>
        </div>

        <dl className="mt-5 flex flex-col gap-[9px] text-[13px]">
          {[
            [L.email, <bdi key="e" dir="ltr">{c.email}</bdi>],
            [L.phone, <bdi key="p" dir="ltr">{c.phone}</bdi>],
            [L.company, (
              <span key="c" className="flex items-center gap-1.5">
                {c.brand && <BrandMark brand={c.brand} size={13} />}
                <bdi dir="auto">{c.company}</bdi>
                {c.domain && <span className="text-muted"><bdi dir="ltr">{c.domain}</bdi></span>}
              </span>
            )],
          ].map(([k, v]) => (
            <div key={k as string} className="flex items-center gap-3">
              <dt className="w-[92px] shrink-0 text-muted"><bdi dir="auto">{k}</bdi></dt>
              <dd className="min-w-0 truncate font-normal text-[color-mix(in_oklab,var(--foreground)_86%,var(--background))]">{v}</dd>
            </div>
          ))}
          <div className="flex items-center gap-3">
            <dt className="w-[92px] shrink-0 text-muted"><bdi dir="auto">{L.status}</bdi></dt>
            <dd>
              <Menu
                label={L.status}
                trigger={
                  <button type="button" className="flex items-center gap-1 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]">
                    <StatusPill status={c.tag} />
                    <ChevronDown size={13} className="text-muted" />
                  </button>
                }
              >
                {STATUSES.map((s) => (
                  <DropdownMenu.Item key={s} className={menuItem} onSelect={() => p.onStatus(s)}>
                    <StatusPill status={s} />
                  </DropdownMenu.Item>
                ))}
              </Menu>
            </dd>
          </div>
          <div className="flex items-center gap-3">
            <dt className="w-[92px] shrink-0 text-muted"><bdi dir="auto">{L.owner}</bdi></dt>
            <dd>
              <Menu
                label={L.owner}
                trigger={
                  <button type="button" className="flex items-center gap-1.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]">
                    <Orb hue={p.ownerHue(c.owner)} size={18} name={c.owner} />
                    <bdi dir="auto">{c.owner}</bdi>
                    <ChevronDown size={13} className="text-muted" />
                  </button>
                }
              >
                {p.owners.map((o) => (
                  <DropdownMenu.Item key={o} className={menuItem} onSelect={() => p.onOwner(o)}>
                    <Orb hue={p.ownerHue(o)} size={18} name={o} />
                    <bdi dir="auto">{o}</bdi>
                  </DropdownMenu.Item>
                ))}
              </Menu>
            </dd>
          </div>
          {[
            [L.location, c.location],
            [L.source, c.source ?? ""],
            [L.lastTouch, c.lastContact],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center gap-3">
              <dt className="w-[92px] shrink-0 text-muted"><bdi dir="auto">{k}</bdi></dt>
              <dd className="min-w-0 truncate font-normal text-[color-mix(in_oklab,var(--foreground)_86%,var(--background))]"><bdi dir="auto">{v}</bdi></dd>
            </div>
          ))}
        </dl>

        <div role="tablist" aria-label={L.activity} className="mt-6 flex rounded-[11px] bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] p-[3px]">
          {([
            ["activity", L.activity, c.activity.length],
            ["deals", L.deals, c.deals.length],
            ["notes", L.notes, notes.length],
          ] as Array<[Tab, string, number]>).map(([id, label, n]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                "mx-[8px] flex h-[26px] flex-1 items-center justify-center gap-1.5 rounded-[8px] text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]",
                tab === id ? "bg-surface font-medium shadow-[0_1px_3px_oklch(0_0_0/0.12)]" : "text-secondary hover:text-foreground",
              )}
            >
              <bdi dir="auto">{label}</bdi>
              <span className="text-[12px] text-muted tabular-nums">{n}</span>
            </button>
          ))}
        </div>
        <RecordTabs
          tab={tab}
          labels={L}
          contact={c}
          stages={p.stages}
          ownerHue={p.ownerHue}
          money={p.money}
          fmtDate={p.fmtDate}
          onAddNote={p.onAddNote}
          onMoveDeal={p.onMoveDeal}
        />
      </div>
    </div>
  );
}
