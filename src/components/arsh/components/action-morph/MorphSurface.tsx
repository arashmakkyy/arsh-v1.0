import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import { animate, motion, useIsPresent, useMotionValue } from "motion/react";
import type { AnimationPlaybackControls, Transition, Variants } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { LogicalDirection } from "./direction";

export type FaceMode = "deeper" | "back" | "fold";

export interface FaceCustom {
  mode: FaceMode;
  dir: 1 | -1;
  reduced: boolean;
}

const FACE_DISTANCE = 28;

const GROW_SPRING: Transition = {
  ...motionTokens.spring.gentle,
  stiffness: 320,
  damping: 27,
  mass: 0.95,
};

const SHRINK_SPRING: Transition = {
  ...motionTokens.spring.smooth,
  stiffness: 380,
  damping: 42,
  mass: 1,
};

export function useMorphShape(reduced: boolean, initialSize = 56) {
  const width = useMotionValue(initialSize);
  const height = useMotionValue(initialSize);
  const radius = useMotionValue(initialSize / 2);
  const target = useRef({ width: initialSize, height: initialSize, radius: initialSize / 2 });
  const running = useRef<AnimationPlaybackControls[]>([]);

  const stop = useCallback(() => {
    for (const control of running.current) control.stop();
    running.current = [];
  }, []);

  const onFaceSize = useCallback(
    (faceKey: string, nextWidth: number, nextHeight: number) => {
      if (!nextWidth || !nextHeight) return;
      const nextRadius =
        faceKey === "fab"
          ? Math.min(nextWidth, nextHeight) / 2
          : Math.min(24, nextWidth / 2, nextHeight / 2);
      const previous = target.current;
      if (
        Math.abs(nextWidth - previous.width) < 0.25 &&
        Math.abs(nextHeight - previous.height) < 0.25 &&
        Math.abs(nextRadius - previous.radius) < 0.25
      ) {
        return;
      }

      const growing = nextWidth * nextHeight >= previous.width * previous.height;
      target.current = { width: nextWidth, height: nextHeight, radius: nextRadius };
      stop();

      if (reduced) {
        width.jump(nextWidth);
        height.jump(nextHeight);
        radius.jump(nextRadius);
        return;
      }

      const spring = growing ? GROW_SPRING : SHRINK_SPRING;
      running.current = [
        animate(width, nextWidth, spring),
        animate(height, nextHeight, spring),
        animate(radius, nextRadius, spring),
      ];
    },
    [height, radius, reduced, stop, width],
  );

  useEffect(() => {
    if (!reduced) return;
    stop();
    const next = target.current;
    width.jump(next.width);
    height.jump(next.height);
    radius.jump(next.radius);
  }, [height, radius, reduced, stop, width]);

  useEffect(() => stop, [stop]);

  return { width, height, radius, onFaceSize };
}

const faceVariants: Variants = {
  hidden: ({ mode, dir, reduced }: FaceCustom) => {
    if (reduced) return { opacity: 0 };
    if (mode === "fold") return { opacity: 0, scale: 0.9 };
    return {
      opacity: 0,
      x: FACE_DISTANCE * dir,
      filter: `blur(${motionTokens.morph.blur}px)`,
    };
  },
  shown: ({ reduced }: FaceCustom) => {
    const transition = pickTransition(
      reduced,
      { duration: motionTokens.duration.standard, ease: [...motionTokens.ease.enter] },
      motionTokens.reduced.fade,
    );
    if (reduced) return { opacity: 1, transition };
    return { opacity: 1, x: 0, scale: 1, filter: "blur(0px)", transition };
  },
  gone: ({ mode, dir, reduced }: FaceCustom) => {
    const transition = pickTransition(
      reduced,
      { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.exit] },
      motionTokens.reduced.fade,
    );
    if (reduced) return { opacity: 0, transition };
    if (mode === "fold") return { opacity: 0, scale: 0.9, transition };
    return {
      opacity: 0,
      x: -FACE_DISTANCE * dir,
      filter: `blur(${motionTokens.morph.blur}px)`,
      transition,
    };
  },
};

export interface MorphFaceProps {
  faceKey: string;
  current: boolean;
  anchor: "start" | "end";
  direction: LogicalDirection;
  custom: FaceCustom;
  className?: string;
  onSize: (faceKey: string, width: number, height: number) => void;
  children: ReactNode;
}

/** Mounts one face, reports its natural size only while current, and slides or folds on exit. */
export function MorphFace({
  faceKey,
  current,
  anchor,
  direction,
  custom,
  className,
  onSize,
  children,
}: MorphFaceProps) {
  const ref = useRef<HTMLDivElement>(null);
  const present = useIsPresent();
  const active = present && current;
  const originX = (anchor === "end") === (direction === "ltr") ? "100%" : "0%";

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node || !active) return;

    const report = () => {
      const rect = node.getBoundingClientRect();
      const transform = getComputedStyle(node).transform;
      let scale = 1;
      if (transform && transform !== "none") {
        try {
          scale = new DOMMatrixReadOnly(transform).a || 1;
        } catch {
          scale = 1;
        }
      }
      onSize(faceKey, rect.width / scale, rect.height / scale);
    };

    report();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const box = entry.borderBoxSize?.[0];
      if (box) onSize(faceKey, box.inlineSize, box.blockSize);
      else onSize(faceKey, entry.contentRect.width, entry.contentRect.height);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [active, faceKey, onSize]);

  return (
    <motion.div
      ref={ref}
      custom={custom}
      variants={faceVariants}
      initial="hidden"
      animate="shown"
      exit="gone"
      data-face={faceKey}
      data-face-current={active ? "" : undefined}
      inert={!active || undefined}
      style={{ transformOrigin: `${originX} 100%` }}
      className={[
        "absolute bottom-0 box-border",
        anchor === "end" ? "end-0" : "start-0",
        !present ? "pointer-events-none" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </motion.div>
  );
}
