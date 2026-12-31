import type { ReactNode } from "react";
import { PagerDutyLogo, SlackLogo } from "./brand-icons";
import { cn } from "./cn";
import { ELLIPSIS, FOCUS, FadeLine, META, MailIcon, Switch } from "./parts";
import type { SpendAlertLabels, SpendAlertSettings, SpendChannel } from "./types";

export const SECTION = "border-t border-border px-5 py-4";
export const LABEL = "text-[13px] leading-[18.85px] font-medium";
export const META13 = cn("text-[13px] leading-[18.85px]", META);

interface NotifyProps {
  settings: SpendAlertSettings;
  destinations: Record<SpendChannel, string>;
  labels: SpendAlertLabels;
  pagerdutyMark?: ReactNode;
  stopLabelId: string;
  onUpdate: (next: SpendAlertSettings) => void;
}

export function NotifySections({ settings, destinations, labels, pagerdutyMark, stopLabelId, onUpdate }: NotifyProps) {
  const channels: Array<{ id: SpendChannel; name: string; mark: ReactNode; destination: string }> = [
    { id: "email", name: labels.email, mark: <MailIcon />, destination: destinations.email },
    { id: "slack", name: labels.slack, mark: <SlackLogo size={16} className="shrink-0" />, destination: destinations.slack },
    {
      id: "pagerduty",
      name: labels.pagerduty,
      mark: pagerdutyMark ?? <PagerDutyLogo size={16} className="shrink-0" />,
      destination: `${destinations.pagerduty} ${labels.pagerdutySuffix}`,
    },
  ];
  return (
    <>
      <div className={cn(SECTION, "flex flex-col gap-2 pb-3")}>
        <span className={LABEL}>{labels.notify}</span>
        <ul className="flex flex-col">
          {channels.map((channel) => (
            <li key={channel.id} className="flex h-11 items-center gap-3">
              {channel.mark}
              <span className="flex min-w-0 flex-1 items-center gap-2 @max-[440px]:flex-col @max-[440px]:items-start @max-[440px]:gap-0">
                <span className="shrink-0">{channel.name}</span>
                <span className={cn(META13, ELLIPSIS)}>
                  <bdi dir="ltr">{channel.destination}</bdi>
                </span>
              </span>
              <Switch
                checked={settings.channels[channel.id]}
                label={`${channel.name} alerts`}
                onToggle={() =>
                  onUpdate({
                    ...settings,
                    channels: { ...settings.channels, [channel.id]: !settings.channels[channel.id] },
                  })
                }
              />
            </li>
          ))}
        </ul>
      </div>

      <div className={cn(SECTION, "flex items-center justify-between gap-4")}>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span id={stopLabelId} className={LABEL}>
            {labels.hardStop}
          </span>
          <FadeLine text={settings.hardStop ? labels.hardStopOn : labels.hardStopOff} className={META13} />
        </div>
        <Switch
          checked={settings.hardStop}
          labelledBy={stopLabelId}
          onToggle={() => onUpdate({ ...settings, hardStop: !settings.hardStop })}
        />
      </div>
    </>
  );
}

interface FooterProps {
  footerText: string;
  error: boolean;
  busy: boolean;
  saveDisabled: boolean;
  saving: boolean;
  sending: boolean;
  labels: SpendAlertLabels;
  onSend: () => void;
  onSave: () => void;
}

export function Footer({ footerText, error, busy, saveDisabled, saving, sending, labels, onSend, onSave }: FooterProps) {
  return (
    <footer className="flex items-center justify-between gap-4 border-t border-border px-5 py-3.5 @max-[440px]:flex-col @max-[440px]:items-stretch @max-[440px]:gap-3">
      <div role="status" aria-live="polite" className="min-w-0 flex-1">
        <FadeLine text={footerText} className={cn(META13, error && "text-tone-rose")} />
      </div>
      <div className="flex shrink-0 gap-2 @max-[440px]:w-full">
        <button
          type="button"
          disabled={busy}
          onClick={onSend}
          className={cn(
            "flex h-8 cursor-pointer items-center justify-center rounded-[13px] border border-[color-mix(in_oklab,var(--foreground)_8%,var(--surface))] bg-surface px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap disabled:cursor-default disabled:opacity-52 @max-[440px]:flex-1",
            FOCUS,
          )}
        >
          {sending ? labels.sending : labels.sendTest}
        </button>
        <button
          type="button"
          disabled={saveDisabled}
          onClick={onSave}
          className={cn(
            "flex h-8 cursor-pointer items-center justify-center rounded-[13px] border border-(--sa-accent) bg-(--sa-accent) px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-white disabled:cursor-default disabled:opacity-52 @max-[440px]:flex-1",
            FOCUS,
          )}
        >
          {saving ? labels.saving : labels.save}
        </button>
      </div>
    </footer>
  );
}
