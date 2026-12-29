import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { Glyph } from "./parts";
import { TRAY_SLOT, TRAY_STEP, type DockState } from "./use-dock";
import type { DockItem } from "./types";

export const selectedText =
  "text-accent dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.18,0.72)))_c_h)]";

export function DockTray({
  state,
  group,
  value,
  trayId,
}: {
  state: DockState;
  group: DockItem;
  value?: string | null;
  trayId: string;
}) {
  const reduced = useReducedMotion();
  const open = state.openGroup === group.id;
  return (
    <div
      id={trayId}
      role="group"
      aria-label={group.label}
      inert={open ? undefined : true}
      className="absolute bottom-full z-[1] flex gap-1 p-1.5"
      style={{ left: state.trayX, pointerEvents: open ? "auto" : "none" }}
    >
      {group.items!.map((member, i) => {
        const selected = value === member.id;
        const center = () => {
          const c = state.trayX + 6 + i * TRAY_STEP + TRAY_SLOT / 2;
          return state.isRtl() ? state.width - c : c;
        };
        return (
          <motion.button
            key={member.id}
            type="button"
            ref={(el) => { if (el) state.trayBtnRefs.current.set(member.id, el); }}
            aria-label={[member.label, member.shortcut].filter(Boolean).join(", ")}
            aria-pressed={selected}
            tabIndex={open ? 0 : -1}
            className={`relative grid size-9 shrink-0 touch-pan-y place-items-center rounded-xl text-secondary outline-none transition-colors duration-150 hover:bg-foreground/[0.06] hover:text-foreground focus-visible:bg-foreground/[0.06] focus-visible:text-foreground ${selected ? `bg-accent/[0.12] dark:bg-accent/[0.22] ${selectedText}` : ""}`}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.8 }}
            animate={open ? { opacity: 1, y: 0, scale: 1 } : reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.8 }}
            transition={{
              ...pickTransition(reduced, motionTokens.spring.responsive),
              delay: open && !reduced ? i * motionTokens.morph.stagger : 0,
            }}
            whileTap={reduced ? undefined : { scale: 0.94 }}
            onClick={() => state.onMemberClick(group, member)}
            onKeyDown={(e) => state.onTrayKeyDown(e, group, i)}
            {...state.hoverProps(member.id, member.label, member.shortcut, center, 53)}
          >
            <Glyph id={member.id}>{member.icon}</Glyph>
          </motion.button>
        );
      })}
    </div>
  );
}
