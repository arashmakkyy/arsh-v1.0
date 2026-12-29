import * as Tooltip from "@radix-ui/react-tooltip";
import { Calendar, Video } from "lucide-react";
import { ClaudeLogo, GoogleMeetLogo, ZoomLogo } from "../../lib/brand-icons";
import {
  formatDue,
  type MeetingAttendee,
  type MeetingPlatform,
  type MeetingSummaryLabels,
} from "./types";
export const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--ms-accent)_45%,transparent)]";
export const GHOST_BTN =
  "flex cursor-pointer items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground " +
  FOCUS_RING;

const TONES = ["sky", "orchid", "violet", "green", "teal", "amber", "rose"] as const;

/** Pale pastel photo-orb: near-white centre, hue at the rim, soft crescent. */
export function Orb({
  attendee,
  index,
  size,
  ring = false,
}: {
  attendee: MeetingAttendee;
  index: number;
  size: number;
  ring?: boolean;
}) {
  const tone = attendee.tone ?? TONES[index % TONES.length];
  if (attendee.avatarUrl) {
    return (
      <img
        src={attendee.avatarUrl}
        alt=""
        width={size}
        height={size}
        className={`shrink-0 rounded-full object-cover ${ring ? "ring-2 ring-surface" : ""}`}
        style={{ width: size, height: size }}
      />
    );
  }
  const c = `var(--tone-${tone})`;
  return (
    <span
      aria-hidden="true"
      className={`relative block shrink-0 overflow-hidden rounded-full ${ring ? "ring-2 ring-surface" : ""}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 32% 28%, color-mix(in oklab, ${c} 12%, var(--surface)) 0%, color-mix(in oklab, ${c} 42%, var(--surface)) 46%, color-mix(in oklab, ${c} 70%, var(--surface)) 78%, color-mix(in oklab, ${c} 82%, var(--surface)) 100%)`,
        boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${c} 38%, transparent), inset -${Math.max(2, size / 7)}px -${Math.max(2, size / 9)}px ${size / 3}px color-mix(in oklab, ${c} 45%, transparent)`,
      }}
    >
      <span
        className="absolute rounded-full"
        style={{
          insetInlineStart: "18%",
          top: "10%",
          width: "34%",
          height: "52%",
          background:
            "linear-gradient(180deg, color-mix(in oklab, var(--surface) 85%, transparent), transparent)",
          filter: "blur(1.5px)",
        }}
      />
    </span>
  );
}

/** Real platform mark from the shared brand-icons library. */
export function PlatformMark({ platform }: { platform: MeetingPlatform }) {
  if (platform === "google-meet") {
    return (
      <span aria-hidden="true" className="mt-px flex h-[22px] w-5 shrink-0 items-center">
        <GoogleMeetLogo size={20} className="h-auto w-5" />
      </span>
    );
  }
  if (platform === "zoom") {
    return (
      <span aria-hidden="true" className="mt-px flex h-[22px] w-5 shrink-0 items-center">
        <ZoomLogo size={20} />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="mt-px flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-surface-muted text-secondary"
    >
      <Video size={13} strokeWidth={1.5} />
    </span>
  );
}

export function Tip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={6}
          className="z-50 rounded-lg bg-foreground px-2 py-1 text-xs font-medium text-background shadow-floating"
        >
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

/** Timestamp button with a hover/focus/pin transcript quote popover. */
export function OwnerMeta({
  owner,
  ownerIndex,
  due,
  labels,
}: {
  owner?: MeetingAttendee;
  ownerIndex: number;
  due?: string;
  labels: MeetingSummaryLabels;
}) {
  if (!owner && !due) return null;
  return (
    <span className="flex min-w-0 items-center gap-2 text-xs text-secondary">
      {owner && (
        <>
          <Orb attendee={owner} index={ownerIndex} size={20} />
          <bdi className="shrink-0">
            <span className="max-[520px]:hidden">{owner.name}</span>
            <span className="hidden max-[520px]:inline" aria-hidden="true">
              {owner.name.split(" ")[0]}
            </span>
            <span className="sr-only min-[521px]:hidden">{owner.name}</span>
          </bdi>
        </>
      )}
      {due && (
        <span className="flex shrink-0 items-center gap-1.5">
          <Calendar size={13} strokeWidth={1.5} aria-hidden="true" />
          <span className="sr-only">{labels.due} </span>
          <bdi dir="ltr">{formatDue(due)}</bdi>
        </span>
      )}
    </span>
  );
}

export function ModelMark() {
  return <ClaudeLogo size={14} />;
}