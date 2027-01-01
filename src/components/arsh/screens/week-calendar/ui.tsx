import type { ReactNode } from "react";
import { AppleLogo, GoogleLogo, ZoomCameraLogo } from "./brand-icons";
import { cn } from "./cn";
import { BriefcaseGlyph, FlagGlyph, HeadphonesGlyph, PlaneGlyph, SproutGlyph, UsersGlyph } from "./glyphs";
import { orbFor } from "./orbs";
import type { CalendarPerson, CalendarSource } from "./types";

export function Orb({ name, size = 24, className, vivid }: { name: string; size?: number; className?: string; vivid?: boolean }) {
  return (
    <span aria-hidden="true" className={cn("block shrink-0 rounded-full bg-surface-muted", className)}
      style={{ width: size, height: size, background: orbFor(name, vivid),
        boxShadow: "inset 0 0 0 1px color-mix(in oklab, var(--foreground) 8%, transparent)" }} />
  );
}
export function PersonOrb({ person, size = 24, className, vivid }: { person?: CalendarPerson; size?: number; className?: string; vivid?: boolean }) {
  if (person?.avatar)
    return <img src={person.avatar} alt="" width={size} height={size}
      className={cn("shrink-0 rounded-full object-cover", className)} style={{ width: size, height: size }} />;
  return <Orb name={person?.name ?? "?"} size={size} className={className} vivid={vivid} />;
}
/** Fictional workspace mark: two half discs, as in the reference. */
export function WorkspaceMark({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={cn("shrink-0", className)}>
      <path fill="currentColor" d="M11 3.6A7.4 7.4 0 0 0 11 18.4Z" />
      <path fill="currentColor" opacity="0.35" d="M13 5.6A7.4 7.4 0 0 1 13 20.4Z" />
    </svg>
  );
}
export const TONE: Record<string, string> = {
  blue: "var(--tone-sky)", sky: "var(--tone-sky)", green: "var(--tone-green)",
  violet: "var(--tone-violet)", orchid: "var(--tone-orchid)", amber: "var(--tone-amber)",
  rose: "var(--tone-rose)", teal: "var(--tone-teal)",
};
export function toneOf(color: string): string { return TONE[color] ?? color; }
const CAL_GLYPHS: Record<string, typeof BriefcaseGlyph> = {
  northwind: BriefcaseGlyph, team: UsersGlyph, focus: HeadphonesGlyph,
  holidays: FlagGlyph, personal: SproutGlyph, travel: PlaneGlyph,
};
export function CalIcon({ calendar, size = 16, className }: { calendar?: CalendarSource; size?: number; className?: string }) {
  const Icon = calendar?.icon ?? CAL_GLYPHS[calendar?.id ?? ""] ?? BriefcaseGlyph;
  return (
    <span className={cn("inline-flex shrink-0", className)} style={{ color: calendar ? toneOf(calendar.color) : undefined }}>
      <Icon size={size} strokeWidth={1.6} />
    </span>
  );
}
export function AccountMark({ account, size = 14 }: { account: string; size?: number }) {
  if (account === "iCloud") return <AppleLogo size={size} className="shrink-0 text-muted" />;
  if (account.includes("@"))
    return <span className="inline-flex shrink-0 [&_path]:fill-[#4285F4]"><GoogleLogo size={size - 1} /></span>;
  return <UsersGlyph size={size} className="shrink-0 text-muted" />;
}
export function VideoMark({ provider, size = 16 }: { provider: "zoom" | "meet"; size?: number }) {
  return provider === "zoom"
    ? <ZoomCameraLogo size={size} className="shrink-0 rounded-[4px]" />
    : <span className="inline-flex shrink-0 [&_path]:fill-[#4285F4]"><GoogleLogo size={size} /></span>;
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
export function Switch({ label, checked, onChange, small }: { label: string; checked: boolean; onChange: (v: boolean) => void; small?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cn("relative shrink-0 rounded-full transition-colors", small ? "h-[19px] w-[34px]" : "h-6 w-[42px]",
        checked ? "bg-foreground" : "bg-[color-mix(in_oklab,var(--foreground)_14%,transparent)]")}>
      <span className={cn("absolute top-[3px] rounded-full bg-background shadow transition-all", small ? "size-[13px]" : "size-[18px]",
        checked ? (small ? "start-[18px]" : "start-[21px]") : "start-[3px]")} />
    </button>
  );
}
