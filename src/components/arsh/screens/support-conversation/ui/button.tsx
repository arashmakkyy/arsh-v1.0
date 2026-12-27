"use client";

import { forwardRef } from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";
import { cn } from "../cn";
import { motionTokens, pickTransition } from "../motion";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md";

export interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconOnly?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "border-accent bg-accent text-accent-foreground enabled:hover:border-accent-strong enabled:hover:bg-accent-strong disabled:border-accent disabled:bg-accent disabled:opacity-[0.52]",
  secondary:
    "border-border bg-surface text-foreground enabled:hover:bg-surface-muted disabled:border-border disabled:bg-surface-muted disabled:text-muted",
  ghost:
    "border-transparent bg-transparent text-secondary enabled:hover:bg-foreground/5 enabled:hover:text-foreground disabled:opacity-40",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 rounded-[11px] px-3",
  md: "h-9 rounded-control px-4",
};

const ICON_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "w-8 min-w-8 px-0",
  md: "w-9 min-w-9 px-0",
};

/** Compact action button with primary, secondary and ghost variants. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "secondary", size = "md", iconOnly = false, type = "button", whileTap, transition, ...rest },
  ref,
) {
  const reduced = useReducedMotion();
  const popupTrigger = Boolean(rest["aria-haspopup"]) || rest["aria-expanded"] !== undefined;
  const tap = whileTap ?? (reduced || popupTrigger ? undefined : { scale: 0.97 });
  return (
    <motion.button
      ref={ref}
      type={type}
      whileTap={tap}
      transition={transition ?? pickTransition(reduced, motionTokens.spring.snappy, motionTokens.reduced.instant)}
      className={cn(
        "inline-flex flex-none cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap border font-sans text-sm font-medium leading-none tracking-[-0.01em] outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        iconOnly && ICON_SIZE_CLASSES[size],
        className,
      )}
      {...rest}
    />
  );
});
