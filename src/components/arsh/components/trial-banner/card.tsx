import type { ReactNode } from "react";
import { Lock, Users } from "lucide-react";
import { LinearLogo, OktaLogo, SlackLogo } from "../../lib/brand-icons";
import { TrialRing } from "./ring";
import { IconButtons, Swap, btnGhost, btnPrimary } from "./parts";
import type { TrialCopy } from "./copy";
import type { TrialBannerLabels, TrialFeature, TrialSnoozeOption, TrialStatus } from "./types";

export const DEFAULT_FEATURES: TrialFeature[] = [
  { id: "sso", label: "Single sign-on with Okta" },
  { id: "slack", label: "Slack alerts", detail: "4 channels" },
  { id: "linear", label: "Linear issue sync", detail: "148 issues" },
  { id: "seats", label: "Team seats", detail: "12 in use" },
];

function featureIcon(feature: TrialFeature): ReactNode {
  if (feature.icon) return feature.icon;
  if (feature.id === "sso") return <OktaLogo size={14} />;
  if (feature.id === "slack") return <SlackLogo size={14} />;
  if (feature.id === "linear") return <LinearLogo size={14} />;
  if (feature.id === "seats") return <Users size={14} className="text-secondary" />;
  return <Users size={14} className="text-secondary" />;
}

export interface TrialActions {
  primaryLabel: string;
  primaryBusy: boolean;
  onPrimary: () => void;
  onCompare: () => void;
  onManage: () => void;
  onDone: () => void;
}

export function TrialCard({
  status,
  copy,
  plan,
  daysLeft,
  trialDays,
  features,
  labels,
  warnAt,
  snoozable,
  dismissible,
  actions,
  onSnooze,
  onDismiss,
  floating = false,
}: {
  status: TrialStatus;
  copy: TrialCopy;
  plan: string;
  daysLeft: number;
  trialDays: number;
  features: TrialFeature[];
  labels: TrialBannerLabels;
  warnAt: number;
  snoozable: boolean;
  dismissible: boolean;
  actions: TrialActions;
  onSnooze: (option: TrialSnoozeOption) => void;
  onDismiss: () => void;
  floating?: boolean;
}) {
  const expired = status === "expired";
  const upgraded = status === "upgraded";
  const tone =
    status === "warning"
      ? "border-[color-mix(in_oklab,var(--tone-amber)_45%,var(--border))] bg-[color-mix(in_oklab,var(--tone-amber)_6%,var(--surface))]"
      : "border-border bg-surface";
  return (
    <section
      aria-label={`${plan} trial`}
      className={`w-full max-w-[340px] rounded-[20px] border p-4 text-foreground ${tone} ${
        floating ? "border-0" : ""
      }`}
    >
      <div className="flex items-start justify-between">
        <TrialRing size={40} daysLeft={daysLeft} trialDays={trialDays} status={status} />
        <span className="-me-[5px] -mt-[5px]">
          <IconButtons
            labels={labels}
            warnAt={warnAt}
            snoozable={snoozable}
            dismissible={dismissible}
            onSnooze={onSnooze}
            onDismiss={onDismiss}
          />
        </span>
      </div>
      <div className="mt-3 flex flex-col gap-[2px]">
        <Swap id={copy.title}>
          <p className="truncate text-[13px] font-medium leading-5">{copy.title}</p>
        </Swap>
        <Swap id={copy.cardSub}>
          <p className="truncate text-xs leading-[18px] text-muted">{copy.cardSub}</p>
        </Swap>
      </div>
      <div className="mt-4 border-t border-border-subtle pt-3">
        <Swap id={copy.listHead}>
          <p className="text-xs leading-4 text-muted">{copy.listHead}</p>
        </Swap>
        <ul className="mt-1">
          {features.map((feature) => (
            <li
              key={feature.id}
              className={`flex h-8 items-center gap-2 text-xs leading-[18px] ${
                expired ? "opacity-70 saturate-50" : ""
              }`}
            >
              <span className="grid w-4 shrink-0 place-items-center">{featureIcon(feature)}</span>
              <span className="min-w-0 flex-1 truncate">{feature.label}</span>
              {feature.detail && (
                <bdi dir="ltr" className="shrink-0 text-muted">
                  {feature.detail}
                </bdi>
              )}
              {expired && <Lock size={12} className="shrink-0 text-muted" aria-hidden="true" />}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-4 flex flex-col gap-1">
        {upgraded ? (
          <>
            <button type="button" onClick={actions.onDone} className={`${btnPrimary} h-[38px] rounded-[14px] px-4`}>
              {labels.done}
            </button>
            <button type="button" onClick={actions.onManage} className={`${btnGhost} h-[38px] rounded-[14px] px-4`}>
              {labels.manageBilling}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={actions.onPrimary}
              disabled={actions.primaryBusy}
              className={`${btnPrimary} h-[38px] rounded-[14px] px-4`}
            >
              {actions.primaryLabel}
            </button>
            <button type="button" onClick={actions.onCompare} className={`${btnGhost} h-[38px] rounded-[14px] px-4`}>
              {labels.comparePlans}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
