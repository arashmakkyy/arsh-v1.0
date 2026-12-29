import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { initials, type PresencePerson } from "./types";

export interface FaceMetrics {
  size: number;
  step: number;
  dot: number;
}

export function metricsFor(size: "sm" | "md" | "lg"): FaceMetrics {
  const px = size === "sm" ? 28 : size === "lg" ? 44 : 36;
  return { size: px, step: Math.round(px * 0.68), dot: Math.max(8, Math.round(px * 0.28)) };
}

export const RING = "0 0 0 2px var(--presence-ring, var(--surface))";

export function TypingDots() {
  const reduced = useReducedMotion();
  return (
    <span aria-hidden="true" className="flex items-center gap-[2px]">
      {[0, 1, 2].map((i) => (
        <motion.i
          key={i}
          className="block size-[3px] rounded-full bg-current"
          animate={reduced ? { opacity: 0.7 } : { y: [0, -2, 0], opacity: [0.5, 1, 0.5] }}
          transition={
            reduced
              ? { duration: 0 }
              : { duration: 1.2, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }
          }
        />
      ))}
    </span>
  );
}

export function StatusMark({
  person,
  dot,
  dirSign = 1,
}: {
  person: PresencePerson;
  dot: number;
  dirSign?: number;
}) {
  const reduced = useReducedMotion();
  const typing = person.status === "typing";
  const idle = person.status === "idle";
  return (
    <motion.span
      aria-hidden="true"
      className="absolute flex items-center justify-center rounded-full"
      style={{ insetInlineEnd: -1, bottom: -1, boxShadow: RING, color: "var(--background)" }}
      initial={false}
      animate={{
        width: typing ? dot * 2.1 : dot,
        height: typing ? dot * 1.2 : dot,
        x: typing ? dirSign * dot * 0.4 : 0,
        backgroundColor: typing
          ? "var(--foreground)"
          : idle
            ? "color-mix(in oklab, var(--foreground) 18%, var(--surface))"
            : "var(--success)",
      }}
      transition={pickTransition(reduced, motionTokens.spring.responsive)}
    >
      <motion.span
        initial={false}
        animate={{ opacity: typing ? 1 : 0, scale: typing ? 1 : 0.6 }}
        transition={pickTransition(reduced, { duration: 0.16 })}
      >
        <TypingDots />
      </motion.span>
    </motion.span>
  );
}

export function AvatarDisc({
  person,
  diameter,
  ring,
}: {
  person: PresencePerson;
  diameter: number;
  ring?: boolean;
}) {
  const reduced = useReducedMotion();
  const idle = person.status === "idle";
  return (
    <span
      className="flex size-full items-center justify-center overflow-hidden rounded-full bg-surface-muted text-secondary"
      style={{
        boxShadow: ring ? RING : undefined,
        fontSize: diameter * 0.36,
        fontWeight: 500,
      }}
    >
      {person.src ? (
        <motion.img
          src={person.src}
          alt=""
          draggable={false}
          className="size-full object-cover"
          initial={false}
          animate={{ opacity: idle ? 0.68 : 1, filter: idle ? "saturate(0.6)" : "saturate(1)" }}
          transition={pickTransition(reduced, { duration: 0.3 })}
        />
      ) : (
        <span style={{ opacity: idle ? 0.68 : 1 }}>{initials(person.name)}</span>
      )}
    </span>
  );
}

export function Face({
  person,
  metrics,
  lifted,
  dirSign,
}: {
  person: PresencePerson;
  metrics: FaceMetrics;
  lifted?: boolean;
  dirSign: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      className="relative block shrink-0"
      style={{ width: metrics.size, height: metrics.size }}
      initial={false}
      animate={{ y: lifted ? -2 : 0 }}
      transition={pickTransition(reduced, motionTokens.spring.responsive)}
    >
      <AvatarDisc person={person} diameter={metrics.size} ring />
      <StatusMark person={person} dot={metrics.dot} dirSign={dirSign} />
    </motion.span>
  );
}
