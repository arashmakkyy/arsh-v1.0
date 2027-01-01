import { DottedCalendarGlyph } from "./glyphs";
import type { ReactNode } from "react";
import { GoogleMeetLogo, ZoomCameraLogo } from "./brand-icons";
import { cn } from "./cn";
import { orbFor, type OrbVariant } from "./orbs";
import type { CalendarPerson, CalendarSource } from "./types";

export function Orb({ name, size = 24, className, vivid }: { name: string; size?: number; className?: string; vivid?: OrbVariant }) {
  return (
    <span aria-hidden="true" className={cn("block shrink-0 rounded-full bg-surface-muted", className)}
      style={{ width: size, height: size, background: orbFor(name, vivid),
        boxShadow: "inset 0 0 0 1px color-mix(in oklab, var(--foreground) 8%, transparent)" }} />
  );
}

export function PersonOrb({ person, size = 24, className, vivid }: { person?: CalendarPerson; size?: number; className?: string; vivid?: OrbVariant }) {
  if (person?.avatar) {
    return <img src={person.avatar} alt="" width={size} height={size}
      className={cn("shrink-0 rounded-full object-cover", className)} style={{ width: size, height: size }} />;
  }
  return <Orb name={person?.name ?? "?"} size={size} className={className} vivid={vivid} />;
}

/** Fictional workspace mark: notched square, as in the reference. */
export function WorkspaceMark({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={cn("shrink-0", className)}>
      <path fill="currentColor" fillRule="evenodd"
        d="M4 4H11A9 9 0 0 0 20 13V20H4ZM14 7A3 3 0 1 0 20 7A3 3 0 1 0 14 7Z" />
    </svg>
  );
}

export function CalIcon({ calendar, size = 16, className }: { calendar?: CalendarSource; size?: number; className?: string }) {
  const Icon = calendar?.icon ?? DottedCalendarGlyph;
  return (
    <span className={cn("inline-flex shrink-0", className)} style={{ color: calendar?.color }}>
      <Icon size={size} strokeWidth={1.6} />
    </span>
  );
}

export function VideoMark({ provider, size = 16 }: { provider: "zoom" | "meet"; size?: number }) {
  return provider === "zoom"
    ? <ZoomCameraLogo size={size} className="shrink-0 rounded-[4px]" />
    : <GoogleMeetLogo size={size} className="shrink-0" />;
}

export function IconButton({ label, onClick, active, children, className }: {
  label: string; onClick?: () => void; active?: boolean; children: ReactNode; className?: string;
}) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick}
      className={cn("grid size-8 shrink-0 place-items-center rounded-[12px] text-secondary transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground",
        active && "bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] text-foreground", className)}>
      {children}
    </button>
  );
}

/** Tinted all-day bar colors derived from the calendar color token. */
export function barStyle(color: string): React.CSSProperties {
  return {
    background: `color-mix(in oklab, ${color} 14%, var(--surface))`,
    color: `color-mix(in oklab, ${color} 72%, var(--foreground))`,
  };
}
