import type { CSSProperties, KeyboardEvent } from "react";
import { motion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import type { GooeyGeometry, GooeyMenuItem } from "./types";

export const OPEN_SPRING = { type: "spring", bounce: 0.32, visualDuration: 0.55 } as const;
export const CLOSE_SPRING = { type: "spring", bounce: 0, visualDuration: 0.38 } as const;
const SWELL = { type: "spring", stiffness: 420, damping: 26 } as const;

interface Shared {
  item: GooeyMenuItem;
  index: number;
  count: number;
  open: boolean;
  active: boolean;
  reduced: boolean;
  geometry: GooeyGeometry;
}

function travel({ index, count, open, reduced, geometry }: Shared) {
  const target = geometry.offsetFor(index);
  return {
    x: open || reduced ? target.x : 0,
    y: open || reduced ? target.y : 0,
    transition: reduced
      ? { duration: 0 }
      : {
          ...(open ? OPEN_SPRING : CLOSE_SPRING),
          delay: open ? index * 0.04 : (count - 1 - index) * 0.03,
        },
  };
}

// Centering anchors are physical on purpose: a logical inset would throw
// the layer off-screen under dir="rtl", while travel offsets stay logical.
const centered = (diameter: number): CSSProperties => ({
  width: diameter,
  height: diameter,
  left: "50%",
  marginTop: -diameter / 2,
  marginLeft: -diameter / 2,
});

/** One liquid bubble in the goo layer; the crisp button rides above it. */
export function GooBlob(props: Shared) {
  const { item, open, active, reduced, geometry } = props;
  return (
    <motion.span
      className="absolute top-1/2 block rounded-full"
      style={{ ...centered(geometry.itemSize), opacity: item.disabled ? 0.45 : 1 }}
      initial={false}
      animate={travel(props)}
    >
      <motion.span
        className="block size-full rounded-full"
        style={{ background: "var(--goo-color)" }}
        initial={false}
        animate={{
          scale: reduced ? 1 : open ? (active ? 1.12 : 1) : 0.7,
          opacity: reduced ? (open ? 1 : 0) : 1,
        }}
        transition={reduced ? { duration: 0.15 } : SWELL}
      />
    </motion.span>
  );
}

interface ItemProps extends Shared {
  labelSide: "start" | "end";
  buttonRef: (el: HTMLButtonElement | null) => void;
  onActivate: (index: number | null) => void;
  onKeyDown: (e: KeyboardEvent, index: number) => void;
  onSelect: () => void;
}

export function GooItem(props: ItemProps) {
  const { item, index, open, active, reduced, geometry, labelSide } = props;
  const labelStyle: CSSProperties = geometry.horizontal
    ? { bottom: "calc(100% + 12px)", insetInlineStart: "50%", translate: "-50% 0" }
    : labelSide === "start"
      ? { top: "50%", insetInlineEnd: "calc(100% + 12px)", translate: "0 -50%" }
      : { top: "50%", insetInlineStart: "calc(100% + 12px)", translate: "0 -50%" };
  const move = travel(props);
  return (
    <motion.button
      ref={props.buttonRef}
      type="button"
      role="menuitem"
      disabled={item.disabled}
      tabIndex={open ? 0 : -1}
      aria-label={item.label}
      className="absolute top-1/2 flex cursor-pointer items-center justify-center rounded-full text-[var(--goo-ink)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed [&_svg]:size-5"
      style={centered(geometry.itemSize)}
      initial={false}
      animate={{ x: move.x, y: move.y, opacity: open ? 1 : 0 }}
      transition={{
        ...move.transition,
        opacity: {
          duration: reduced ? 0.15 : 0.18,
          delay: open && !reduced ? index * 0.04 + 0.08 : 0,
        },
      }}
      onMouseEnter={() => props.onActivate(index)}
      onMouseLeave={() => props.onActivate(null)}
      onFocus={() => props.onActivate(index)}
      onBlur={() => props.onActivate(null)}
      onKeyDown={(e) => props.onKeyDown(e, index)}
      onClick={props.onSelect}
    >
      <motion.span
        aria-hidden="true"
        className="flex items-center justify-center"
        initial={false}
        animate={{ scale: !reduced && open && active ? 1.12 : 1 }}
        transition={SWELL}
      >
        {item.icon}
      </motion.span>
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute rounded-[10px] border border-border bg-surface px-[10px] py-[5px] text-[13px] leading-[18.8px] whitespace-nowrap text-foreground shadow-[0_8px_24px_-8px_oklch(0_0_0/0.1),0_1px_3px_oklch(0_0_0/0.035)]"
        style={labelStyle}
        initial={false}
        animate={{
          opacity: open && (!geometry.horizontal || active) ? 1 : 0,
          scale: reduced ? 1 : open ? 1 : 0.7,
        }}
        transition={{
          duration: reduced ? 0.15 : 0.22,
          delay: open && !reduced && !geometry.horizontal ? index * 0.04 + 0.12 : 0,
          ease: motionTokens.ease.standard,
        }}
      >
        <bdi>{item.label}</bdi>
      </motion.span>
    </motion.button>
  );
}
