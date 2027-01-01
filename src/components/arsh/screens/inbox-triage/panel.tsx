import { Check, ChevronDown, Copy, Plus } from "lucide-react";
import { useState } from "react";
import { GitHubLogo, StripeLogo } from "./brand-icons";
import { cn } from "./cn";
import type { InboxTriageLabels } from "./labels";
import type { TriageConversation, TriageCustomer, TriagePriority, TriageTag } from "./types";
import { Menu, MenuItem, Orb, TagBadge } from "./ui";

interface Props {
  labels: InboxTriageLabels;
  c: TriageConversation;
  customer: TriageCustomer;
  tags: TriageTag[];
  onPriority: (p: TriagePriority) => void;
  onToggleTag: (id: string) => void;
  onRefund: () => void;
  refunded: boolean;
  onCreateIssue: () => void;
  onUnlink: () => void;
}

function Section({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="border-t border-border-subtle py-5 first:border-t-0 first:pt-0">
      {title ? <h3 className="flex items-center gap-1.5 font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] font-medium tracking-[-0.39px] text-foreground">{title}</h3> : null}
      <div className={title ? "mt-3" : undefined}>{children}</div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-3 py-[5px] text-[13px] leading-[18.2px]">
      <span className="w-28 shrink-0 text-muted">{label}</span>
      <span className="min-w-0 flex-1 font-normal text-foreground"><bdi>{value}</bdi></span>
    </div>
  );
}

export function CustomerPanel(p: Props) {
  const L = p.labels;
  const cust = p.customer;
  const [copied, setCopied] = useState(false);
  const priorities: TriagePriority[] = ["urgent", "high", "normal", "low"];
  return (
    <div className="h-full overflow-y-auto px-5 pt-5 pb-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex items-center gap-3 pb-5">
        <Orb name={cust.name} size={44} />
        <div className="min-w-0">
          <div className="truncate font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.45px] text-foreground"><bdi>{cust.name}</bdi></div>
          <button type="button" aria-label={`Copy ${cust.email}`}
            onClick={() => { void navigator.clipboard?.writeText(cust.email).catch(() => undefined); setCopied(true); setTimeout(() => setCopied(false), 1600); }}
            className="mt-1 flex max-w-full items-center gap-1.5 text-[12.5px] text-muted hover:text-foreground">
            <span className="truncate"><bdi dir="ltr">{cust.email}</bdi></span>
            {copied ? <Check size={12} strokeWidth={1.6} aria-hidden="true" /> : <Copy size={12} strokeWidth={1.6} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <Section title={null}>
        <Row label={L.company} value={cust.company} />
        <Row label={L.plan} value={cust.plan} />
        <Row label={L.localTime} value={cust.localTime} />
        <Row label={L.customerSince} value={cust.since} />
      </Section>

      <Section title={<><StripeLogo size={14} />{L.billing}</>}>
        <Row label={L.mrr} value={cust.mrr} />
        <Row label={L.lastInvoice} value={cust.lastInvoice} />
        <Row label={L.nextInvoice} value={cust.nextInvoice} />
        {cust.duplicateCharge ? (
          <div className="mt-3 rounded-panel bg-[color-mix(in_oklab,var(--tone-rose)_8%,transparent)] px-3.5 py-3">
            <p className="text-[12.5px] leading-[17px] text-foreground"><bdi>{L.duplicateCharge} {cust.duplicateCharge}.</bdi></p>
            <button type="button" onClick={p.onRefund} disabled={p.refunded}
              className="mt-2.5 inline-flex h-8 items-center rounded-full bg-foreground px-3.5 text-[13px] text-background transition-opacity disabled:opacity-50">
              {p.refunded ? "Refunded" : `${L.refund} ${cust.duplicateCharge.split(" on ")[0]}`}
            </button>
          </div>
        ) : null}
      </Section>

      <Section title={L.priority}>
        <div className="flex rounded-full bg-surface-muted p-1" role="tablist" aria-label={L.priority}>
          {priorities.map((pr) => (
            <button key={pr} type="button" role="tab" aria-selected={p.c.priority === pr} onClick={() => p.onPriority(pr)}
              className={cn("h-8 flex-1 rounded-full text-[13px] transition-colors",
                p.c.priority === pr ? "bg-surface font-medium text-foreground shadow-[0_0_0_1px_var(--border-subtle)]" : "text-secondary hover:text-foreground")}>
              {L.priorities[pr]}
            </button>
          ))}
        </div>
      </Section>

      <Section title={L.tags}>
        <div className="flex flex-wrap items-center gap-1.5">
          {p.tags.filter((t) => p.c.tagIds.includes(t.id)).map((t) => (
            <TagBadge key={t.id} tag={t} onRemove={() => p.onToggleTag(t.id)} />
          ))}
          <Menu align="start" trigger={
            <button type="button" className="inline-flex h-7 items-center gap-1 rounded-full border border-border px-2.5 text-[13px] text-foreground hover:bg-surface-muted">
              <Plus size={13} strokeWidth={1.6} aria-hidden="true" />{L.addTag}
              <ChevronDown size={13} strokeWidth={1.6} className="text-muted" aria-hidden="true" />
            </button>
          }>
            {p.tags.map((t) => (
              <MenuItem key={t.id} onSelect={() => p.onToggleTag(t.id)}>
                <TagBadge tag={t} />
                {p.c.tagIds.includes(t.id) ? <Check size={14} strokeWidth={1.6} className="ms-auto" aria-hidden="true" /> : null}
              </MenuItem>
            ))}
          </Menu>
        </div>
      </Section>

      <Section title={<><GitHubLogo size={14} className="text-foreground" />{L.linkedIssue}</>}>
        {p.c.linkedIssue ? (
          <div className="rounded-panel border border-border px-3.5 py-3">
            <div className="flex items-center gap-2 text-[12px] text-muted">
              <span className="truncate"><bdi dir="ltr">{p.c.linkedIssue.ref}</bdi></span>
              <span className="ms-auto inline-flex h-5 shrink-0 items-center rounded-full bg-[color-mix(in_oklab,var(--tone-green)_14%,transparent)] px-2 text-[11px] font-medium text-tone-green">{L.open}</span>
            </div>
            <p className="mt-2 text-[13px] leading-[18px] text-foreground"><bdi>{p.c.linkedIssue.title}</bdi></p>
            <button type="button" onClick={p.onUnlink} className="mt-2.5 text-[13px] text-secondary hover:text-foreground">{L.unlink}</button>
          </div>
        ) : (
          <div>
            <p className="text-[13px] text-muted">{L.trackHint}</p>
            <button type="button" onClick={p.onCreateIssue}
              className="mt-2.5 inline-flex h-8 items-center rounded-full border border-border px-3.5 text-[13px] text-foreground hover:bg-surface-muted">
              {L.createIssue}
            </button>
          </div>
        )}
      </Section>

      <Section title={L.otherConversations}>
        {cust.history.length ? (
          <ul className="flex flex-col gap-3">
            {cust.history.map((h) => (
              <li key={h.subject}>
                <div className="text-[13px] leading-[18px] font-medium text-foreground"><bdi>{h.subject}</bdi></div>
                {h.meta ? <div className="text-[12px] text-muted"><bdi>{h.meta}</bdi></div> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[13px] text-muted"><bdi>{L.firstConversation} {cust.name.split(" ")[0]}</bdi></p>
        )}
      </Section>
    </div>
  );
}
