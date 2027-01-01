import { motion, useTransform, type MotionValue } from "motion/react";
import { clamp } from "./geometry";
import type { CoverFlowItem, CoverFlowProps } from "./types";

export function CaptionItem<T extends CoverFlowItem>({
  item, index, position, direction, renderCaption,
}: {
  item: T; index: number; position: MotionValue<number>; direction: 1 | -1;
  renderCaption?: CoverFlowProps<T>["renderCaption"];
}) {
  const opacity = useTransform(position, (p) =>
    clamp(1 - Math.abs(index - p) * 2.3, 0, 1));
  const x = useTransform(position, (p) => clamp(index - p, -1, 1) * 26 * direction);
  const y = useTransform(position, (p) => Math.min(Math.abs(index - p), 1) * 7);
  const visibility = useTransform(position, (p) =>
    Math.abs(index - p) > 0.6 ? ("hidden" as const) : ("visible" as const));
  return (
    <motion.div
      className="absolute inset-x-0 top-0 flex flex-col items-center text-center"
      style={{ opacity, x, y, visibility }}
    >
      {renderCaption ? renderCaption(item, index) : (
        <>
          <p className="text-sm font-medium leading-[18px] text-foreground">{item.title}</p>
          {(item.subtitle || item.meta) && (
            <p className="mt-0.5 text-[13px] leading-[19px] text-text-secondary">
              {[item.subtitle, item.meta].filter(Boolean).join(" · ")}
            </p>
          )}
        </>
      )}
    </motion.div>
  );
}

