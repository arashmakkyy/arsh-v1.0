import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { MenuRows } from "./menu-rows";
import type { GlassMenuProps } from "./types";
import { useGlassMenu } from "./use-glass-menu";

const GLASS =
  "border border-[color-mix(in_oklab,var(--foreground)_10%,transparent)] " +
  "bg-[color-mix(in_oklab,var(--surface)_76%,transparent)] backdrop-blur-2xl backdrop-saturate-[1.7] " +
  "shadow-[inset_0_1px_0_color-mix(in_oklab,var(--surface)_50%,transparent),0_1px_2px_oklch(0%_0_0/0.06),0_10px_28px_-8px_oklch(0%_0_0/0.2),0_28px_60px_-20px_oklch(0%_0_0/0.24)] " +
  "dark:shadow-[inset_0_1px_0_oklch(100%_0_0/0.12),0_1px_2px_oklch(0%_0_0/0.3),0_10px_28px_-8px_oklch(0%_0_0/0.45),0_28px_60px_-20px_oklch(0%_0_0/0.55)]";

export function GlassMenu({
  groups,
  children,
  label = "Actions",
  triggerLabel,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onSelect,
  align = "start",
  width = 256,
  className,
  style,
}: GlassMenuProps) {
  const reduced = useReducedMotion() ?? false;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const menuId = `glass-menu-${uid}`;
  const menu = useGlassMenu({ groups, openProp, defaultOpen, onOpenChange, onSelect });
  const { open, sub, direction } = menu;
  const spring = pickTransition(reduced, motionTokens.spring.responsive);

  return (
    <LayoutGroup id={`glass-menu-${uid}`}>
      <div
        ref={menu.rootRef}
        style={style}
        className={[
          "relative inline-block font-sans text-foreground",
          "[--gm-accent:var(--accent)]",
          "dark:[--gm-accent:oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]",
          className ?? "",
        ].join(" ")}
      >
        <button
          ref={menu.triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          aria-label={triggerLabel}
          tabIndex={open ? -1 : 0}
          onClick={() => (open ? menu.closeMenu(true) : menu.openMenu(null))}
          onKeyDown={menu.onTriggerKeyDown}
          className={[
            "relative flex h-10 cursor-pointer items-center gap-2 rounded-full ps-3 pe-3.5",
            "text-[13px] leading-[1.45] font-medium whitespace-nowrap outline-none select-none",
            "focus-visible:shadow-[var(--focus-ring)]",
            open ? "pointer-events-none" : "",
          ].join(" ")}
        >
          {!open ? (
            <motion.span
              layoutId="glass-surface"
              aria-hidden="true"
              transition={spring}
              className={`absolute inset-0 rounded-[20px] ${GLASS}`}
            />
          ) : null}
          <motion.span
            aria-hidden={open || undefined}
            initial={false}
            animate={{
              opacity: open ? 0 : 1,
              filter: open && !reduced ? "blur(3px)" : "blur(0px)",
            }}
            transition={pickTransition(reduced, { duration: 0.14 })}
            className="relative flex items-center gap-2 [&_svg]:size-4"
          >
            {children}
          </motion.span>
        </button>

        <AnimatePresence>
          {open ? (
            <motion.div
              layoutId="glass-surface"
              transition={spring}
              style={{ width, maxWidth: "calc(100vw - 2rem)" }}
              className={`absolute top-0 z-10 overflow-hidden rounded-[22px] ${GLASS} ${
                align === "end" ? "end-0" : "start-0"
              }`}
            >
              <div
                ref={menu.menuRef}
                id={menuId}
                role="menu"
                aria-label={label}
                tabIndex={-1}
                onKeyDown={menu.onMenuKeyDown}
                className="p-[5px] outline-none"
              >
                <motion.div
                  initial={reduced ? false : { opacity: 0, filter: "blur(4px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  transition={pickTransition(reduced, { duration: 0.22, delay: 0.07 })}
                  
                >
                  <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                    <motion.div
                      key={sub ? `sub-${sub.id}` : "root"}
                      custom={direction}
                      initial={reduced ? false : { opacity: 0, x: 24 * direction }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, x: -24 * direction }}
                      transition={pickTransition(reduced, motionTokens.spring.smooth)}
                    >
                      <MenuRows
                        groups={groups}
                        sub={sub}
                        activeId={menu.activeId}
                        pillId="glass-pill"
                        reduced={reduced}
                        registerRef={(id, el) => {
                          if (el) menu.rowRefs.current.set(id, el);
                          else menu.rowRefs.current.delete(id);
                        }}
                        onHover={(item) => menu.setActiveId(item.id)}
                        onChoose={menu.choose}
                        onBack={menu.goBack}
                      />
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}
