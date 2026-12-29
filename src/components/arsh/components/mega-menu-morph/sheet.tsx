import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { ACCENT_TEXT, FOCUS, MenuFeature, MenuGroups, PRIMARY } from "./parts";
import { hasMenu, type MegaMenuAction, type MegaMenuDestination, type MegaMenuItem } from "./types";

export function MegaSheet({
  items, current, quietActions, onNavigate, onAction,
}: {
  items: MegaMenuItem[];
  current?: string;
  quietActions: MegaMenuAction[];
  onNavigate: (destination: MegaMenuDestination) => void;
  onAction: (action: MegaMenuAction) => void;
}) {
  const reduced = useReducedMotion();
  const [openSection, setOpenSection] = useState<string | null>(null);
  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
      animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
      exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className="absolute inset-x-0 top-full z-40 overflow-hidden bg-surface shadow-[0_24px_44px_-18px_oklch(0%_0_0/0.22)]"
    >
      <div
        className="overflow-y-auto px-2 pt-1.5 pb-3"
        style={{ maxHeight: "var(--mm-sheet-max, 70dvh)" }}
      >
        <ul>
          {items.map((item, index) => {
            const menu = hasMenu(item);
            const open = openSection === item.value;
            const rowClass = `flex h-12 w-full items-center justify-between px-2 text-start text-[13px] leading-[18.85px] outline-none ${FOCUS} ${
              current === item.value ? ACCENT_TEXT : "text-foreground"
            }`;
            return (
              <motion.li
                key={item.value}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduced ? 0 : index * 0.035, duration: 0.22, ease: motionTokens.ease.enter }}
                className="border-b border-border-subtle"
              >
                {menu ? (
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`mm-sheet-${item.value}`}
                    onClick={() => setOpenSection(open ? null : item.value)}
                    className={`${rowClass} cursor-pointer`}
                  >
                    <bdi>{item.label}</bdi>
                    <ChevronDown
                      size={16}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className={`text-[var(--text-muted)] transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                    />
                  </button>
                ) : (
                  <a
                    href={item.href ?? "#"}
                    aria-current={current === item.value ? "page" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate({ label: item.label, href: item.href, section: item.value });
                    }}
                    className={rowClass}
                  >
                    <bdi>{item.label}</bdi>
                  </a>
                )}
                <AnimatePresence initial={false}>
                  {menu && open ? (
                    <motion.div
                      id={`mm-sheet-${item.value}`}
                      role="region"
                      aria-label={item.label}
                      initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                      exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={pickTransition(reduced, motionTokens.spring.smooth)}
                      className="overflow-hidden"
                    >
                      <div className="flex flex-col gap-3 pb-3">
                        <MenuGroups item={item} onNavigate={onNavigate} sheet />
                        <MenuFeature item={item} onNavigate={onNavigate} sheet />
                        {item.footer ? (
                          <div className="px-2 text-xs leading-[17.4px] text-secondary">{item.footer}</div>
                        ) : null}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </ul>
        {quietActions.length ? (
          <div className="flex flex-col gap-2 pt-3">
            {quietActions.map((action) => (
              <a
                key={action.label}
                href={action.href ?? "#"}
                onClick={(e) => {
                  e.preventDefault();
                  onAction(action);
                }}
                className={`flex h-11 items-center justify-center rounded-full border border-border px-3.5 text-[13px] font-medium text-secondary outline-none ${FOCUS} ${
                  action.variant === "primary" ? `${PRIMARY} border-transparent` : ""
                }`}
              >
                <bdi>{action.label}</bdi>
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}
