import { Check } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "./cn";
import { statusOf } from "./data";
import {
  BriefcaseGlyph, BusyGlyph, CheckGlyph, ChevronDownGlyph, CodeGlyph, DesignGlyph,
  HourglassGlyph, MegaphoneGlyph, MoonGlyph, PlaneGlyph,
} from "./glyphs";
import { orbFor } from "./orbs";
import type { DirectoryPerson, StatusKind, Team } from "./types";

export function Orb({ person, size = 24, className }: { person: DirectoryPerson; size?: number; className?: string }) {
  if (person.avatar) {
    return <img src={person.avatar} alt="" width={size} height={size}
      className={cn("shrink-0 rounded-full object-cover", className)} style={{ width: size, height: size }} />;
  }
  return (
    <span aria-hidden="true" className={cn("block shrink-0 rounded-full", className)}
      style={{ width: size, height: size, background: orbFor(person.id),
        boxShadow: "inset 0 0 0 1px color-mix(in oklab, var(--foreground) 8%, transparent)" }} />
  );
}

/** Fictional workspace mark: two notched quadrants, as in the reference. */
export function WorkspaceMark({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={cn("shrink-0", className)}>
      <path fill="currentColor" fillRule="evenodd"
        d="M4 18.6V12A8 8 0 0 1 12 4H18.6ZM5.4 20H12A8 8 0 0 0 20 12V5.4Z" />
    </svg>
  );
}

export const TEAM_ICONS: Record<Team, typeof CodeGlyph> = {
  Engineering: CodeGlyph, Design: DesignGlyph, "Go-to-market": MegaphoneGlyph, Operations: BriefcaseGlyph,
};
export const TEAM_COLORS: Record<Team, string> = {
  Engineering: "text-[var(--tone-sky)]", Design: "text-[var(--tone-violet)]",
  "Go-to-market": "text-[var(--tone-teal)]", Operations: "text-[var(--tone-amber)]",
};

export function TeamIcon({ team, size = 16, className }: { team: Team; size?: number; className?: string }) {
  const Icon = TEAM_ICONS[team];
  return <Icon size={size} className={cn(TEAM_COLORS[team], className)} />;
}

const STATUS_ICONS: Record<StatusKind, typeof CheckGlyph> = {
  available: CheckGlyph, meeting: BusyGlyph, out: PlaneGlyph, starting: MoonGlyph, offline: HourglassGlyph,
};
const STATUS_COLORS: Record<StatusKind, string> = {
  available: "text-[var(--tone-green)]", meeting: "text-[var(--tone-amber)]",
  out: "text-[var(--tone-sky)]", starting: "text-muted", offline: "text-muted",
};

export function StatusLine({ person, profile = false, className }: {
  person: DirectoryPerson; profile?: boolean; className?: string;
}) {
  const status = statusOf(person);
  const Icon = STATUS_ICONS[status.kind];
  return (
    <span className={cn("flex items-center gap-1.5 text-[12px] leading-[16.8px] text-secondary", className)}>
      <Icon size={14} className={STATUS_COLORS[status.kind]} />
      <bdi dir="ltr">{profile ? status.profile : status.card}</bdi>
    </span>
  );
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

export interface PickerOption { value: string; label: string }

/** Listbox picker in a popover: highlight follows arrows, Escape closes. */
export function Picker({ value, options, onChange, ariaLabel, className, wide }: {
  value: string; options: PickerOption[]; onChange: (value: string) => void;
  ariaLabel: string; className?: string; wide?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value) ?? options[0]!;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open ]);

  const choose = (option: PickerOption) => { onChange(option.value); setOpen(false); };

  return (
    <div ref={rootRef} className={cn("relative shrink-0", className)}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={ariaLabel}
        onClick={() => { setHighlight(Math.max(0, options.findIndex((o) => o.value === value))); setOpen(!open); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setHighlight(Math.max(0, options.findIndex((o) => o.value === value)));
            setOpen(true);
          }
        }}
        className={cn("flex h-10 items-center gap-2 rounded-[14px] border border-border bg-surface px-3 text-start text-[13px] leading-[18.2px] text-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_3%,var(--surface))]",
          wide ? "w-full" : "w-[148px] max-[899px]:w-full")}>
        <span className="min-w-0 flex-1 truncate"><bdi dir="auto">{selected.label}</bdi></span>
        <ChevronDownGlyph size={16} className={cn("text-muted transition-transform", open && "rotate-180")} />
      </button>
      {open ? (
        <div role="listbox" aria-label={ariaLabel} tabIndex={-1}
          ref={(el) => el?.focus()}
          onKeyDown={(e) => {
            if (e.key === "Escape") { e.preventDefault(); setOpen(false); }
            if (e.key === "ArrowDown") { e.preventDefault(); setHighlight((h) => Math.min(options.length - 1, h + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setHighlight((h) => Math.max(0, h - 1)); }
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(options[highlight]!); }
          }}
          className="absolute start-0 top-[calc(100%+6px)] z-50 w-[148px] rounded-[14px] border border-border bg-surface-raised p-1.5 shadow-floating outline-none max-[899px]:w-full">
          {options.map((option, i) => (
            <button key={option.value} type="button" role="option" aria-selected={option.value === value}
              onMouseEnter={() => setHighlight(i)} onClick={() => choose(option)}
              className={cn("flex h-9 w-full items-center gap-2 rounded-[8px] px-2.5 text-start text-[13px] leading-[18.2px] text-foreground",
                i === highlight && "bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]")}>
              <span className="min-w-0 flex-1 truncate"><bdi dir="auto">{option.label}</bdi></span>
              {option.value === value ? <Check size={14} strokeWidth={1.8} className="shrink-0" /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
