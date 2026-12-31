import { motion, useReducedMotion } from "motion/react";
import { SlackLogo } from "./brand-icons";
import { cn } from "./cn";
import { fill, money } from "./logic";
import type { Derived } from "./logic";
import { motionTokens, pickTransition } from "./motion";
import { AppAvatar, ELLIPSIS, META, ToneIcon } from "./parts";
import type { SpendAlertLabels, SpendAlertSettings, SpendChannel, SpendPeriod } from "./types";

interface PreviewProps {
  settings: SpendAlertSettings;
  derived: Derived;
  project: string;
  appName: string;
  period: SpendPeriod;
  currency: string;
  destinations: Record<SpendChannel, string>;
  labels: SpendAlertLabels;
  washKey: number;
}

export function SlackPreview({
  settings,
  derived,
  project,
  appName,
  period,
  currency,
  destinations,
  labels,
  washKey,
}: PreviewProps) {
  const reduced = useReducedMotion();
  const slackOn = settings.channels.slack;
  const context = settings.channels.email
    ? fill(labels.alsoEmailed, { destination: destinations.email })
    : settings.channels.pagerduty
      ? fill(labels.alsoPaged, { destination: destinations.pagerduty })
      : null;
  const fade = pickTransition(reduced, { duration: 0.22, ease: motionTokens.ease.standard });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-[20.5px] items-center justify-between gap-3">
        <span className="text-[13px] leading-[18.85px] font-medium">{labels.slackPreview}</span>
        <span className={cn("flex items-center gap-1.5 text-[12px] leading-[17.4px]", META)}>
          <SlackLogo size={14} className="shrink-0" />
          <bdi dir="ltr">{destinations.slack}</bdi>
        </span>
      </div>

      <div className="relative overflow-hidden rounded-[16px] border border-border-subtle bg-background">
        {washKey > 0 && !reduced && (
          <motion.span
            key={washKey}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[color-mix(in_oklab,var(--sa-accent)_10%,transparent)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.9, ease: motionTokens.ease.standard }}
          />
        )}
        <div className="grid">
          <motion.div
            aria-hidden={!slackOn}
            initial={false}
            animate={{ opacity: slackOn ? 1 : 0 }}
            transition={fade}
            className={cn(
              "col-start-1 row-start-1 flex gap-3 px-4 py-3.5 @max-[440px]:gap-2.5 @max-[440px]:px-3.5 @max-[440px]:py-3",
              !slackOn && "pointer-events-none",
            )}
          >
            <AppAvatar className="@max-[440px]:h-7 @max-[440px]:w-7" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex h-[22px] items-center gap-1.5">
                <span className={cn("text-[13px] leading-[18.85px] font-medium", ELLIPSIS)}>
                  <bdi dir="auto">{appName}</bdi>
                </span>
                <span className="inline-flex h-[22px] shrink-0 items-center rounded-full border border-[color-mix(in_oklab,var(--foreground)_14%,var(--surface))] bg-[color-mix(in_oklab,var(--foreground)_5%,var(--surface))] px-2 py-0.5 text-[12px] leading-4 font-medium text-secondary">
                  {labels.appBadge}
                </span>
                <span className={cn("shrink-0 text-[12px] leading-[17.4px]", META)}>
                  <bdi dir="ltr">9:41 AM</bdi>
                </span>
              </div>
              <p className="flex items-start gap-1.5 text-[13px] leading-[18.85px]">
                <span className="mt-[2.5px] shrink-0 text-tone-amber">
                  <ToneIcon tone="warning" />
                </span>
                <bdi dir="auto">
                  {fill(labels.passed, { project, threshold: settings.threshold })}
                </bdi>
              </p>
              <div className="mt-1 flex gap-3 border-s-[3px] border-tone-amber py-0.5 ps-3 @max-[440px]:flex-col @max-[440px]:gap-0.5 @max-[440px]:ps-2">
                <span className="flex min-w-0 flex-1 flex-col @max-[440px]:flex-row @max-[440px]:items-baseline @max-[440px]:gap-2">
                  <span className={cn("text-[12px] leading-[17.4px] @max-[440px]:w-14 @max-[440px]:shrink-0", META)}>{labels.used}</span>
                  <span className={cn("text-[13px] leading-[18.85px]", ELLIPSIS)}>
                    <bdi dir="ltr">
                      {money(derived.thresholdAmount, currency)} of {money(settings.budget, currency)}
                    </bdi>
                  </span>
                </span>
                <span className="flex min-w-0 flex-1 flex-col @max-[440px]:flex-row @max-[440px]:items-baseline @max-[440px]:gap-2">
                  <span className={cn("text-[12px] leading-[17.4px] @max-[440px]:w-14 @max-[440px]:shrink-0", META)}>{labels.forecast}</span>
                  <span className={cn("text-[13px] leading-[18.85px]", ELLIPSIS)}>
                    <bdi dir="ltr">
                      {money(derived.forecast, currency)} by {period.short} {period.days}
                    </bdi>
                  </span>
                </span>
              </div>
              {context && (
                <p className={cn("text-[12px] leading-[17.4px]", META, ELLIPSIS)}>
                  <bdi dir="auto">{context}</bdi>
                </p>
              )}
            </div>
          </motion.div>

          <motion.div
            aria-hidden={slackOn}
            initial={false}
            animate={{ opacity: slackOn ? 0 : 1 }}
            transition={fade}
            className={cn(
              "col-start-1 row-start-1 flex items-center justify-center gap-2 p-4 text-[13px] leading-[18.85px]",
              META,
              slackOn && "pointer-events-none",
            )}
          >
            <SlackLogo size={16} className="shrink-0" />
            <span className={ELLIPSIS}>{labels.previewOff}</span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
