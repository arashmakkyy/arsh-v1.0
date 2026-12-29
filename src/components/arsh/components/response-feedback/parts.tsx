import type { ReactElement, RefObject } from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { motion, useReducedMotion } from "motion/react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

export const ACCENT_TEXT =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.17, 0.72)) c h))";
export const ACCENT_BG =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.08, 0.63)) c h))";
const TINT = `color-mix(in oklab, ${ACCENT_TEXT} 10%, var(--surface))`;

export function Tip({
  label,
  portal,
  children,
}: {
  label: string;
  portal: RefObject<HTMLDivElement | null>;
  children: ReactElement;
}) {
  const reduced = useReducedMotion() ?? false;
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal container={portal.current ?? undefined}>
        <TooltipPrimitive.Content side="top" sideOffset={8} collisionPadding={10} className="z-50">
          <motion.span
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={pickTransition(reduced, motionTokens.spring.snappy)}
            className="block whitespace-nowrap rounded-[10px] border border-border bg-surface-raised px-2 py-1 text-xs font-medium leading-4 text-foreground shadow-raised"
          >
            {label}
          </motion.span>
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

export const iconBtnClass =
  "flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[13px] text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-50";

export function ThumbButton({
  kind,
  active,
  expanded,
  controls,
  disabled,
  label,
  onPress,
  buttonRef,
}: {
  kind: "up" | "down";
  active: boolean;
  expanded: boolean;
  controls?: string;
  disabled?: boolean;
  label: string;
  onPress: (fromKeyboard: boolean) => void;
  buttonRef: RefObject<HTMLButtonElement | null>;
}) {
  const Icon = kind === "up" ? ThumbsUp : ThumbsDown;
  return (
    <motion.button
      ref={buttonRef}
      type="button"
      aria-label={label}
      aria-pressed={active}
      aria-expanded={expanded || undefined}
      aria-controls={expanded ? controls : undefined}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.94 }}
      transition={motionTokens.spring.snappy}
      onClick={(e) => onPress(e.detail === 0)}
      className={`${iconBtnClass} ${active ? "hover:text-inherit" : ""}`}
      style={active ? { color: ACCENT_TEXT, background: TINT } : undefined}
    >
      <span className="relative block h-4 w-4">
        <Icon size={16} strokeWidth={1.5} className="absolute inset-0" />
        <motion.span
          aria-hidden
          initial={false}
          animate={{ opacity: active ? 1 : 0 }}
          transition={{ duration: 0.16 }}
          className="absolute inset-0"
        >
          <Icon size={16} strokeWidth={1.5} fill="currentColor" />
        </motion.span>
      </span>
    </motion.button>
  );
}

export function Chip({
  label,
  selected,
  onToggle,
  chipRef,
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
  chipRef?: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <button
      ref={chipRef}
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={`flex h-7 cursor-pointer items-center rounded-full border px-3 text-[12px] leading-[12px] outline-none transition-colors focus-visible:outline-2 focus-visible:outline-accent [@media(pointer:coarse)]:h-8 ${
        selected ? "" : "border-border bg-surface text-secondary hover:text-foreground"
      }`}
      style={
        selected
          ? { color: ACCENT_TEXT, background: TINT, borderColor: ACCENT_TEXT }
          : undefined
      }
    >
      {label}
    </button>
  );
}

