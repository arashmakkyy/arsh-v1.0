import { endpointStats } from "./sample-data";
import { AvatarOrb, SwapText } from "./parts";
import type { WebhookEndpoint, WebhooksLabels } from "./types";

function Dot() {
  return <span aria-hidden="true" className="size-[3px] shrink-0 rounded-full bg-border-strong" />;
}

export function DetailHead({ endpoint, labels }: { endpoint: WebhookEndpoint; labels: WebhooksLabels }) {
  return (
    <div className="px-5 pt-4 @max-[540px]:px-4">
      <h3 className="font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] font-medium text-foreground">
        <SwapText text={endpoint.name} />
      </h3>
      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-[17.4px] text-muted">
        <span className="flex items-center gap-2">
          <AvatarOrb name={endpoint.addedBy} />
          <span dir="ltr">
            {labels.addedBy} {endpoint.addedBy} on {endpoint.addedOn}
          </span>
        </span>
        <Dot />
        <span dir="ltr" className="font-mono">{endpoint.secretMasked}</span>
        <Dot />
        <span dir="ltr">API {endpoint.apiVersion}</span>
      </div>
    </div>
  );
}

const AXIS = ["15:00", "21:00", "03:00", "09:00", "Now"];

export function VolumeChart({ endpoint, labels }: { endpoint: WebhookEndpoint; labels: WebhooksLabels }) {
  const { total, failed } = endpointStats(endpoint);
  const max = Math.max(...endpoint.volume, 0);
  const scale = max === 0 ? 0 : Math.min(14, 56 / max);
  const caption =
    total === 0
      ? labels.noEventsYet
      : `${total} ${labels.events}`;
  const legend = total === 0 ? "" : failed > 0 ? `${failed} failed` : labels.allDelivered;
  return (
    <div className="px-5 pt-4 @max-[540px]:px-4">
      <p className="flex min-h-5 flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-[17.4px] text-secondary">
        <SwapText text={caption} />
        {total > 0 && (
          <span className="flex items-center gap-1.5">
            {failed > 0 && (
              <span aria-hidden="true" className="size-2 rounded-[2px] bg-danger" />
            )}
            <SwapText text={legend} />
          </span>
        )}
      </p>
      <div
        role="img"
        aria-label={`Events per half hour over the last 24 hours: ${caption}${failed > 0 ? `, ${failed} failed` : ""}.`}
        className="mt-2 grid h-14 grid-cols-[repeat(48,1fr)] items-end gap-[3.64px] @max-[540px]:gap-0.5"
      >
        {endpoint.volume.map((count, i) => {
          const failCount = endpoint.volumeFailed[i] ?? 0;
          const height = count === 0 ? 0 : Math.max(4, Math.round(count * scale));
          const failHeight = failCount > 0 ? Math.round(failCount * scale) + 1 : 1;
          return (
            <span
              key={i}
              aria-hidden="true"
              className="flex w-full flex-col justify-end overflow-hidden rounded-t-[2px]"
              style={{ height }}
            >
              <span
                className="block w-full shrink-0 bg-danger [background-clip:content-box]"
                style={{ height: failHeight, paddingBottom: 1 }}
              />
              <span className="block w-full flex-1 bg-[color-mix(in_oklab,var(--accent)_56%,var(--surface))] dark:bg-[color-mix(in_oklab,var(--accent)_62%,var(--surface))]" />
            </span>
          );
        })}
      </div>
      <div aria-hidden="true" className="relative mt-1.5 h-4 text-xs leading-4 text-muted">
        {AXIS.map((label, i) => (
          <span
            key={label}
            dir="ltr"
            className="absolute top-0"
            style={
              i === AXIS.length - 1
                ? { insetInlineEnd: 0 }
                : { insetInlineStart: `${(i * 100) / 4}%` }
            }
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
