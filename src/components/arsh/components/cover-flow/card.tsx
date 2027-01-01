import { motion, useTransform, type MotionValue } from "motion/react";
import { clamp, offsetX, offsetZ, spacingScale } from "./geometry";
import type { CoverFlowItem } from "./types";

interface FlowCardProps {
  item: CoverFlowItem;
  index: number;
  total: number;
  position: MotionValue<number>;
  width: number;
  top: number;
  reflection: number;
  direction: 1 | -1;
  rootWidth: number;
  reduced: boolean;
  front: boolean;
  onPick: (index: number) => void;
}

export function FlowCard({
  item, index, total, position, width, top, reflection, direction, rootWidth, reduced, front, onPick,
}: FlowCardProps) {
  const height = width * 1.25;
  const radius = width * 0.085;
  const distance = useTransform(position, (p) => index - p);

  const transform = useTransform(distance, (d) => {
    const x = offsetX(d) * width * spacingScale(rootWidth) * direction;
    const z = offsetZ(d) * width;
    const turn = reduced ? 0 : -45 * clamp(d, -1, 1) * direction;
    return `translate3d(${x}px, 0px, ${z}px) rotateY(${turn}deg)`;
  });
  const range = rootWidth < 640 ? 1.5 : 2.5;
  const opacity = useTransform(distance, (d) => (Math.abs(d) > range ? 0 : 1));
  const visibility = useTransform(distance, (d) =>
    Math.abs(d) > range ? ("hidden" as const) : ("visible" as const));
  const zIndex = useTransform(distance, (d) => 100 - Math.round(Math.abs(d)) * 10);
  const veil = useTransform(distance, (d) =>
    Math.abs(d) < 0.01 ? 0 : Math.min(0.26 + 0.16 * Math.abs(d), 0.74));
  const edge = useTransform(distance, (d) => 0.45 * Math.min(Math.abs(d), 1));
  const reflectOpacity = useTransform(distance, (d) =>
    0.34 + 0.3 * Math.max(0, 1 - Math.abs(d)));
  const ambientOpacity = useTransform(distance, (d) =>
    Math.max(0.25, 1 - Math.abs(d) * 0.3));
  const drift = useTransform(distance, (d) =>
    reduced ? "translateX(0px) scale(1.08)" : `translateX(${-clamp(d, -1, 1) * width * 0.055}px) scale(1.14)`);

  const edgeGradient = `linear-gradient(${direction === 1 ? "90deg" : "270deg"}, transparent 40%, color-mix(in oklab, var(--neutral-11) 50%, transparent))`;
  const edgeGradientFlip = `linear-gradient(${direction === 1 ? "270deg" : "90deg"}, transparent 40%, color-mix(in oklab, var(--neutral-11) 50%, transparent))`;
  const edgeBackground = useTransform(distance, (d) =>
    (d >= 0) === (direction === 1) ? edgeGradient : edgeGradientFlip);

  return (
    <motion.div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}: ${item.title}`}
      aria-hidden={!front}
      onClick={() => onPick(index)}
      className="absolute cursor-pointer select-none"
      style={{
        width, height, top, insetInlineStart: `calc(50% - ${width / 2}px)`,
        transform, opacity, visibility, zIndex, transformStyle: "preserve-3d",
      }}
    >
      <motion.span
        aria-hidden
        className="absolute rounded-[28px]"
        style={{
          insetInline: -width * 0.03, top: height * 0.06, height: height * 0.98,
          opacity: ambientOpacity, filter: "blur(26px)",
          background: "radial-gradient(60% 60% at 50% 55%, color-mix(in oklab, var(--neutral-11) 13%, transparent), transparent 72%)",
        }}
      />
      <span
        aria-hidden
        className="absolute overflow-hidden"
        style={{
          insetInline: 0, top: height + 2, height: reflection,
          borderStartStartRadius: radius, borderStartEndRadius: radius,
          maskImage: "linear-gradient(to bottom, black 0%, transparent 76%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 76%)",
        }}
      >
        <motion.img
          src={item.image} alt="" draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            transform: "scaleY(-1)", opacity: reflectOpacity,
            objectPosition: item.imagePosition ?? "50% 50%",
          }}
        />
      </span>
      <span
        aria-hidden
        className="absolute rounded-full"
        style={{
          insetInline: width * 0.05, top: height - 7, height: 16, filter: "blur(7px)",
          background: "radial-gradient(50% 50% at 50% 50%, color-mix(in oklab, var(--neutral-11) 34%, transparent), transparent 70%)",
        }}
      />
      <span
        className="absolute inset-0 block overflow-hidden bg-surface-muted"
        style={{ borderRadius: radius }}
      >
        <motion.img
          src={item.image}
          alt={front ? (item.alt ?? item.title) : ""}
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ transform: drift, objectPosition: item.imagePosition ?? "50% 50%" }}
        />
        <motion.span
          aria-hidden
          className="absolute inset-0"
          style={{
            opacity: veil,
            background: "color-mix(in oklab, var(--neutral-11) 62%, transparent)",
          }}
        />
        <motion.span
          aria-hidden
          className="absolute inset-0"
          style={{
            opacity: edge,
            backgroundImage: edgeBackground,
          }}
        />
        <span
          aria-hidden
          className="absolute inset-0"
          style={{
            borderRadius: radius,
            boxShadow: "inset 0 0 0 1px color-mix(in oklab, var(--neutral-11) 9%, transparent)",
          }}
        />
      </span>
    </motion.div>
  );
}
