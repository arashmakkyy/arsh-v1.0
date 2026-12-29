import { motion } from "motion/react";
import { InboxScene, type SceneProps } from "./scene-inbox";
import { ActivityScene } from "./scene-activity";
import { AlbumScene } from "./scene-album";
import { PostScene } from "./scene-post";
import { KEYBOARD_HINT, type GestureArtwork, type GestureKind, type GestureStep } from "./types";

const SCENES: Record<GestureKind, (p: SceneProps) => React.ReactNode> = {
  swipe: InboxScene,
  hold: AlbumScene,
  "double-tap": PostScene,
  pull: ActivityScene,
};

export interface StageProps {
  steps: GestureStep[];
  index: number;
  total: number;
  done: ReadonlySet<string>;
  summary: boolean;
  reduced: boolean;
  hint: boolean;
  speed: number;
  paused: boolean;
  uid: string;
  doneTitle: string;
  artwork?: GestureArtwork;
  onDone: (step: GestureStep, i: number) => void;
  onInteract: (interacting: boolean) => void;
}

export function Stage({
  steps,
  index,
  total,
  done,
  summary,
  reduced,
  hint,
  speed,
  paused,
  uid,
  doneTitle,
  artwork,
  onDone,
  onInteract,
}: StageProps) {
  const completeStep = onDone;
  return (
<div
  className="relative flex-none overflow-hidden rounded-[16px] bg-surface-muted @min-[600px]:w-[52.25%]"
  style={{ aspectRatio: "10 / 9", containerType: "inline-size" }}
>
  {steps.map((s, i) => {
    const Scene = SCENES[s.gesture];
    const offset = i - index;
    return (
      <motion.div
        key={s.id}
        role="group"
        aria-roledescription="slide"
        aria-label={`${i + 1} of ${total}: ${s.label}`}
        inert={i !== index ? true : undefined}
        aria-hidden={i !== index}
        className="absolute inset-0"
        style={{ visibility: Math.abs(offset) > 1 ? "hidden" : "visible" }}
        animate={{
          x: `${offset * 104}%`,
          scale: offset === 0 ? 1 : 0.94,
          opacity: offset === 0 ? 1 : 0.35,
        }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 210, damping: 30 }}
      >
        <Scene
          active={i === index}
          done={done.has(s.id)}
          hint={hint}
          speed={speed}
          paused={paused}
          reduced={reduced}
          describedBy={`${uid}-hint-${i}`}
          artwork={artwork}
          onDone={() => completeStep(s, i)}
          onInteract={onInteract}
        />
        <span id={`${uid}-hint-${i}`} className="sr-only">
          {s.prompt}. {KEYBOARD_HINT[s.gesture]}
        </span>
      </motion.div>
    );
  })}
  <motion.div
    role="group"
    aria-roledescription="slide"
    aria-label={`${total + 1} of ${total + 1}: ${doneTitle}`}
    inert={!summary ? true : undefined}
    aria-hidden={!summary}
    className="absolute inset-0 flex items-center justify-center"
    style={{ visibility: Math.abs(total - index) > 1 ? "hidden" : "visible" }}
    animate={{
      x: `${(total - index) * 104}%`,
      scale: summary ? 1 : 0.94,
      opacity: summary ? 1 : 0.35,
    }}
    transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 210, damping: 30 }}
  >
    <svg aria-hidden="true" viewBox="0 0 100 100" style={{ width: "22cqw", height: "22cqw" }}>
      <circle cx="50" cy="50" r="44" fill="none" stroke="var(--go-accent)" strokeWidth="4.5" />
      <motion.path
        d="M32 51 L45 64 L70 38"
        fill="none"
        stroke="var(--go-accent)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: summary ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.55, delay: summary && !reduced ? 0.18 : 0, ease: "easeOut" }}
      />
    </svg>
  </motion.div>
</div>
  );
}
