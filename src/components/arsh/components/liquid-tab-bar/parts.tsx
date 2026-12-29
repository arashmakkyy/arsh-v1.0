import { motion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import type { LiquidLabels, LiquidTab } from "./types";

export const SLOT = 44;
export const PAD = 4;
export const GAP = 2;

/** Slot width for a tab given its measured label width. */
export function slotWidth(
  tab: LiquidTab,
  labelW: number,
  labels: LiquidLabels,
  selected: boolean,
): number {
  if (labels === "none") return SLOT;
  if (labels === "active" && !selected) return SLOT;
  return SLOT + labelW + (tab.badge != null ? 6 : 0) + 10;
}

const ACCENT =
  "bg-accent dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]";

/** Rolling badge count: a vertical digit strip that rolls to the value. */
export function Badge({ value, inverted }: { value: number; inverted?: boolean }) {
  const digits = String(Math.max(0, Math.min(99, Math.round(value))));
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute top-[5px] start-[25px] flex h-4 min-w-[17px] items-start justify-center overflow-hidden rounded-full px-1 text-[11px] leading-4 font-medium tabular-nums shadow-[0_0_0_2px_var(--surface-muted)] ${
        inverted ? "bg-control-thumb text-accent dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]" : `${ACCENT} text-control-thumb`
      }`}
    >
      {digits.split("").map((d, i) => (
        <span key={i} className="relative block h-4 w-[7px]">
          <motion.span
            className="absolute inset-x-0 top-0 flex flex-col items-center"
            initial={false}
            animate={{ y: -16 * Number(d) }}
            transition={motionTokens.spring.smooth}
          >
            {Array.from({ length: 10 }, (_, n) => (
              <span key={n} className="block h-4 leading-4">
                {n}
              </span>
            ))}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

interface TabContentProps {
  tab: LiquidTab;
  labels: LiquidLabels;
  selected: boolean;
  inverted?: boolean;
  reduced: boolean;
}

/** Icon + label + badge for one slot, in the base or inverted (lens) layer. */
export function TabContent({ tab, labels, selected, inverted, reduced }: TabContentProps) {
  const showLabel = inverted ? labels !== "none" : labels === "always";
  const labelVisible = labels === "always" || selected;
  return (
    <span className="relative flex h-11 w-full items-center">
      <span
        className={`ms-3 flex size-5 shrink-0 items-center justify-center [&_svg]:size-5 ${
          inverted && !tab.activeIcon ? "[&_svg]:fill-current" : ""
        }`}
      >
        {inverted ? (tab.activeIcon ?? tab.icon) : tab.icon}
      </span>
      {showLabel && (
        <motion.span
          className="ms-2 text-[13px] leading-none font-medium whitespace-nowrap"
          initial={false}
          animate={
            inverted
              ? { opacity: labelVisible ? 1 : 0, x: labelVisible ? 0 : -4 }
              : { opacity: 1, x: 0 }
          }
          transition={
            reduced
              ? { duration: 0 }
              : labelVisible
                ? { duration: 0.16, delay: labels === "active" ? 0.14 : 0, ease: motionTokens.ease.standard }
                : { duration: 0.08, ease: motionTokens.ease.exit }
          }
        >
          <bdi>{tab.label}</bdi>
        </motion.span>
      )}
      {tab.badge != null && <Badge value={tab.badge} inverted={inverted} />}
    </span>
  );
}
