import { BadgeCheck, X } from "lucide-react";
import { formatRelativeTime, type SocialProofEvent } from "./types";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

interface CardProps {
  event: SocialProofEvent;
  front: boolean;
  contentVisible: boolean;
  onDismiss: () => void;
  onSelect?: () => void;
  dismissRef?: (el: HTMLButtonElement | null) => void;
}

export function SocialProofCard({ event, front, contentVisible, onDismiss, onSelect, dismissRef }: CardProps) {
  const verifiedLabel = event.verified === true ? "Verified" : event.verified;
  const metaParts = [
    event.meta,
    event.time !== undefined ? formatRelativeTime(event.time) : undefined,
  ].filter(Boolean) as string[];

  return (
    <div
      className={`group/card relative flex h-16 items-center rounded-[14px] border border-border bg-surface ps-[13px] pe-11 ${
        front
          ? "shadow-[0_16px_36px_-10px_oklch(0_0_0/0.16),0_2px_6px_-2px_oklch(0_0_0/0.05)] dark:shadow-[0_18px_44px_-10px_oklch(0_0_0/0.6),0_0_0_1px_oklch(1_0_0/0.04)]"
          : "shadow-[0_8px_24px_-8px_oklch(0_0_0/0.1),0_1px_3px_oklch(0_0_0/0.035)] dark:shadow-[0_18px_44px_-10px_oklch(0_0_0/0.6),0_0_0_1px_oklch(1_0_0/0.04)]"
      }`}
    >
      {onSelect ? (
        <button
          type="button"
          aria-label={`${event.name} ${event.action}`}
          onClick={onSelect}
          className="absolute inset-0 rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
      ) : null}
      <div
        className="pointer-events-none relative flex min-w-0 flex-1 items-center gap-3 transition-opacity duration-160"
        style={{ opacity: contentVisible ? 1 : 0 }}
      >
        <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-muted text-foreground">
          {event.avatar ? (
            <img src={event.avatar} alt="" width={36} height={36} draggable={false} className="size-9 object-cover" />
          ) : event.logo ? (
            <span className="flex size-[18px] items-center justify-center [&>svg]:size-[18px]">{event.logo}</span>
          ) : (
            <span aria-hidden="true" className="text-[11px] font-medium text-secondary">
              {initials(event.name)}
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] leading-5 text-secondary">
            <bdi dir="ltr">
              <span className="font-medium text-foreground">{event.name}</span> {event.action}
            </bdi>
          </span>
          <span className="flex items-center gap-1 truncate text-xs leading-4 text-muted">
            {metaParts.map((part, i) => (
              <span key={i} className="flex shrink-0 items-center gap-1">
                {i > 0 ? <span aria-hidden="true">·</span> : null}
                <bdi dir="ltr">{part}</bdi>
              </span>
            ))}
            {verifiedLabel ? (
              <span className="flex shrink-0 items-center gap-1 text-secondary">
                {metaParts.length > 0 ? <span aria-hidden="true">·</span> : null}
                <BadgeCheck
                  aria-hidden="true"
                  className="size-[14px] shrink-0 text-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]"
                  strokeWidth={1.5}
                />
                <bdi dir="ltr">{verifiedLabel}</bdi>
              </span>
            ) : null}
          </span>
        </span>
      </div>
      <button
        ref={dismissRef}
        type="button"
        aria-label={`Dismiss: ${event.name} ${event.action}`}
        onClick={onDismiss}
        className="absolute end-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-[13px] text-secondary opacity-0 outline-none transition-opacity duration-150 hover:bg-surface-muted focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-accent group-hover/card:opacity-100 pointer-coarse:opacity-100"
      >
        <X aria-hidden="true" className="size-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}
