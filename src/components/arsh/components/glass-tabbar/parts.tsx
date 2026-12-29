import { motion, useTransform } from "motion/react";
import type { MotionValue } from "motion/react";
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import type { GlassTabBarItem } from "./types";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** The refracting glass surface shared by the bar and the action bubble. */
export function GlassMaterial() {
  return (
    <span
      aria-hidden="true"
      className={[
        "absolute inset-0 rounded-full",
        "bg-[color-mix(in_oklab,var(--surface)_56%,transparent)]",
        "dark:bg-[color-mix(in_oklab,var(--surface)_58%,transparent)]",
        "backdrop-blur-[18px] backdrop-saturate-[1.8] backdrop-brightness-[1.04]",
        "dark:backdrop-saturate-[1.6] dark:backdrop-brightness-[0.86]",
        "shadow-[0_0_0_0.5px_oklch(0%_0_0/0.07),inset_0_1px_0.5px_-0.5px_oklch(100%_0_0/0.95),inset_0_-1px_0.5px_-0.5px_oklch(100%_0_0/0.5),inset_0_0_16px_oklch(100%_0_0/0.32),0_10px_30px_-10px_oklch(0%_0_0/0.3),0_2px_8px_-2px_oklch(0%_0_0/0.1)]",
        "dark:shadow-[0_0_0_0.5px_oklch(100%_0_0/0.07),inset_0_1px_0.5px_-0.5px_oklch(100%_0_0/0.36),inset_0_-1px_0.5px_-0.5px_oklch(100%_0_0/0.14),inset_0_0_16px_oklch(100%_0_0/0.05),0_12px_32px_-10px_oklch(0%_0_0/0.65),0_2px_8px_-2px_oklch(0%_0_0/0.4)]",
        "[@media(prefers-reduced-transparency:reduce)]:bg-surface-raised",
        "[@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none",
        "[@media(prefers-contrast:more)]:shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_32%,transparent),0_10px_30px_-10px_oklch(0%_0_0/0.3)]",
      ].join(" ")}
    />
  );
}

/** Accent count badge pinned to the icon's top inline-end corner. */
export function TabBadge({ badge }: { badge: number | string }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="absolute top-[7px] start-[calc(50%+3px)] z-10 flex h-4 min-w-[18px] items-center justify-center rounded-full bg-[var(--gt-badge)] px-1 text-xs leading-none font-medium text-[var(--control-thumb)] tabular-nums"
      >
        {badge}
      </span>
      <span className="sr-only">
        , {typeof badge === "number" ? `${badge} new` : badge}
      </span>
    </>
  );
}

export interface TabButtonProps {
  item: GlassTabBarItem;
  index: number;
  selected: boolean;
  tabIndex: number;
  buttonRef: (el: HTMLButtonElement | null) => void;
  slot: MotionValue<number>;
  barHeight: MotionValue<number>;
  iconY: MotionValue<number>;
  labelOpacity: MotionValue<number>;
  labelScale: MotionValue<number>;
  labelY: MotionValue<number>;
  lensPos: MotionValue<number>;
  lift: MotionValue<number>;
  barActive: MotionValue<number>;
  onClick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  pointerHandlers: {
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => void;
    onPointerMove: (event: ReactPointerEvent<HTMLButtonElement>) => void;
    onPointerUp: (event: ReactPointerEvent<HTMLButtonElement>) => void;
    onPointerCancel: () => void;
  };
}

/**
 * One tab. Its tint and icon magnification follow the lens position,
 * so the accent glides across tabs instead of switching.
 */
export function TabButton({
  item,
  index,
  selected,
  tabIndex,
  buttonRef,
  slot,
  barHeight,
  iconY,
  labelOpacity,
  labelScale,
  labelY,
  lensPos,
  lift,
  barActive,
  onClick,
  onKeyDown,
  pointerHandlers,
}: TabButtonProps) {
  const proximity = useTransform(
    [lensPos, barActive],
    ([p, a]: number[]) => clamp01(1 - Math.abs((p ?? 0) - index)) * (a ?? 0),
  );
  const color = useTransform(
    proximity,
    (v) => `color-mix(in oklab, var(--gt-accent) ${Math.round(v * 100)}%, var(--gt-ink))`,
  );
  const iconScale = useTransform(
    [proximity, lift],
    ([p, l]: number[]) => 1 + 0.22 * (p ?? 0) * (l ?? 0),
  );
  const showBadge = item.badge !== undefined && item.badge !== 0 && item.badge !== "";

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      role="tab"
      aria-selected={selected}
      tabIndex={tabIndex}
      onClick={onClick}
      onKeyDown={onKeyDown}
      {...pointerHandlers}
      style={{ width: slot, height: barHeight, color }}
      className="relative z-10 flex shrink-0 cursor-pointer touch-pan-y items-center justify-center rounded-full outline-none select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <motion.span
        aria-hidden="true"
        style={{ y: iconY, scale: iconScale }}
        className="block [&_svg]:block [&_svg]:size-[22px]"
      >
        {item.icon}
      </motion.span>
      {showBadge ? <TabBadge badge={item.badge as number | string} /> : null}
      <motion.span
        style={{ opacity: labelOpacity, scale: labelScale, y: labelY }}
        className="absolute inset-x-0 bottom-[7px] text-center text-xs leading-4 font-medium whitespace-nowrap"
      >
        <bdi>{item.label}</bdi>
      </motion.span>
    </motion.button>
  );
}
