import { useCallback, useMemo, useState } from "react";
import { SpendChart } from "./chart";
import { cn } from "./cn";
import {
  billingPeriod,
  currentPlan,
  dailySpend,
  fill,
  invoices as sampleInvoices,
  meters as sampleMeters,
  money,
  paymentMethod,
  spendAlerts,
  spendStats,
  upgradePlan,
} from "./data";
import { MetersPanel } from "./meters";
import { PlanPanel } from "./plan";
import { AlertsPanel, InvoicesPanel } from "./sections";
import { UpgradeSheet } from "./sheet";
import { HEAD, MUTED, PANEL } from "./styles";
import {
  DEFAULT_LABELS,
  type Plan,
  type SpendAlert,
  type UsageBillingProps,
} from "./types";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function UsageBilling({
  period = billingPeriod,
  daily = dailySpend,
  budget = 2000,
  meters = sampleMeters,
  plan = currentPlan,
  upgrade = upgradePlan,
  defaultAlerts = spendAlerts,
  onAlertsChange,
  invoices = sampleInvoices,
  payment = paymentMethod,
  onUpgrade,
  onDownloadInvoice,
  currency = "EUR",
  labels: labelOverrides,
  className,
}: UsageBillingProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const [current, setCurrent] = useState<Plan>(plan);
  const [upgraded, setUpgraded] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [alerts, setAlerts] = useState<SpendAlert[]>(defaultAlerts);
  const [announcement, setAnnouncement] = useState("");

  const stats = useMemo(() => spendStats(daily, period), [daily, period]);
  const limits = useMemo(() => {
    const merged: Record<string, number> = {};
    for (const meter of meters) merged[meter.id] = current.limits[meter.id] ?? meter.limit;
    return merged;
  }, [meters, current]);

  const changeAlerts = useCallback(
    (next: SpendAlert[]) => {
      setAlerts(next);
      onAlertsChange?.(next);
    },
    [onAlertsChange],
  );

  const pay = useCallback(async () => {
    if (!upgrade) return;
    if (onUpgrade) {
      await onUpgrade(upgrade);
    } else {
      await wait(1100);
    }
    setCurrent(upgrade);
    setUpgraded(true);
    setSheetOpen(false);
    setAnnouncement(fill(labels.upgraded, { plan: upgrade.name }));
  }, [upgrade, onUpgrade, labels.upgraded]);

  const download = useCallback(
    async (invoice: (typeof invoices)[number]) => {
      if (onDownloadInvoice) {
        await onDownloadInvoice(invoice);
      } else {
        await wait(800);
      }
    },
    [onDownloadInvoice],
  );

  return (
    <div
      className={cn(
        "@container w-full bg-background font-sans text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground antialiased",
        className,
      )}
    >
      <header>
        <h2 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.075px]">
          {labels.title}
        </h2>
        <p className={cn("mt-[2px] text-[13px] leading-[18.85px]", MUTED)}>
          <bdi dir="ltr">
            {period.label} · {fill(labels.dayOf, { today: period.today, days: period.days })}
          </bdi>
        </p>
      </header>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 @min-[700px]:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <MetersPanel meters={meters} limits={limits} period={period} labels={labels} />

        <section aria-label={labels.spendSoFar} className={cn(PANEL, "min-w-0 p-4 @max-[699px]:p-3.5")}>
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 @max-[699px]:gap-x-4">
            <div>
              <h3 className={cn(HEAD, "font-normal text-secondary")}>{labels.spendSoFar}</h3>
              <p className="text-[20px] leading-[22px] font-medium tracking-[-0.4px]">
                <bdi dir="ltr">{money(currency, stats.spent)}</bdi>
              </p>
            </div>
            <dl className="flex gap-6 @max-[699px]:gap-4">
              <div className="grid gap-0.5">
                <dt className={cn("text-xs leading-[17.4px] font-medium", MUTED)}>
                  {labels.projected}
                </dt>
                <dd className="text-[13px] leading-[18.85px] font-medium">
                  <bdi dir="ltr">{money(currency, stats.projected)}</bdi>
                </dd>
              </div>
              <div className="grid gap-0.5">
                <dt className={cn("text-xs leading-[17.4px] font-medium", MUTED)}>
                  {labels.budget}
                </dt>
                <dd className="text-[13px] leading-[18.85px] font-medium">
                  <bdi dir="ltr">{money(currency, budget)}</bdi>
                </dd>
              </div>
            </dl>
          </div>
          <SpendChart
            daily={daily}
            period={period}
            budget={budget}
            alerts={alerts}
            currency={currency}
            labels={labels}
            stats={stats}
          />
        </section>

        <PlanPanel
          plan={current}
          upgrade={upgrade}
          meters={meters}
          period={period}
          payment={payment}
          currency={currency}
          labels={labels}
          upgraded={upgraded}
          onOpenSheet={() => setSheetOpen(true)}
        />
      </div>

      {alerts.length > 0 || invoices.length > 0 ? (
        <div className="mt-3 grid gap-3 @min-[900px]:grid-cols-2">
          {alerts.length > 0 ? (
            <AlertsPanel
              alerts={alerts}
              currency={currency}
              labels={labels}
              onChange={changeAlerts}
            />
          ) : null}
          {invoices.length > 0 ? (
            <InvoicesPanel
              invoices={invoices}
              currency={currency}
              labels={labels}
              onDownload={download}
            />
          ) : null}
        </div>
      ) : null}

      {upgrade ? (
        <UpgradeSheet
          open={sheetOpen}
          plan={current}
          upgrade={upgrade}
          meters={meters}
          period={period}
          payment={payment}
          currency={currency}
          labels={labels}
          simulated={!onUpgrade}
          onClose={() => setSheetOpen(false)}
          onPay={pay}
        />
      ) : null}

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}

export default UsageBilling;
