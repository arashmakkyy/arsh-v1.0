"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useIsPresent,
  useMotionValue,
} from "motion/react";
import type { Variants } from "motion/react";
import { cn } from "./cn";
import { styles } from "./agent-status.classes";
import { motionTokens } from "./motion";

export type ActionVariant = "secondary" | "accent" | "ghost";

type Bezier = [number, number, number, number];
const STANDARD_EASE = [...motionTokens.ease.standard] as Bezier;
const ENTER_EASE = [...motionTokens.ease.enter] as Bezier;

const LABEL_REST = { opacity: 1, y: 0, scale: 1 };
const LABEL_TEXT_INITIAL = { opacity: 0, y: 2 };
const LABEL_ICON_INITIAL = { opacity: 0, scale: 0.85 };
const LABEL_REDUCED_INITIAL = { ...LABEL_REST, opacity: 0 };
const LABEL_FAST_EXIT = {
  opacity: 0,
  transition: { duration: motionTokens.duration.instant, ease: STANDARD_EASE },
};
const LABEL_REDUCED_EXIT = {
  opacity: 0,
  transition: { duration: motionTokens.duration.instant },
};

const TAP_VARIANTS: Variants = {
  pressed: (buttonRef: { current?: HTMLButtonElement | null }) => {
    const width = buttonRef.current?.offsetWidth ?? 0;
    return {
      scale: width > 220 ? 0.985 : width && width <= 48 ? 0.96 : 0.97,
      transition: {
        duration: motionTokens.duration.instant,
        ease: STANDARD_EASE,
      },
    };
  },
};

function ActionLabelPhase({
  children,
  iconOnly,
  reduced,
}: {
  children: ReactNode;
  iconOnly: boolean;
  reduced: boolean;
}) {
  const isPresent = useIsPresent();
  return (
    <motion.span
      className={styles.labelPhase}
      aria-hidden={!isPresent || undefined}
      initial={
        reduced
          ? LABEL_REDUCED_INITIAL
          : iconOnly
            ? LABEL_ICON_INITIAL
            : LABEL_TEXT_INITIAL
      }
      animate={LABEL_REST}
      exit={reduced ? LABEL_REDUCED_EXIT : LABEL_FAST_EXIT}
      transition={
        reduced
          ? { duration: motionTokens.duration.instant }
          : iconOnly
            ? {
                ...motionTokens.spring.snappy,
                opacity: {
                  duration: motionTokens.duration.fast,
                  ease: ENTER_EASE,
                },
              }
            : { duration: motionTokens.duration.standard, ease: ENTER_EASE }
      }
    >
      {children}
    </motion.span>
  );
}

export interface ActionButtonProps {
  variant: ActionVariant;
  compact?: boolean;
  footer?: boolean;
  icon: ReactNode;
  children: ReactNode;
  phase: string;
  iconPosition?: "start" | "end";
  onClick?: () => void;
  ariaLabel?: string;
  tabIndex?: number;
  reduced: boolean;
  className?: string;
}

export function ActionButton({
  variant,
  compact,
  footer,
  icon,
  children,
  phase,
  iconPosition = "start",
  onClick,
  ariaLabel,
  tabIndex,
  reduced,
  className,
}: ActionButtonProps) {
  const sizeClass = footer
    ? styles.footerButton
    : cn(styles.button, compact && styles.buttonIcon);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);
  const slotWidth = useMotionValue<string | number>("auto");
  const label = typeof children === "string" || typeof children === "number" ? String(children) : "";
  const contentKey = `${phase}:${compact ? "icon" : "text"}:${iconPosition}:${label}`;
  const previousKeyRef = useRef(contentKey);
  const morphUntilRef = useRef(0);

  useLayoutEffect(() => {
    if (previousKeyRef.current === contentKey) return;
    previousKeyRef.current = contentKey;
    morphUntilRef.current = performance.now() + 700;
  }, [contentKey]);

  useEffect(() => {
    const content = contentRef.current;
    const slot = content?.parentElement;
    if (!content || !slot || typeof ResizeObserver === "undefined") return;
    let initialized = false;
    const observer = new ResizeObserver(entries => {
      const entry = entries[0];
      if (!entry) return;
      const width = entry.contentRect.width;
      if (!width || !initialized || reduced || performance.now() > morphUntilRef.current) {
        initialized = width > 0;
        slotWidth.jump(width || "auto");
        delete slot.dataset.morphing;
        return;
      }
      slot.dataset.morphing = "";
      animate(slotWidth, width, {
        ...motionTokens.spring.morph,
        onComplete: () => {
          delete slot.dataset.morphing;
        },
      });
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, [reduced, slotWidth]);

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      className={cn(sizeClass, styles[variant], className)}
      aria-label={compact ? ariaLabel : undefined}
      tabIndex={tabIndex ?? 0}
      onClick={onClick}
      custom={buttonRef}
      variants={TAP_VARIANTS}
      whileTap={reduced ? undefined : "pressed"}
      transition={motionTokens.spring.snappy}
    >
      <motion.span className={styles.labelSlotButton} style={{ width: slotWidth }}>
        <span ref={contentRef} className={styles.labelContent}>
          <AnimatePresence mode="popLayout" initial={false}>
            <ActionLabelPhase key={contentKey} iconOnly={Boolean(compact)} reduced={reduced}>
              {iconPosition === "start" ? icon : null}
              {compact ? null : children}
              {iconPosition === "end" ? icon : null}
            </ActionLabelPhase>
          </AnimatePresence>
        </span>
      </motion.span>
    </motion.button>
  );
}

export function FooterSlot({
  children,
  reduced,
  onLeave,
  className,
}: {
  children: ReactNode;
  reduced: boolean;
  onLeave?: () => void;
  className?: string;
}) {
  const isPresent = useIsPresent();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!isPresent && ref.current?.contains(document.activeElement)) onLeave?.();
  }, [isPresent, onLeave]);

  return (
    <motion.span
      ref={ref}
      className={className ?? styles.footerSlot}
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: {
          duration: reduced ? 0 : motionTokens.duration.fast,
          delay: reduced ? 0 : 0.06,
          ease: STANDARD_EASE,
        },
      }}
      exit={{
        opacity: 0,
        transition: { duration: reduced ? 0 : 0.1, ease: STANDARD_EASE },
      }}
    >
      {children}
    </motion.span>
  );
}
