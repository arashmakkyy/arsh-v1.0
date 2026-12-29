import type { RefObject } from "react";
import { Loader2 } from "lucide-react";
import { TrialRing } from "./ring";
import type { TrialActions } from "./card";
import { IconButtons, Swap, btnGhost, btnPrimary } from "./parts";
import type { TrialCopy } from "./copy";
import type { TrialBannerLabels, TrialSnoozeOption, TrialStatus } from "./types";

export function TrialBannerView({
  status,
  copy,
  sub,
  plan,
  daysLeft,
  trialDays,
  labels,
  warnAt,
  snoozable,
  dismissible,
  actions,
  adding,
  primaryRef,
  onSnooze,
  onDismiss,
}: {
  status: TrialStatus;
  copy: TrialCopy;
  sub: string;
  plan: string;
  daysLeft: number;
  trialDays: number;
  labels: TrialBannerLabels;
  warnAt: number;
  snoozable: boolean;
  dismissible: boolean;
  actions: TrialActions;
  adding: boolean;
  primaryRef: RefObject<HTMLButtonElement | null>;
  onSnooze: (option: TrialSnoozeOption) => void;
  onDismiss: () => void;
}) {
  const tone =
    status === "warning"
      ? "border-[color-mix(in_oklab,var(--tone-amber)_45%,var(--border))] bg-[color-mix(in_oklab,var(--tone-amber)_6%,var(--surface))]"
      : "border-border bg-surface";
  return (
    <section
      aria-label={`${plan} trial`}
      className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[20px] border py-2 pe-2 ps-[14px] text-foreground ${tone}`}
    >
      <TrialRing size={28} daysLeft={daysLeft} trialDays={trialDays} status={status} />
      <div className="min-w-0 flex-1 basis-48">
        <Swap id={copy.title}>
          <p className="truncate text-[13px] font-medium leading-5">{copy.title}</p>
        </Swap>
        <Swap id={sub}>
          <p className="text-xs leading-[18px] text-muted @max-[600px]:min-h-9">{sub}</p>
        </Swap>
      </div>
      <div className="order-4 flex w-full items-center justify-end gap-1 @min-[600px]:order-none @min-[600px]:w-auto">
        {status === "upgraded" ? (
          <>
            <button type="button" onClick={actions.onManage} className={`${btnGhost} h-8 px-3`}>
              {labels.manageBilling}
            </button>
            <button type="button" onClick={actions.onDone} className={`${btnPrimary} h-8 px-3`}>
              {labels.done}
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={actions.onCompare} className={`${btnGhost} h-8 px-3`}>
              {labels.comparePlans}
            </button>
            <button
              ref={primaryRef}
              type="button"
              onClick={actions.onPrimary}
              disabled={actions.primaryBusy}
              className={`${btnPrimary} h-8 px-3`}
            >
              {adding && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
              {actions.primaryLabel}
            </button>
          </>
        )}
      </div>
      <span className="order-3 @min-[600px]:order-none">
        <IconButtons
          labels={labels}
          warnAt={warnAt}
          snoozable={snoozable}
          dismissible={dismissible}
          onSnooze={onSnooze}
          onDismiss={onDismiss}
          divider
        />
      </span>
    </section>
  );
}
