import { useRef, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { Mark } from "./marks";

export interface TabItem {
  id: string;
  label: string;
}

/**
 * Roving-tabindex tab list with a sliding highlight pill.
 * Arrow keys move and select (RTL-mirrored); Home/End jump to the ends.
 */
export function TabList({
  items,
  value,
  onChange,
  label,
  variant,
  layoutId,
  panelId,
  idPrefix,
}: {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  variant: "framework" | "package";
  layoutId: string;
  panelId?: string;
  idPrefix: string;
}) {
  const reduced = useReducedMotion();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const isFramework = variant === "framework";

  const onKeyDown = (event: KeyboardEvent) => {
    const index = items.findIndex(item => item.id === value);
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    let next: number | null = null;
    if (event.key === "ArrowRight") next = index + (rtl ? -1 : 1);
    else if (event.key === "ArrowLeft") next = index + (rtl ? 1 : -1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    if (next === null) return;
    event.preventDefault();
    const wrapped = (next + items.length) % items.length;
    const target = items[wrapped];
    if (!target) return;
    onChange(target.id);
    refs.current[wrapped]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={
        isFramework
          ? "flex rounded-[14px] bg-surface-muted p-[3px]"
          : "flex items-center gap-0.5"
      }
    >
      {items.map((item, i) => {
        const selected = item.id === value;
        return (
          <button
            key={item.id}
            ref={el => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-${item.id}`}
            aria-selected={selected}
            aria-controls={panelId}
            aria-label={isFramework ? undefined : item.label}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={`relative flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              isFramework
                ? "h-[34px] flex-1 rounded-[11px] px-2 text-[13px] leading-5"
                : "h-7 rounded-lg px-2 text-xs leading-5"
            } ${selected ? "text-accent" : "text-secondary hover:text-foreground"}`}
          >
            {selected && (
              <motion.span
                layoutId={layoutId}
                transition={pickTransition(reduced, {
                  type: "spring",
                  visualDuration: 0.24,
                  bounce: 0,
                })}
                className={`absolute inset-0 ${
                  isFramework
                    ? "rounded-[11px] bg-surface shadow-[0_1px_2px_oklch(0%_0_0/0.06),0_0_0_0.5px_oklch(0%_0_0/0.04)]"
                    : "rounded-lg bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)]"
                }`}
              />
            )}
            <span
              className={`relative ${isFramework ? "[@container_(max-width:380px)]:hidden" : ""}`}
            >
              <Mark id={item.id} size={isFramework ? 16 : 14} />
            </span>
            <span
              className={`relative ${isFramework ? "" : "[@container_(max-width:460px)]:hidden"}`}
            >
              <bdi>{item.label}</bdi>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export const tabSpring = motionTokens.spring.responsive;
