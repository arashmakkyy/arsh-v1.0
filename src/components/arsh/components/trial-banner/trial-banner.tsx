import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { TrialRing } from "./ring";
import { DEFAULT_FEATURES, TrialCard, type TrialActions } from "./card";
import { Swap } from "./parts";
import { TrialBannerView } from "./banner";
import { resolveEndsAt, snoozeUntil, trialCopy } from "./copy";
import { DEFAULT_LABELS, type TrialBannerProps, type TrialSnoozeOption, type TrialStatus } from "./types";

type Phase = "idle" | "adding" | "upgraded" | "error";

export function TrialBanner(props: TrialBannerProps) {
  const {
    variant = "banner",
    plan = "Pro",
    daysLeft = 9,
    trialDays = 14,
    endsAt,
    warnAt = 3,
    workspace = "Northwind",
    features = DEFAULT_FEATURES,
    lossSummary = "Okta SSO and 12 seats",
    onAddPayment,
    onComparePlans,
    onManageBilling,
    onDismiss,
    onSnooze,
    collapseTo = "pill",
    dismissible = true,
    snoozable = true,
    className = "",
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const [phase, setPhase] = useState<Phase>("idle");
  const [collapsed, setCollapsed] = useState(false);
  const [pillOpen, setPillOpen] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [live, setLive] = useState("");
  const timers = useRef<number[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((t) => window.clearTimeout(t));
      abortRef.current?.abort();
    };
  }, []);

  const ends = useMemo(() => resolveEndsAt(endsAt, daysLeft), [endsAt, daysLeft]);
  const status: TrialStatus =
    phase === "upgraded"
      ? "upgraded"
      : daysLeft <= 0
        ? "expired"
        : daysLeft <= warnAt
          ? "warning"
          : "active";
  const copy = trialCopy({ status, plan, daysLeft, ends, workspace, lossSummary });

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  const collapse = useCallback(() => {
    setPillOpen(false);
    if (collapseTo === "pill") {
      setCollapsed(true);
      later(() => pillRef.current?.focus(), 60);
    } else {
      setCollapsed(true);
    }
  }, [collapseTo, later]);

  const handleDismiss = useCallback(() => {
    onDismiss?.();
    setLive("Trial banner dismissed.");
    collapse();
  }, [onDismiss, collapse]);

  const handleSnooze = useCallback(
    (option: TrialSnoozeOption) => {
      const until = snoozeUntil(option, ends, daysLeft, warnAt);
      onSnooze?.({ option, until });
      setLive("Trial reminder snoozed.");
      collapse();
    },
    [onSnooze, ends, daysLeft, warnAt, collapse],
  );

  const handlePrimary = useCallback(async () => {
    if (phase === "adding") return;
    setPhase("adding");
    setNote(null);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      if (onAddPayment) {
        await onAddPayment(controller.signal);
      } else {
        await new Promise<void>((resolve, reject) => {
          const t = window.setTimeout(resolve, 900);
          controller.signal.addEventListener("abort", () => {
            window.clearTimeout(t);
            reject(new DOMException("Aborted", "AbortError"));
          });
        });
      }
      if (controller.signal.aborted) return;
      setPhase("upgraded");
      setLive(
        onAddPayment
          ? `Payment method added. You stay on ${plan}.`
          : `Payment method added. You stay on ${plan}. Simulated, no card was charged.`,
      );
    } catch {
      if (controller.signal.aborted) return;
      setPhase("error");
      setNote(labels.paymentError);
      setLive(labels.paymentError);
    }
  }, [phase, onAddPayment, plan, labels.paymentError]);

  const handleCompare = useCallback(() => {
    if (onComparePlans) {
      onComparePlans();
      return;
    }
    setNote(labels.simulatedCompare);
    setLive(labels.simulatedCompare);
    later(() => setNote(null), 2400);
  }, [onComparePlans, labels.simulatedCompare, later]);

  const actions: TrialActions = {
    primaryLabel:
      phase === "adding"
        ? labels.adding
        : phase === "error"
          ? labels.tryAgain
          : status === "expired"
            ? `${labels.upgradeTo} ${plan}`
            : labels.addCard,
    primaryBusy: phase === "adding",
    onPrimary: () => void handlePrimary(),
    onCompare: handleCompare,
    onManage: () => onManageBilling?.(),
    onDone: collapse,
  };

  const card = (floating: boolean) => (
    <TrialCard status={status} copy={copy} plan={plan} daysLeft={daysLeft} trialDays={trialDays} features={features} labels={labels} warnAt={warnAt} snoozable={snoozable} dismissible={dismissible} actions={actions} onSnooze={handleSnooze} onDismiss={handleDismiss} floating={floating} />
  );

  const pill = (
    <Popover.Root
      open={pillOpen}
      onOpenChange={(open) => {
        setPillOpen(open);
        if (open) later(() => primaryRef.current?.focus(), 80);
      }}
    >
      <Popover.Trigger asChild>
        <button
          ref={pillRef}
          type="button"
          aria-label={`${plan} trial, ${copy.pillLabel}`}
          className="inline-flex h-8 items-center gap-2 rounded-full border border-border-subtle bg-surface px-3 text-[13px] font-medium leading-[18.85px] text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <TrialRing size={16} daysLeft={daysLeft} trialDays={trialDays} status={status} showDays={false} />
          <Swap id={copy.pillLabel}>
            <span className="whitespace-nowrap">{copy.pillLabel}</span>
          </Swap>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={8}
          collisionPadding={12}
          className="z-50 w-[340px] max-w-[calc(100vw-24px)] rounded-[20px] border border-border bg-surface shadow-[0_16px_36px_-10px_rgb(0_0_0/0.16),0_2px_6px_rgb(0_0_0/0.05)]"
        >
          {card(true)}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );

  const liveRegion = (
    <span aria-live="polite" className="sr-only">
      {live}
    </span>
  );

  if (collapsed) {
    return (
      <div className={className}>
        {collapseTo === "pill" ? pill : null}
        {liveRegion}
      </div>
    );
  }
  if (variant === "pill") {
    return (
      <div className={className}>
        {pill}
        {liveRegion}
      </div>
    );
  }
  if (variant === "card") {
    return (
      <div className={className}>
        {card(false)}
        {liveRegion}
      </div>
    );
  }

  return (
    <div className={`@container ${className}`}>
      <TrialBannerView status={status} copy={copy} sub={note ?? copy.bannerSub} plan={plan} daysLeft={daysLeft} trialDays={trialDays} labels={labels} warnAt={warnAt} snoozable={snoozable} dismissible={dismissible} actions={actions} adding={phase === "adding"} primaryRef={primaryRef} onSnooze={handleSnooze} onDismiss={handleDismiss} />
      {liveRegion}
    </div>
  );
}
