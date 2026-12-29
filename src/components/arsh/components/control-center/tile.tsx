import { motion, useReducedMotion } from "motion/react";
import { ChevronRight } from "lucide-react";
import type { ReactNode, Ref } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { Swap, TileIcon, tileSurface } from "./shared";

export interface TileProps {
  /** Shared-element morph target; omit for tiles without a detail. */
  layoutId?: string;
  wide?: boolean;
  on: boolean;
  icon: ReactNode;
  iconKey: string;
  title: string;
  status: string;
  expandLabel?: string;
  expandRef?: Ref<HTMLButtonElement>;
  onToggle: () => void;
  onExpand?: () => void;
}

export function Tile({
  layoutId,
  wide,
  on,
  icon,
  iconKey,
  title,
  status,
  expandLabel,
  expandRef,
  onToggle,
  onExpand,
}: TileProps) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      layoutId={layoutId}
      transition={pickTransition(reduced, motionTokens.spring.gentle)}
      className={`relative overflow-hidden rounded-[22px] transition-colors duration-200 ${tileSurface(on)} ${
        wide ? "col-span-2 h-[84px]" : "h-[104px]"
      }`}
    >
      <button
        type="button"
        aria-pressed={on}
        onClick={onToggle}
        className={`flex size-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/50 ${
          wide
            ? "items-center gap-3 py-3 ps-3.5 pe-14"
            : "flex-col items-start gap-2 px-3.5 py-3 text-start"
        }`}
      >
        <TileIcon on={on} swapKey={iconKey}>{icon}</TileIcon>
        <span className="flex min-w-0 flex-col items-start gap-px text-start">
          <span className="truncate text-[13px] leading-[19px] font-medium text-foreground">
            <Swap swapKey={title}>{title}</Swap>
          </span>
          <span className="truncate text-xs leading-[17px] text-secondary">
            <Swap swapKey={status}>{status}</Swap>
          </span>
        </span>
      </button>
      {expandLabel && (
        <button
          ref={expandRef}
          type="button"
          aria-label={expandLabel}
          aria-haspopup="dialog"
          onClick={onExpand}
          className={`absolute inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-secondary outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
            wide ? "end-3.5 top-1/2 -translate-y-1/2" : "end-2 top-2"
          }`}
        >
          <ChevronRight className="size-4 rtl:-scale-x-100" aria-hidden />
        </button>
      )}
    </motion.div>
  );
}
