import { motion, type MotionValue, type Transition } from "motion/react";
import type { StepScene } from "./scenes";

const ACCENT_FILL =
  "fill-[color:var(--accent)] stroke-[color:var(--accent)] dark:fill-[color:color-mix(in_oklab,var(--accent)_82%,white)] dark:stroke-[color:color-mix(in_oklab,var(--accent)_82%,white)]";
const SURFACE_FILL =
  "fill-[color:var(--surface)] stroke-[color:var(--accent)] dark:stroke-[color:color-mix(in_oklab,var(--accent)_58%,white)]";
const GRAY_STROKE = "stroke-[color:var(--text-muted)]";
const ACCENT_STROKE =
  "stroke-[color:var(--accent)] dark:stroke-[color:color-mix(in_oklab,var(--accent)_82%,white)]";

interface ArtProps {
  scene: StepScene;
  transition: Transition;
  parallaxX: MotionValue<number>;
  parallaxY: MotionValue<number>;
}

export function OnboardingArt({ scene, transition, parallaxX, parallaxY }: ArtProps) {
  return (
    <svg
      viewBox="0 0 320 200"
      role="img"
      aria-label={scene.sceneLabel}
      className="mx-auto block h-auto w-full max-w-[352px]"
    >
      <motion.g style={{ x: parallaxX, y: parallaxY }}>
        {scene.shapes.map((shape, i) => (
          <motion.g
            key={i}
            initial={false}
            animate={{ x: shape.x, y: shape.y, rotate: shape.rotate, opacity: shape.opacity }}
            transition={transition}
          >
            <motion.rect
              initial={false}
              animate={{
                x: -shape.w / 2,
                y: -shape.h / 2,
                width: shape.w,
                height: shape.h,
                rx: shape.rx,
              }}
              transition={transition}
              strokeWidth={1.25}
              className={`${shape.fill === "accent" ? ACCENT_FILL : SURFACE_FILL} [transition:fill_0.45s,stroke_0.45s]`}
            />
          </motion.g>
        ))}
        <motion.path
          initial={false}
          animate={{ d: scene.trail, opacity: scene.trailOpacity }}
          transition={transition}
          fill="none"
          strokeWidth={1.25}
          strokeLinecap="round"
          strokeDasharray="0.1 4"
          className={GRAY_STROKE}
        />
        {scene.lines.map((line, i) => (
          <motion.line
            key={i}
            initial={false}
            animate={{
              x1: line.x1,
              y1: line.y1,
              x2: line.x2,
              y2: line.y2,
              opacity: line.opacity,
            }}
            transition={transition}
            strokeWidth={1.25}
            strokeLinecap="round"
            className={`${line.accent ? ACCENT_STROKE : GRAY_STROKE} [transition:stroke_0.45s]`}
          />
        ))}
        <motion.path
          d="M143 93L155 105L178 80"
          initial={false}
          animate={{ opacity: scene.checkOpacity }}
          transition={transition}
          fill="none"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={ACCENT_STROKE}
        />
      </motion.g>
    </svg>
  );
}
