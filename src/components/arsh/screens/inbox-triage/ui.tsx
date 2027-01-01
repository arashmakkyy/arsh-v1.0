import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Bug, Clock, CreditCard, KeyRound, Lightbulb, Mail, MessageCircle } from "lucide-react";
import type { ReactNode } from "react";
import { GitHubLogo, XLogo } from "./brand-icons";
import { cn } from "./cn";
import { orbFor } from "./orbs";
import type { TriageChannel, TriagePriority, TriageTag, TriageTone } from "./types";

export function Orb({ name, size = 26, className }: { name: string; size?: number; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("block shrink-0 rounded-full", className)}
      style={{ width: size, height: size, background: orbFor(name), boxShadow: "inset 0 0 0 1px color-mix(in oklab, var(--foreground) 8%, transparent)" }} />
  );
}

export const TONE_TEXT: Record<TriageTone, string> = {
  rose: "text-tone-rose", amber: "text-tone-amber", violet: "text-tone-violet",
  sky: "text-tone-sky", teal: "text-tone-teal", green: "text-tone-green", orchid: "text-tone-orchid",
};
export const TONE_BG: Record<TriageTone, string> = {
  rose: "bg-[color-mix(in_oklab,var(--tone-rose)_12%,transparent)]",
  amber: "bg-[color-mix(in_oklab,var(--tone-amber)_14%,transparent)]",
  violet: "bg-[color-mix(in_oklab,var(--tone-violet)_12%,transparent)]",
  sky: "bg-[color-mix(in_oklab,var(--tone-sky)_12%,transparent)]",
  teal: "bg-[color-mix(in_oklab,var(--tone-teal)_12%,transparent)]",
  green: "bg-[color-mix(in_oklab,var(--tone-green)_12%,transparent)]",
  orchid: "bg-[color-mix(in_oklab,var(--tone-orchid)_12%,transparent)]",
};

const TAG_ICONS = { bug: Bug, billing: CreditCard, feature: Lightbulb, onboarding: Lightbulb, account: KeyRound };

export function TagBadge({ tag, onRemove }: { tag: TriageTag; onRemove?: () => void }) {
  const Icon = TAG_ICONS[tag.icon];
  return (
    <span className={cn("inline-flex h-6 items-center gap-1 rounded-full ps-2 pe-2 text-[12px] leading-none font-medium", TONE_BG[tag.tone], TONE_TEXT[tag.tone], onRemove && "pe-1")}>
      <Icon size={12} strokeWidth={1.6} aria-hidden="true" />
      <bdi>{tag.label}</bdi>
      {onRemove ? (
        <button type="button" aria-label={`Remove ${tag.label}`} onClick={onRemove}
          className="ms-0.5 grid size-4 place-items-center rounded-full opacity-70 transition-opacity hover:opacity-100">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="m2 2 6 6M8 2 2 8" /></svg>
        </button>
      ) : null}
    </span>
  );
}

export function PriorityGlyph({ priority }: { priority: TriagePriority }) {
  if (priority === "urgent") {
    return (
      <span aria-hidden="true" className="grid size-3.5 place-items-center rounded-[4px] bg-tone-rose text-white">
        <svg width="8" height="10" viewBox="0 0 8 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 1.5v4" /><circle cx="4" cy="8.2" r="0.4" fill="currentColor" /></svg>
      </span>
    );
  }
  const bars = priority === "high" ? 3 : priority === "normal" ? 2 : 1;
  return (
    <span aria-hidden="true" className="flex h-3.5 w-3.5 items-end gap-[2.5px] ps-[1px]">
      {[0, 1, 2].map((i) => (
        <span key={i} className={cn("w-[2.5px] rounded-full", i < bars ? "bg-secondary" : "bg-border-strong/50")}
          style={{ height: 4 + i * 3.5 }} />
      ))}
    </span>
  );
}

export function ChannelIcon({ channel, size = 14 }: { channel: TriageChannel; size?: number }) {
  if (channel === "x") return <XLogo size={size - 2} className="text-muted" />;
  if (channel === "github") return <GitHubLogo size={size} className="text-muted" />;
  const Icon = channel === "email" ? Mail : MessageCircle;
  return <Icon size={size} strokeWidth={1.6} className="text-muted" aria-hidden="true" />;
}

export function DuePill({ dueInMinutes, replyIn, overdue }: { dueInMinutes: number; replyIn: string; overdue: string }) {
  const late = dueInMinutes < 0;
  const soon = !late && dueInMinutes <= 30;
  const label = late ? `${overdue} ${Math.abs(dueInMinutes)}m`
    : dueInMinutes >= 60 ? `${replyIn} ${Math.round(dueInMinutes / 60)}h` : `${replyIn} ${dueInMinutes}m`;
  return (
    <span className={cn("inline-flex h-5 items-center gap-1 rounded-full px-1.5 text-[11px] leading-none font-medium",
      late ? "bg-[color-mix(in_oklab,var(--tone-rose)_12%,transparent)] text-tone-rose"
        : soon ? "bg-[color-mix(in_oklab,var(--tone-amber)_16%,transparent)] text-[color-mix(in_oklab,var(--tone-amber)_82%,var(--foreground))]"
        : "bg-surface-muted text-secondary")}>
      <Clock size={10} strokeWidth={1.6} aria-hidden="true" />
      <bdi dir="ltr">{label}</bdi>
    </span>
  );
}

export function Menu({ trigger, children, align = "end" }: { trigger: ReactNode; children: ReactNode; align?: "start" | "end" }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align={align} sideOffset={6} collisionPadding={8}
          className="z-50 min-w-52 rounded-panel border border-border bg-surface p-1 text-[13px] text-foreground shadow-raised outline-none">
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function MenuItem({ children, onSelect, danger }: { children: ReactNode; onSelect?: () => void; danger?: boolean }) {
  return (
    <DropdownMenu.Item onSelect={onSelect}
      className={cn("flex h-8 cursor-pointer items-center gap-2 rounded-[8px] px-2 outline-none select-none data-[highlighted]:bg-surface-muted", danger && "text-tone-rose")}>
      {children}
    </DropdownMenu.Item>
  );
}

export const pillBtn = "inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-[13px] leading-none text-foreground transition-colors hover:bg-surface-muted active:scale-[0.97]";
export const iconBtn = "grid size-8 shrink-0 place-items-center rounded-full text-secondary transition-colors hover:bg-surface-muted hover:text-foreground active:scale-[0.97]";
