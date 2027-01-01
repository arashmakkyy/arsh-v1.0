import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import type { ReactNode } from "react";
import { cn } from "./cn";
import { GLYPH_PATHS } from "./glyph-paths";
import { orbFor } from "./orbs";
import type { KanbanColumnKind, KanbanIcon, KanbanLabel, KanbanPriority, KanbanTone } from "./types";

export function Glyph({ name, size = 16, className }: { name: string; size?: number; className?: string }) {
  const paths = GLYPH_PATHS[name] ?? GLYPH_PATHS.tag!;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("shrink-0", className)}>
      {paths.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

/** Fictional workspace mark: three slanted bars, as in the reference. */
export function WorkspaceMark({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={cn("shrink-0", className)}>
      <path d="M11.5 4H20.5L18.5 8H9.5ZM8.5 10H17.5L15.5 14H6.5ZM5.5 16H14.5L12.5 20H3.5Z" fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

export function Orb({ name, size = 20, className }: { name: string; size?: number; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("block shrink-0 rounded-full bg-surface-muted", className)}
      style={{ width: size, height: size, background: orbFor(name), boxShadow: "inset 0 0 0 1px color-mix(in oklab, var(--foreground) 8%, transparent)" }} />
  );
}

export const TONE_TEXT: Record<KanbanTone, string> = {
  neutral: "text-secondary", violet: "text-tone-violet", sky: "text-tone-sky",
  orchid: "text-tone-orchid", rose: "text-tone-rose", amber: "text-tone-amber",
  green: "text-tone-green", teal: "text-tone-teal",
};

export function ToneGlyph({ icon, tone, size = 14 }: { icon?: string | KanbanIcon; tone?: KanbanTone; size?: number }) {
  const cls = TONE_TEXT[tone ?? "neutral"];
  if (typeof icon !== "string" && icon) { const Icon = icon; return <Icon size={size} className={cls} />; }
  return <Glyph name={icon ?? "tag"} size={size} className={cls} />;
}

export function StatusMark({ kind, size = 14, className }: { kind?: KanbanColumnKind; size?: number; className?: string }) {
  if (kind === "done") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("shrink-0", className)}>
        <path d="M5 14L8.5 17.5L19 6.5" />
      </svg>
    );
  }
  const tone = kind === "started" ? "text-tone-amber" : kind === "review" ? "text-tone-sky" : kind === "unstarted" ? "text-secondary" : "text-muted";
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={cn("shrink-0", tone, className)}>
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.5"
        strokeDasharray={kind === "backlog" ? "2.2 2.1" : undefined} />
      {kind === "started" ? <path d="M8 4.6a3.4 3.4 0 0 1 0 6.8z" fill="currentColor" /> : null}
      {kind === "review" ? <path d="M8 4.6a3.4 3.4 0 1 1-3.4 3.4H8z" fill="currentColor" /> : null}
    </svg>
  );
}

export function PriorityMark({ priority, size = 14 }: { priority: KanbanPriority; size?: number }) {
  if (priority === "urgent") {
    return (
      <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-[4px] bg-tone-rose text-white" style={{ width: size, height: size }}>
        <svg width={size * 0.62} height={size * 0.78} viewBox="0 0 8 10" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
          <path d="M4 1.4v4.2" /><circle cx="4" cy="8.3" r="0.5" fill="currentColor" stroke="none" />
        </svg>
      </span>
    );
  }
  if (priority === "none") {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className="shrink-0 text-muted">
        {[3.5, 8, 12.5].map((cx) => <circle key={cx} cx={cx} cy="8" r="1.15" fill="currentColor" />)}
      </svg>
    );
  }
  const bars = priority === "high" ? 3 : priority === "medium" ? 2 : 1;
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className="shrink-0 text-secondary">
      <rect x="2.25" y="10" width="3" height="4" rx="1" fill="currentColor" opacity={bars >= 1 ? 1 : 0.26} />
      <rect x="6.5" y="7" width="3" height="7" rx="1" fill="currentColor" opacity={bars >= 2 ? 1 : 0.26} />
      <rect x="10.75" y="4" width="3" height="10" rx="1" fill="currentColor" opacity={bars >= 3 ? 1 : 0.26} />
    </svg>
  );
}

export function LabelBadge({ label }: { label: KanbanLabel }) {
  return (
    <span className="inline-flex h-5 shrink-0 items-center gap-0.5 overflow-clip rounded-[8px] border border-transparent bg-[color-mix(in_oklab,var(--foreground)_4.25%,var(--surface))] ps-1.5 pe-2 text-[11px] leading-[11px] font-medium text-secondary">
      <ToneGlyph icon={label.icon} tone={label.tone} size={14} />
      <bdi>{label.name}</bdi>
    </span>
  );
}

/** Rolling digit counter, as in the reference column headers. */
export function CountRoll({ value, className }: { value: number; className?: string }) {
  const digits = String(Math.max(0, value)).split("");
  return (
    <span aria-hidden="true" className={cn("inline-flex h-[18px] overflow-hidden tabular-nums", className)}>
      {digits.map((d, i) => (
        <span key={i} className="flex w-[7px] flex-col transition-transform duration-300 ease-out"
          style={{ transform: `translateY(-${Number(d) * 18}px)` }}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <span key={n} className="h-[18px] text-center leading-[18px]">{n}</span>
          ))}
        </span>
      ))}
    </span>
  );
}

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd className={cn("inline-grid h-5 min-w-5 place-items-center rounded-[6px] border border-border bg-surface px-1 text-[11px] leading-none font-medium text-secondary shadow-[0_1px_0_var(--border)]", className)}>
      {children}
    </kbd>
  );
}

export function Menu({ trigger, children, align = "start", width }: {
  trigger: ReactNode; children: ReactNode; align?: "start" | "end"; width?: number;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align={align} sideOffset={6} collisionPadding={8}
          style={width ? { width } : undefined}
          className="z-50 min-w-[208px] rounded-[12px] border border-border bg-surface p-1 text-[13px] leading-[18px] text-foreground shadow-floating outline-none">
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function MenuRow({ children, onSelect, checked, checkbox }: {
  children: ReactNode; onSelect?: () => void; checked?: boolean; checkbox?: boolean;
}) {
  return (
    <DropdownMenu.Item
      onSelect={(e) => { if (checkbox) e.preventDefault(); onSelect?.(); }}
      className="flex h-8 cursor-pointer items-center gap-2 rounded-[8px] px-2 outline-none select-none data-[highlighted]:bg-surface-muted"
      aria-checked={checkbox || checked !== undefined ? !!checked : undefined}>
      {checkbox ? (
        <span aria-hidden="true" className={cn("grid size-4 shrink-0 place-items-center rounded-[5px] border transition-colors",
          checked ? "border-foreground bg-foreground text-background" : "border-border-strong bg-surface text-transparent")}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg>
        </span>
      ) : null}
      {children}
      {!checkbox && checked ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="ms-auto shrink-0"><path d="M5 13l4 4L19 7" /></svg>
      ) : null}
    </DropdownMenu.Item>
  );
}
