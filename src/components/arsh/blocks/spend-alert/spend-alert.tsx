import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { SpendBar } from "./bar";
import { cn } from "./cn";
import { derive, fill, grouped, money, sameSettings } from "./logic";
import { FadeLine, META, StatusBadge } from "./parts";
import { Footer, LABEL, META13, NotifySections, SECTION } from "./sections";
import { SlackPreview } from "./preview";
import {
  DEFAULT_DESTINATIONS,
  DEFAULT_LABELS,
  DEFAULT_PERIOD,
  DEFAULT_SETTINGS,
} from "./types";
import type { SpendAlertProps, SpendAlertSettings } from "./types";

type Phase = "idle" | "saving" | "sending" | "saved" | "sent" | "save-error" | "send-error";

export function SpendAlert({
  title = "Spend alerts",
  project = "Production",
  scope = "Model API usage",
  spend = 3412.8,
  forecast,
  period = DEFAULT_PERIOD,
  currency = "USD",
  defaultValue,
  markers = [50, 80, 100],
  destinations: destinationOverrides,
  appName = "Acme Billing",
  lastSaved = "Last edited Oct 24 by Maya Chen",
  labels: labelOverrides,
  pagerdutyMark,
  onChange,
  onSave,
  onSendTest,
  className,
}: SpendAlertProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelOverrides }), [labelOverrides]);
  const destinations = useMemo(
    () => ({ ...DEFAULT_DESTINATIONS, ...destinationOverrides }),
    [destinationOverrides],
  );
  const initial = useMemo<SpendAlertSettings>(
    () => ({
      ...DEFAULT_SETTINGS,
      ...defaultValue,
      channels: { ...DEFAULT_SETTINGS.channels, ...defaultValue?.channels },
    }),
    [defaultValue],
  );
  const [settings, setSettings] = useState(initial);
  const [savedSettings, setSavedSettings] = useState(initial);
  const [budgetText, setBudgetText] = useState(() => grouped(initial.budget));
  const [phase, setPhase] = useState<Phase>("idle");
  const [notice, setNotice] = useState<string | null>(null);
  const [washKey, setWashKey] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const budgetId = useId();
  const helperId = useId();
  const stopLabelId = useId();

  useEffect(() => () => abortRef.current?.abort(), []);

  const derived = derive(settings, spend, forecast, period, labels);
  const dirty = !sameSettings(settings, savedSettings);
  const parsedBudget = Number(budgetText.replace(/[^0-9.]/g, ""));
  const budgetInvalid = budgetText.trim() === "" || !Number.isFinite(parsedBudget) || parsedBudget <= 0;
  const budgetBelowSpend = !budgetInvalid && spend > settings.budget;
  const helper = budgetInvalid
    ? fill(labels.invalidBudget, { amount: money(0, currency) })
    : budgetBelowSpend
      ? labels.budgetBelowSpend
      : fill(labels.resets, { date: period.resetsOn, days: Math.max(0, period.days - period.day + 1) });

  const update = (next: SpendAlertSettings) => {
    setSettings(next);
    setNotice(null);
    if (phase === "saved" || phase === "sent" || phase.endsWith("error")) setPhase("idle");
    onChange?.(next);
  };

  const commitBudget = (value: number) => {
    const budget = Math.max(0, Math.round(value));
    setBudgetText(grouped(budget));
    update({ ...settings, budget });
  };

  const onBudgetKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const step = (event.shiftKey ? 1000 : 100) * (event.key === "ArrowUp" ? 1 : -1);
    commitBudget((Number.isFinite(parsedBudget) ? parsedBudget : settings.budget) + step);
  };

  const run = async (kind: "save" | "send") => {
    const handler = kind === "save" ? onSave : onSendTest;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase(kind === "save" ? "saving" : "sending");
    setNotice(null);
    try {
      if (handler) await handler(settings, controller.signal);
      else await new Promise((resolve) => setTimeout(resolve, 650));
      if (controller.signal.aborted) return;
      if (kind === "save") {
        setSavedSettings(settings);
        setPhase("saved");
        setNotice(handler ? labels.saved : `${labels.saved} · ${labels.simulated}`);
      } else {
        setPhase("sent");
        setWashKey((k) => k + 1);
        setNotice(handler ? labels.sent : `${labels.sent} · ${labels.simulated}`);
      }
    } catch {
      if (controller.signal.aborted) return;
      setPhase(kind === "save" ? "save-error" : "send-error");
      setNotice(kind === "save" ? labels.saveError : labels.sendError);
    }
  };

  const busy = phase === "saving" || phase === "sending";
  const footerText = notice ?? (dirty ? labels.unsaved : lastSaved);
  return (
    <section
      aria-label={title}
      className={cn(
        "@container w-full overflow-hidden rounded-[24px] border border-border bg-surface font-[family-name:var(--font-body)] text-[13px] leading-[18.85px] tracking-[-0.005em] text-foreground",
        "[--sa-accent:var(--accent)] [--sa-forecast:color-mix(in_oklab,var(--sa-accent)_48%,var(--surface))] dark:[--sa-accent:oklch(from_var(--accent)_calc(l+0.05)_c_h)]",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-4 px-5 pt-[18px] pb-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.03em]">
            {title}
          </h2>
          <p className={cn(META13, "@max-[440px]:leading-[18.85px]")}>
            <bdi dir="auto">
              {project} · {scope} in {period.label}
            </bdi>
          </p>
        </div>
        <StatusBadge tone={derived.tone}>{derived.status}</StatusBadge>
      </header>

      <div className={cn(SECTION, "flex items-center justify-between gap-4 @max-[440px]:flex-col @max-[440px]:items-stretch @max-[440px]:gap-2")}>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <label htmlFor={budgetId} className={LABEL}>
            {labels.monthlyBudget}
          </label>
          <FadeLine
            text={helper}
            className={cn(META13, (budgetInvalid || budgetBelowSpend) && "text-tone-rose")}
          />
        </div>
        <div
          className={cn(
            "flex h-8 w-[168px] shrink-0 items-center gap-1.5 rounded-[14px] border border-border bg-background px-3.5 @max-[440px]:w-full",
            budgetInvalid && "border-tone-rose",
          )}
        >
          <span aria-hidden="true" className={META}>
            $
          </span>
          <input
            id={budgetId}
            value={budgetText}
            inputMode="numeric"
            aria-describedby={helperId}
            aria-invalid={budgetInvalid || undefined}
            onChange={(event) => {
              setBudgetText(event.target.value);
              const value = Number(event.target.value.replace(/[^0-9.]/g, ""));
              if (Number.isFinite(value) && value > 0) update({ ...settings, budget: Math.round(value) });
            }}
            onBlur={() => {
              if (!budgetInvalid) setBudgetText(grouped(settings.budget));
            }}
            onKeyDown={onBudgetKey}
            className="min-w-0 flex-1 bg-transparent text-[13px] leading-[18.85px] outline-none"
          />
          <span aria-hidden="true" className={META}>
            {currency}
          </span>
        </div>
        <span id={helperId} className="sr-only">
          {helper}
        </span>
      </div>

      <div className={SECTION}>
        <SpendBar
          threshold={settings.threshold}
          markers={markers}
          spend={spend}
          derived={derived}
          period={period}
          currency={currency}
          labels={labels}
          onThreshold={(threshold) => update({ ...settings, threshold })}
        />
      </div>

      <NotifySections
        settings={settings}
        destinations={destinations}
        labels={labels}
        pagerdutyMark={pagerdutyMark}
        stopLabelId={stopLabelId}
        onUpdate={update}
      />

      <div className={SECTION}>
        <SlackPreview
          settings={settings}
          derived={derived}
          project={project}
          appName={appName}
          period={period}
          currency={currency}
          destinations={destinations}
          labels={labels}
          washKey={washKey}
        />
      </div>

      <Footer
        footerText={footerText}
        error={phase.endsWith("error")}
        busy={busy}
        saveDisabled={!dirty || busy || budgetInvalid}
        saving={phase === "saving"}
        sending={phase === "sending"}
        labels={labels}
        onSend={() => void run("send")}
        onSave={() => void run("save")}
      />
    </section>
  );
}
