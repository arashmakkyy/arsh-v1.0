import { Menu } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { PanelRightGlyph, UserPlusGlyph } from "./glyphs";
import type { TeamDirectoryLabels } from "./labels";
import { motionTokens, pickTransition } from "./motion";
import type { DirectoryPage, DirectoryView } from "./types";
import { IconButton } from "./ui";

export function DirectoryHeader({ labels: L, title, subtitle, page, view, onView, profileOpen, onToggleProfile, onMenu, onInvite, wide }: {
  labels: TeamDirectoryLabels; title: string; subtitle: string | null; page: DirectoryPage;
  view: DirectoryView; onView: (view: DirectoryView) => void; profileOpen: boolean;
  onToggleProfile: () => void; onMenu?: () => void; onInvite: () => void; wide: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <header className={cn("flex shrink-0 items-center gap-2 border-b border-border-subtle",
      wide ? "h-[53px] px-5 pe-3" : "h-[49px] px-2")}>
      {onMenu ? (
        <IconButton label={L.openNavigation} onClick={onMenu}>
          <Menu size={16} strokeWidth={1.6} />
        </IconButton>
      ) : null}
      <h1 className="flex min-w-0 items-baseline truncate text-[13px] font-medium leading-4 text-foreground">
        <bdi dir="auto">{title}</bdi>
        {subtitle ? (
          <span className="ms-2 text-[12px] font-normal leading-[16.8px] text-muted">
            <bdi dir="ltr">{subtitle}</bdi>
          </span>
        ) : null}
      </h1>
      <span className="flex-1" />
      {page === "people" ? (
        <span role="group" aria-label={L.grid} className="relative flex gap-[2px] rounded-[12px] bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] p-1">
          {(["grid", "list"] as DirectoryView[]).map((option) => (
            <button key={option} type="button" aria-pressed={view === option}
              onClick={() => onView(option)}
              className={cn("relative h-8 rounded-[10px] px-3 text-[13px] leading-[18.2px] transition-colors",
                view === option ? "text-foreground" : "text-secondary hover:text-foreground")}>
              {view === option ? (
                <motion.span layoutId="td-view-thumb" aria-hidden="true"
                  transition={pickTransition(reduced, motionTokens.spring.smooth)}
                  className="absolute inset-0 rounded-[10px] border border-border bg-surface shadow-resting" />
              ) : null}
              <span className="relative">{option === "grid" ? L.grid : L.list}</span>
            </button>
          ))}
        </span>
      ) : (
        <button type="button" onClick={onInvite}
          className="flex h-8 items-center gap-2.5 rounded-[12px] bg-foreground px-3 text-[13px] leading-[18.2px] text-background transition-transform active:scale-[0.97]">
          <UserPlusGlyph size={16} />{L.invite}
        </button>
      )}
      <IconButton label={profileOpen ? L.hideProfile : L.showProfile} active={profileOpen} onClick={onToggleProfile}>
        <PanelRightGlyph size={16} />
      </IconButton>
    </header>
  );
}
