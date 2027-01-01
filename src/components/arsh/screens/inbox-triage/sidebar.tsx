import * as Switch from "@radix-ui/react-switch";
import { Check, ChevronDown, ChevronRight, ChevronsUpDown, CircleDashed, Clock, Inbox, PanelLeft, UserRound, Users } from "lucide-react";
import { cn } from "./cn";
import type { InboxTriageLabels } from "./labels";
import type { TriageAgent, TriageTag } from "./types";
import { Menu, MenuItem, Orb } from "./ui";
import { Bug, CreditCard, KeyRound, Lightbulb } from "lucide-react";

export type View = { kind: "queue"; id: string } | { kind: "label"; id: string } | { kind: "agent"; id: string };

const TAG_ICONS = { bug: Bug, billing: CreditCard, feature: Lightbulb, onboarding: Lightbulb, account: KeyRound };

interface Props {
  labels: InboxTriageLabels;
  workspace: string;
  view: View;
  counts: Record<string, number>;
  tags: TriageTag[];
  agents: TriageAgent[];
  loads: Record<string, number>;
  current: TriageAgent;
  available: boolean;
  onView: (v: View) => void;
  onAvailable: (v: boolean) => void;
  onCollapse?: () => void;
}

export function Sidebar(p: Props) {
  const L = p.labels;
  const queues = [
    { id: "inbox", label: L.inbox, icon: Inbox },
    { id: "mine", label: L.assignedToMe, icon: UserRound },
    { id: "unassigned", label: L.unassigned, icon: CircleDashed },
    { id: "snoozed", label: L.snoozed, icon: Clock },
    { id: "resolved", label: L.resolved, icon: Check },
  ];
  const row = (active: boolean) => cn(
    "flex h-8 w-full items-center gap-2.5 rounded-[8px] px-2 text-start text-[13px] leading-[18.2px] transition-colors",
    active ? "bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] font-normal text-foreground" : "text-secondary hover:bg-surface/70 hover:text-foreground",
  );
  return (
    <div className="flex h-full min-h-0 flex-col bg-[color-mix(in_oklab,var(--foreground)_1.6%,var(--background))] p-2">
      <div className="flex h-9 items-center gap-1 ps-1">
        <Menu align="start" trigger={
          <button type="button" className="flex min-w-0 flex-1 items-center gap-2 rounded-[8px] px-1 py-1 text-start hover:bg-surface/70">
            <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" className="text-foreground"><path d="M2 2h9v4H6v5H2zM16 16H7v-4h5V7h4z" /></svg>
            </span>
            <span className="truncate text-[13px] leading-[17.55px] font-medium text-foreground"><bdi>{p.workspace} support</bdi></span>
            <ChevronDown size={14} strokeWidth={1.6} className="shrink-0 text-muted" aria-hidden="true" />
          </button>
        }>
          <MenuItem><span className="flex flex-col"><span>{p.workspace} support</span><span className="text-[12px] text-muted">Business plan, 4 agents</span></span></MenuItem>
          <MenuItem><span className="flex flex-col"><span>{p.workspace} sales</span><span className="text-[12px] text-muted">Starter plan, 2 agents</span></span></MenuItem>
        </Menu>
        {p.onCollapse ? (
          <button type="button" aria-label="Toggle sidebar" onClick={p.onCollapse}
            className="grid size-8 shrink-0 place-items-center rounded-[8px] text-secondary hover:bg-surface/70 hover:text-foreground">
            <PanelLeft size={16} strokeWidth={1.6} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <nav className="mt-1.5 flex min-h-0 flex-1 flex-col overflow-y-auto" aria-label="Queues">
        <div className="flex flex-col gap-px">
          {queues.map((q) => (
            <button key={q.id} type="button" onClick={() => p.onView({ kind: "queue", id: q.id })}
              aria-current={p.view.kind === "queue" && p.view.id === q.id ? "page" : undefined}
              className={row(p.view.kind === "queue" && p.view.id === q.id)}>
              <q.icon size={16} strokeWidth={1.6} className="shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{q.label}</span>
              {p.counts[q.id] ? <span className="text-[12px] text-muted tabular-nums">{p.counts[q.id]}</span> : null}
            </button>
          ))}
        </div>

        <div className="mt-4 flex h-[22px] items-center gap-1 px-2 text-[13px] text-muted">
          <span>{L.labels}</span>
        </div>
        <div className="mt-1 flex flex-col gap-px">
          {p.tags.map((t) => {
            const Icon = TAG_ICONS[t.icon];
            const active = p.view.kind === "label" && p.view.id === t.id;
            return (
              <button key={t.id} type="button" onClick={() => p.onView({ kind: "label", id: t.id })} className={row(active)}>
                <Icon size={16} strokeWidth={1.6} className="shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate"><bdi>{t.label}</bdi></span>
                {p.counts[`label:${t.id}`] ? <span className="text-[12px] text-muted tabular-nums">{p.counts[`label:${t.id}`]}</span> : null}
              </button>
            );
          })}
        </div>

        <TeamSection {...p} row={row} />
      </nav>

      <div className="border-t border-border-subtle px-2 pt-3 pb-1">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <div className="text-[13px] leading-[18.2px] font-medium text-foreground">{p.available ? L.available : L.away}</div>
            <div className="text-[12px] leading-[16.8px] whitespace-nowrap text-muted">{p.available ? L.availableHint : L.awayHint}</div>
          </div>
          <Switch.Root checked={p.available} onCheckedChange={p.onAvailable} aria-label={L.available}
            className="relative h-6 w-[42px] shrink-0 rounded-full bg-control-track transition-colors data-[state=checked]:bg-foreground">
            <Switch.Thumb className="block size-5 translate-x-[2px] rounded-full bg-background shadow-[var(--control-thumb-shadow)] transition-transform data-[state=checked]:translate-x-[20px] rtl:-translate-x-[2px] rtl:data-[state=checked]:-translate-x-[20px]" />
          </Switch.Root>
        </div>
        <button type="button" className="mt-2 flex w-full items-center gap-2.5 rounded-[8px] px-0 py-1 text-start hover:bg-surface/70">
          <Orb name={p.current.name} size={28} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] leading-[17.55px] font-medium text-foreground"><bdi>{p.current.name}</bdi></span>
            <span className="block truncate text-[12px] leading-[16.8px] text-muted"><bdi>{p.current.role}</bdi></span>
          </span>
          <ChevronsUpDown size={14} strokeWidth={1.6} className="shrink-0 text-muted" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function TeamSection(p: Props & { row: (a: boolean) => string }) {
  const others = p.agents.filter((a) => a.id !== p.current.id);
  return (
    <details className="group mt-4" open={false}>
      <summary className="flex h-[22px] cursor-pointer list-none items-center gap-1 px-2 text-[13px] text-muted [&::-webkit-details-marker]:hidden">
        <Users size={16} strokeWidth={1.6} className="me-1.5" aria-hidden="true" />
        <span>{p.labels.team}</span>
        <ChevronRight size={14} strokeWidth={1.6} className="transition-transform group-open:rotate-90 rtl:-scale-x-100" aria-hidden="true" />
      </summary>
      <div className="mt-1 flex flex-col gap-px">
        {others.map((a) => {
          const load = p.loads[a.id] ?? 0;
          const active = p.view.kind === "agent" && p.view.id === a.id;
          return (
            <button key={a.id} type="button" onClick={() => p.onView({ kind: "agent", id: a.id })} className={p.row(active)}>
              <Orb name={a.name} size={18} />
              <span className="min-w-0 flex-1 truncate"><bdi>{a.name.split(" ")[0]}</bdi></span>
              {a.away ? <span className="text-[12px] text-muted"><bdi>{a.away}</bdi></span> : (
                <span aria-hidden="true" className="h-1 w-9 overflow-hidden rounded-full bg-border">
                  <span className="block h-full rounded-full bg-secondary" style={{ width: `${Math.min(100, (load / a.capacity) * 100)}%` }} />
                </span>
              )}
              <span className="w-3 text-end text-[12px] text-muted tabular-nums">{load}</span>
            </button>
          );
        })}
      </div>
    </details>
  );
}
