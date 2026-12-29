import { BackButton, PrimaryButton } from "./shared";
import { formatShortDate, formatTime } from "./dates";
import type { BookingPillLabels } from "./types";

export function TicketFace(props: {
  venue: string;
  venueDetail?: string;
  date: string;
  time: string;
  partySize: number;
  hourCycle: 12 | 24;
  confirming: boolean;
  error: string | null;
  labels: BookingPillLabels;
  onBack: () => void;
  onConfirm: () => void;
}) {
  const { labels } = props;
  const rows: Array<[string, string]> = [
    [labels.dateLabel, formatShortDate(props.date)],
    [labels.timeLabel, formatTime(props.time, props.hourCycle)],
    [labels.guestsLabel, String(props.partySize)],
  ];
  return (
    <div className="w-[340px] max-w-[calc(100cqw-24px)]">
      <div className="px-[22px] pb-4 pt-5">
        <div className="text-[18px] font-medium leading-[22px]">{props.venue}</div>
        {props.venueDetail ? (
          <div className="mt-[3px] text-[13px] text-muted">{props.venueDetail}</div>
        ) : null}
        <dl className="mt-4 grid grid-cols-[117px_78px_78px] gap-3">
          {rows.map(([term, value]) => (
            <div key={term}>
              <dt className="text-xs font-medium text-[var(--text-muted)]">{term}</dt>
              <dd className="mt-[3px] text-sm font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="relative" aria-hidden>
        <div className="mx-[22px] border-t border-dashed border-border-strong/60" />
        <span className="absolute -start-[9px] top-1/2 size-[18px] -translate-y-1/2 rounded-full bg-background" />
        <span className="absolute -end-[9px] top-1/2 size-[18px] -translate-y-1/2 rounded-full bg-background" />
      </div>
      {props.error ? (
        <p role="alert" className="px-[22px] pt-3 text-[13px] text-[var(--tone-rose)]">
          {props.error}
        </p>
      ) : null}
      <div className="flex items-center gap-2 p-3.5">
        <BackButton
          label={labels.changeTime}
          onClick={props.onBack}
          disabled={props.confirming}
        />
        <PrimaryButton onClick={props.onConfirm} disabled={props.confirming}>
          {props.confirming ? labels.booking : labels.confirmBooking}
        </PrimaryButton>
      </div>
    </div>
  );
}
