"use client";

import { AnimatePresence, motion } from "motion/react";
import { pickTransition } from "../../lib/motion-tokens";
import { fillColor, type PlacedSegment } from "./math";
import { RollingNumber } from "./number";

/** The readout above the bar: the total, or the highlighted segment named precisely. */
export function Readout({
  highlighted,
  total,
  totalLabel,
  unit,
  shareText,
  valueFormat,
  reduced,
}: {
  highlighted: PlacedSegment | undefined;
  total: number;
  totalLabel: string;
  unit?: string;
  shareText: (share: number) => string;
  valueFormat: Intl.NumberFormat;
  reduced: boolean;
}) {
  return (
<div
  aria-hidden="true"
  className="relative ms-auto flex h-[22px] items-center @max-[560px]:ms-0 @max-[560px]:w-full"
>
  <AnimatePresence mode="popLayout" initial={false}>
    <motion.div
      key={highlighted ? highlighted.segment.id : "total"}
      className="flex items-center gap-2 whitespace-nowrap text-[13px] leading-[1.45]"
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(4px)" }}
      transition={pickTransition(reduced, {
        duration: 0.22,
        ease: [0.22, 1, 0.36, 1],
      })}
    >
      {highlighted ? (
        <>
          <span
            className="relative h-2 w-2 flex-none overflow-hidden rounded-[2px]"
            style={{
              backgroundColor: fillColor(
                highlighted.index,
                highlighted.segment.color,
              ),
            }}
          />
          <span className="text-secondary">
            <bdi dir="ltr">{highlighted.segment.label}</bdi>
          </span>
          <span className="text-[14px] font-medium leading-[1.2]">
            <RollingNumber
              text={shareText(highlighted.share)}
              value={highlighted.share * 100}
            />
          </span>
          <span className="text-muted">
            <RollingNumber
              text={valueFormat.format(highlighted.segment.value)}
              value={highlighted.segment.value}
            />
            {unit ? <> {unit}</> : null}
          </span>
        </>
      ) : (
        <>
          <span className="text-secondary">
            <bdi dir="ltr">{totalLabel}</bdi>
          </span>
          <span className="text-[14px] font-medium leading-[1.2]">
            <RollingNumber
              text={valueFormat.format(total)}
              value={total}
            />
          </span>
          {unit ? <span className="text-muted">{unit}</span> : null}
        </>
      )}
    </motion.div>
  </AnimatePresence>
</div>
  );
}
