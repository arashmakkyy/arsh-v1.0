import { motion, useReducedMotion } from "motion/react";
import { Check, LoaderCircle, TriangleAlert } from "lucide-react";
import { HubSpotLogo, SalesforceLogo } from "./brand-icons";
import { cn } from "./cn";
import { SignalIcon } from "./parts";
import { CRM_LABEL, leadScore, type Lead, type LeadCrmId } from "./types";

export type PushState = "idle" | "pushing" | "done" | "error";

interface PanelProps {
  lead: Lead;
  scoring: boolean;
  crms: LeadCrmId[];
  crm: LeadCrmId;
  onCrmChange: (crm: LeadCrmId) => void;
  pushState: PushState;
  onPush: () => void;
}

const CRM_LOGOS = { hubspot: HubSpotLogo, salesforce: SalesforceLogo } as const;

export function LeadPanel({ lead, scoring, crms, crm, onCrmChange, pushState, onPush }: PanelProps) {
  const reduced = useReducedMotion();
  const score = leadScore(lead);
  const done = pushState === "done";
  const pushing = pushState === "pushing";
  const status = done
    ? `Contact and deal created in ${CRM_LABEL[crm]}`
    : pushing
      ? `Creating contact and deal in ${CRM_LABEL[crm]}`
      : pushState === "error"
        ? `Couldn't create the contact in ${CRM_LABEL[crm]}`
        : "Creates a contact and an open deal";

  const onRadioKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const dir = document.dir === "rtl" ? -1 : 1;
    const step = (e.key === "ArrowRight" ? 1 : -1) * dir;
    const next = crms[(crms.indexOf(crm) + step + crms.length) % crms.length]!;
    onCrmChange(next);
    requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>(`[data-ls-crm="${lead.id}-${next}"]`)?.focus();
    });
  };

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 p-3 min-[460px]:ps-[52px] min-[460px]:pe-4 min-[460px]:pt-1 min-[460px]:pb-4" role="region"
      aria-label={`${lead.name} score details`}>
      {lead.signals && lead.signals.length > 0 && (
        <ul aria-label="Signals" className="flex min-w-0 flex-wrap gap-2">
          {lead.signals.map((s) => (
            <li key={s.label}
              className="flex h-6 items-center gap-1 rounded-full bg-surface-muted ps-2 pe-2.5 text-xs leading-4 text-secondary">
              <SignalIcon kind={s.kind} />
              <bdi dir="ltr">{s.label}</bdi>
            </li>
          ))}
        </ul>
      )}

      {lead.breakdown && lead.breakdown.length > 0 && (
        <ul aria-label={`Score breakdown, ${score} of 100`} className="grid gap-2">
          {lead.breakdown.map((f, i) => (
            <li key={f.id} className="flex items-center gap-3">
              <span className="w-[100px] shrink-0 truncate text-xs leading-5 text-secondary min-[460px]:w-28">
                <bdi dir="ltr">{f.label}</bdi>
              </span>
              <span aria-hidden="true"
                className="h-1 min-w-0 flex-1 overflow-hidden rounded-[2px] bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)]">
                <motion.span className="block h-full rounded-[2px] bg-[color:var(--ls-accent)]"
                  initial={{ width: reduced || scoring ? `${scoring ? 0 : f.value}%` : "0%" }}
                  animate={{ width: scoring ? "0%" : `${f.value}%` }}
                  transition={reduced ? { duration: 0 } : { duration: 0.5, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }} />
              </span>
              <span className="w-7 shrink-0 text-end text-xs leading-5 tabular-nums text-foreground">
                {scoring ? "" : f.value}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-3 border-t border-border-subtle pt-4 min-[460px]:flex-row min-[460px]:items-center min-[460px]:justify-between">
        <p dir="auto" className={cn("flex min-w-0 items-center gap-1.5 text-xs leading-5",
          done ? "text-secondary" : "text-muted")}>
          {done && <Check size={14} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-[color:var(--ls-good)]" />}
          {pushState === "error" && <TriangleAlert size={14} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-[color:var(--danger)]" />}
          <span className="truncate">{status}</span>
        </p>

        <div className="flex items-center gap-2">
          {crms.length > 1 && (
            <div role="radiogroup" aria-label="Destination" onKeyDown={onRadioKey}
              className="flex shrink-0 gap-0.5 rounded-[14px] border border-border p-[2px]">
              {crms.map((id) => {
                const Logo = CRM_LOGOS[id];
                const selected = id === crm;
                return (
                  <button key={id} type="button" role="radio" aria-checked={selected}
                    aria-label={CRM_LABEL[id]} title={CRM_LABEL[id]}
                    data-ls-crm={`${lead.id}-${id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => onCrmChange(id)}
                    className={cn("grid h-[26px] w-[30px] place-items-center rounded-[11px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[color:var(--ls-accent)]",
                      selected && "bg-[color:var(--ls-tint)]")}>
                    <Logo size={16} className={id === "salesforce" ? "[&_path:first-child]:fill-[oklch(79%_0.105_234)]" : undefined} />
                  </button>
                );
              })}
            </div>
          )}
          <button type="button" onClick={onPush} disabled={done || pushing}
            className={cn("flex h-8 flex-1 items-center justify-center gap-2 rounded-[13px] px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-[color:var(--ls-accent)] min-[460px]:flex-none",
              done
                ? "border border-border bg-surface text-foreground"
                : "bg-[color:var(--ls-accent)] text-white hover:opacity-90 disabled:opacity-80")}>
            {done && <Check size={14} strokeWidth={1.5} aria-hidden="true" />}
            {pushing && <LoaderCircle size={14} strokeWidth={1.5} aria-hidden="true" className={reduced ? "" : "animate-spin"} />}
            <bdi dir="ltr">{done ? `In ${CRM_LABEL[crm]}` : pushing ? "Pushing" : pushState === "error" ? "Try again" : `Push to ${CRM_LABEL[crm]}`}</bdi>
          </button>
        </div>
      </div>
    </div>
  );
}
