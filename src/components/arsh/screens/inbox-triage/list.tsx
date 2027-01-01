import * as Checkbox from "@radix-ui/react-checkbox";
import { ArrowUpDown, Check, ChevronDown, Minus, Search } from "lucide-react";
import { cn } from "./cn";
import type { InboxTriageLabels } from "./labels";
import type { TriageAgent, TriageConversation, TriageCustomer } from "./types";
import { ChannelIcon, DuePill, Menu, MenuItem, Orb, PriorityGlyph } from "./ui";

export type Segment = "all" | "unread" | "due";
export type Sort = "newest" | "waiting" | "due";

interface Props {
  labels: InboxTriageLabels;
  rows: TriageConversation[];
  customers: Map<string, TriageCustomer>;
  agents: Map<string, TriageAgent>;
  activeId?: string;
  checked: Set<string>;
  segment: Segment;
  counts: Record<Segment, number>;
  sort: Sort;
  query: string;
  searchRef: React.RefObject<HTMLInputElement | null>;
  onSegment: (s: Segment) => void;
  onSort: (s: Sort) => void;
  onQuery: (q: string) => void;
  onOpen: (id: string) => void;
  onCheck: (id: string, v: boolean) => void;
  onCheckAll: (v: boolean) => void;
  bulk: React.ReactNode;
}

export function preview(c: TriageConversation): string {
  const last = [...c.messages].reverse().find((m) => m.kind !== "event");
  if (!last) return "";
  if (last.kind === "note") return `Note: ${last.body}`;
  if (last.kind === "agent") return `You: ${last.body}`;
  return last.body;
}

export function ConversationList(p: Props) {
  const L = p.labels;
  const segments: Array<{ id: Segment; label: string }> = [
    { id: "all", label: L.all }, { id: "unread", label: L.unread }, { id: "due", label: L.dueSoon },
  ];
  const sortLabel = p.sort === "newest" ? L.newest : p.sort === "waiting" ? L.waitingLongest : L.replyDueFirst;
  const allChecked = p.rows.length > 0 && p.rows.every((r) => p.checked.has(r.id));
  const someChecked = p.rows.some((r) => p.checked.has(r.id));
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-[52px] shrink-0 items-center gap-2 px-4 pt-2 max-[679px]:h-[55px] max-[679px]:border-b max-[679px]:border-border-subtle max-[679px]:px-3 max-[679px]:pt-[3px]">
        {p.checked.size > 0 ? (
          <>
            <Checkbox.Root checked={allChecked ? true : someChecked ? "indeterminate" : false}
              onCheckedChange={(v) => p.onCheckAll(v === true)} aria-label="Select all"
              className="grid size-[18px] shrink-0 place-items-center rounded-[5px] border border-border-strong bg-surface text-control-glyph data-[state=checked]:border-control-on data-[state=checked]:bg-control-on data-[state=indeterminate]:border-control-on data-[state=indeterminate]:bg-control-on">
              <Checkbox.Indicator>{allChecked ? <Check size={12} strokeWidth={2.4} /> : <Minus size={12} strokeWidth={2.4} />}</Checkbox.Indicator>
            </Checkbox.Root>
            <span className="text-[13px] font-medium whitespace-nowrap text-foreground"><bdi dir="ltr">{p.checked.size} {L.selected}</bdi></span>
            <div className="ms-auto flex items-center gap-1">{p.bulk}</div>
          </>
        ) : (
          <>
            <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-surface px-3 focus-within:border-border-strong">
              <Search size={16} strokeWidth={1.6} className="shrink-0 text-muted" aria-hidden="true" />
              <span className="sr-only">{L.search}</span>
              <input ref={p.searchRef} value={p.query} onChange={(e) => p.onQuery(e.target.value)}
                placeholder={L.search} aria-label={`${L.search} conversations`}
                className="min-w-0 flex-1 bg-transparent text-[14px] text-foreground outline-none placeholder:text-muted" />
            </label>
            <Menu trigger={
              <button type="button" className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-[13px] text-foreground hover:bg-surface-muted">
                <ArrowUpDown size={14} strokeWidth={1.6} aria-hidden="true" />
                <span className="font-medium"><bdi>{sortLabel}</bdi></span>
                <ChevronDown size={14} strokeWidth={1.6} className="text-muted" aria-hidden="true" />
              </button>
            }>
              {([["newest", L.newest], ["waiting", L.waitingLongest], ["due", L.replyDueFirst]] as Array<[Sort, string]>).map(([id, label]) => (
                <MenuItem key={id} onSelect={() => p.onSort(id)}>
                  <span className="flex-1">{label}</span>
                  {p.sort === id ? <Check size={14} strokeWidth={1.6} aria-hidden="true" /> : null}
                </MenuItem>
              ))}
            </Menu>
          </>
        )}
      </div>

      <div className="shrink-0 px-4 pt-[17px] pb-1 max-[679px]:px-3 max-[679px]:pt-[11px] max-[679px]:pb-[10px]" role="tablist" aria-label="Filter">
        <div className="flex rounded-full bg-surface-muted p-1">
          {segments.map((s) => (
            <button key={s.id} type="button" role="tab" aria-selected={p.segment === s.id} onClick={() => p.onSegment(s.id)}
              className={cn("flex h-8 flex-1 items-center justify-center gap-1.5 rounded-full text-[13px] transition-colors",
                p.segment === s.id ? "bg-surface font-medium text-foreground shadow-[0_0_0_1px_var(--border-subtle),0_1px_2px_color-mix(in_oklab,var(--foreground)_6%,transparent)]" : "text-secondary hover:text-foreground")}>
              {s.label}
              <span className="text-[12px] text-muted tabular-nums">{p.counts[s.id]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pt-[7px] pb-20 max-[679px]:px-1 max-[679px]:pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="listbox" aria-label="Conversations">
        {p.rows.map((c) => (
          <Row key={c.id} c={c} p={p} />
        ))}
        {p.rows.length === 0 ? <p className="px-3 py-10 text-center text-[13px] text-muted">No conversations here.</p> : null}
      </div>
    </div>
  );
}

function Row({ c, p }: { c: TriageConversation; p: Props }) {
  const customer = p.customers.get(c.customerId);
  const assignee = c.assigneeId ? p.agents.get(c.assigneeId) : undefined;
  const active = p.activeId === c.id;
  const checked = p.checked.has(c.id);
  return (
    <div className={cn("group relative rounded-panel", active && "bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]")}>
      <button type="button" role="option" aria-selected={active} aria-current={active ? "true" : undefined}
        aria-label={`${customer?.name ?? ""}, ${c.subject}${c.unread ? ", unread" : ""}`}
        onClick={() => p.onOpen(c.id)}
        className="flex w-full gap-3 rounded-panel px-3 pt-[11px] pb-[13px] text-start outline-none focus-visible:ring-2 focus-visible:ring-focus">
        <span className="relative shrink-0">
          <Orb name={customer?.name ?? "?"} size={26} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-1.5">
            <span className={cn("truncate text-[13px] leading-[21px] text-foreground", c.unread && "font-medium")}><bdi>{customer?.name}</bdi></span>
            <span className="min-w-0 flex-1 truncate text-[12px] leading-[16.8px] text-muted max-[440px]:hidden"><bdi>{customer?.company}</bdi></span><span aria-hidden="true" className="hidden flex-1 max-[440px]:block" />
            <span className={cn("shrink-0 text-[12px] leading-[16.8px] tabular-nums", c.unread ? "font-medium text-secondary" : "text-muted")}><bdi dir="ltr">{c.ago}</bdi></span>
          </span>
          <span className={cn("block truncate text-[13px] leading-[20px]", c.unread ? "text-foreground" : "text-secondary")}><bdi>{c.subject}</bdi></span>
          <span className="block truncate text-[12px] leading-[20px] text-muted max-[679px]:tracking-[-0.009em]"><bdi>{preview(c)}</bdi></span>
          <span className="mt-1.5 flex h-5 items-center gap-2">
            <PriorityGlyph priority={c.priority} />
            <ChannelIcon channel={c.channel} />
            {c.status === "open" && c.dueInMinutes !== undefined
              ? <DuePill dueInMinutes={c.dueInMinutes} replyIn={p.labels.replyIn} overdue={p.labels.overdue} />
              : c.status === "snoozed" ? <span className="text-[11px] font-medium text-secondary"><bdi>{p.labels.snoozedUntil} {c.snoozedUntil}</bdi></span>
              : c.status === "resolved" ? <span className="text-[11px] font-medium text-secondary"><bdi>{p.labels.resolvedLabel} {c.resolvedAt}</bdi></span>
              : null}
            <span className="ms-auto shrink-0">
              {assignee ? <Orb name={assignee.name} size={16} /> : (
                <span aria-hidden="true" className="block size-4 rounded-full border border-dashed border-border-strong" />
              )}
            </span>
          </span>
        </span>
      </button>
      <Checkbox.Root checked={checked} onCheckedChange={(v) => p.onCheck(c.id, v === true)}
        aria-label={`Select ${c.subject}`}
        className={cn("absolute start-3 top-[11px] grid size-[18px] place-items-center rounded-[5px] border border-border-strong bg-surface text-control-glyph transition-opacity data-[state=checked]:border-control-on data-[state=checked]:bg-control-on",
          checked ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100")}>
        <Checkbox.Indicator><Check size={12} strokeWidth={2.4} /></Checkbox.Indicator>
      </Checkbox.Root>
    </div>
  );
}
