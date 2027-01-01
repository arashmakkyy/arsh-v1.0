import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CardView } from "./card";
import type { KanbanBoardLabels } from "./labels";
import { motionTokens, pickTransition } from "./motion";
import { Sidebar, type KanbanView } from "./sidebar";
import type { KanbanCard, KanbanLabel, KanbanPerson, KanbanProject } from "./types";
import { Glyph, Kbd } from "./ui";

export interface GhostState { x: number; y: number; w: number; tilt: number }

interface OverlaysProps {
  labels: KanbanBoardLabels;
  navOpen: boolean;
  onCloseNav: () => void;
  sidebarProps: React.ComponentProps<typeof Sidebar>;
  shortcutsOpen: boolean;
  onCloseShortcuts: () => void;
  dragCard?: KanbanCard;
  ghost: GhostState | null;
  people: KanbanPerson[];
  projects: KanbanProject[];
  labelDefs: KanbanLabel[];
  today: string;
  showProject: boolean;
  toast: string | null;
}

export function Overlays(p: OverlaysProps) {
  const L = p.labels;
  const reduced = useReducedMotion();
  const navOpen = p.navOpen;
  const shortcutsOpen = p.shortcutsOpen;
  const dragCard = p.dragCard;
  const ghost = p.ghost;
  const toast = p.toast;
  const people = p.people;
  const projects = p.projects;
  const labelDefs = p.labelDefs;
  const today = p.today;
  const view = { kind: p.showProject ? "all" : "project" } as KanbanView;
  const setNavOpen = (_v: boolean) => p.onCloseNav();
  const setShortcutsOpen = (_v: boolean) => p.onCloseShortcuts();
  const sidebarProps = p.sidebarProps;
  return (
    <>
      {/* Mobile navigation sheet */}
      <AnimatePresence>
        {navOpen ? (
          <>
            <motion.div key="nav-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setNavOpen(false)} className="fixed inset-0 z-40 bg-foreground/30 min-[900px]:hidden" />
            <motion.div key="nav-sheet" initial={reduced ? { opacity: 0 } : { x: -24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }} exit={reduced ? { opacity: 0 } : { x: -24, opacity: 0 }}
              transition={pickTransition(reduced, motionTokens.spring.snappy)}
              className="fixed inset-y-0 start-0 z-50 w-[280px] bg-background shadow-floating min-[900px]:hidden">
              <Sidebar {...sidebarProps} sheet onCloseSheet={p.onCloseNav} />
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>

      {/* Shortcuts dialog */}
      <AnimatePresence>
        {shortcutsOpen ? (
          <motion.div key="shortcuts" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-y-0 end-0 start-0 z-50 grid place-items-center p-4 min-[900px]:start-[248px] min-[900px]:pt-[80px]" onClick={() => setShortcutsOpen(false)}>
            <motion.div role="dialog" aria-label={L.shortcuts} onClick={(e) => e.stopPropagation()}
              initial={reduced ? false : { y: 8, scale: 0.98 }} animate={{ y: 0, scale: 1 }}
              transition={pickTransition(reduced, motionTokens.spring.snappy)}
              className="w-full max-w-[440px] rounded-[16px] border border-border bg-surface px-5 py-3 shadow-floating">
              <div className="flex items-center">
                <h2 className="flex-1 text-[14px] leading-5 font-medium text-foreground"><bdi>{L.shortcuts}</bdi></h2>
                <button type="button" aria-label={L.closeDetails} autoFocus onClick={() => setShortcutsOpen(false)}
                  className="grid size-9 shrink-0 place-items-center rounded-[12px] border border-[color-mix(in_oklab,var(--foreground)_18%,transparent)] text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus:border-[color-mix(in_oklab,var(--foreground)_80%,transparent)] focus:ring-1 focus:ring-[color-mix(in_oklab,var(--foreground)_80%,transparent)]">
                  <Glyph name="x" size={16} />
                </button>
              </div>
              <div>
                {([
                  ["Move between cards", ["←", "↑", "↓", "→"]],
                  ["Open the focused card", ["Enter"]],
                  ["Lift a card, arrows move it, Space drops it", ["Space"]],
                  ["Move a lifted card to the next lane", ["Shift", "↑", "Shift", "↓"]],
                  ["Next and previous issue in details", ["J", "K"]],
                  [L.filter, ["/"]],
                  [L.newIssue, ["C"]],
                  ["Close details or cancel a drag", ["Esc"]],
                ] as Array<[string, string[]]>).map(([label, keys]) => (
                  <div key={label} className="flex min-h-9 items-center gap-3 border-b border-border py-1.5 last:border-b-0">
                    <span className="flex-1 text-[13px] leading-[18px] text-foreground"><bdi>{label}</bdi></span>
                    <span className="flex items-center gap-1">{keys.map((k, i) => <Kbd key={i}>{k}</Kbd>)}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Drag ghost */}
      {dragCard && ghost ? (
        <div aria-hidden="true" className="pointer-events-none fixed z-[60]"
          style={{ left: ghost.x, top: ghost.y, width: ghost.w, transform: `rotate(${ghost.tilt}deg) scale(1.02)` }}>
          <CardView card={dragCard} person={people.find((p) => p.id === dragCard.assignee)}
            project={projects.find((pr) => pr.id === dragCard.project)} showProject={view.kind !== "project"}
            labelDefs={labelDefs} today={today} selected lifted={false} dragging={false}
            onOpen={() => {}} onPointerDown={() => {}} onFocusCard={() => {}} tabIndex={-1} registerRef={() => {}} />
        </div>
      ) : null}

      <AnimatePresence>
        {toast ? (
          <motion.div key="toast" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            transition={pickTransition(reduced, motionTokens.spring.snappy)}
            className="fixed inset-x-0 bottom-6 z-[70] mx-auto w-fit rounded-full bg-foreground px-4 py-2 text-[13px] leading-[18px] text-background shadow-floating">
            <bdi>{toast}</bdi>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
