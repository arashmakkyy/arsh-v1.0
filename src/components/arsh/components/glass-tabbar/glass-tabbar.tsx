import { motion, useTransform } from "motion/react";
import { useCallback, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { GlassMaterial, TabBadge, TabButton } from "./parts";
import type { GlassTabBarProps } from "./types";
import { useGlassTabBar } from "./use-glass-tabbar";

/**
 * A floating Liquid Glass tab bar. The bar refracts what scrolls under
 * it, and the selected tab sits under a glass lens that glides, lifts,
 * and magnifies as it moves and can be dragged across the tabs. An
 * optional round action bubble sits beside it, and the bar shrinks to
 * a compact pill of icons on scroll down.
 *
 * Position it with `className` (usually fixed or absolute at the
 * bottom); the component centers itself and only the glass surfaces
 * take pointer events.
 */
export function GlassTabBar({
  items,
  value,
  defaultValue,
  onValueChange,
  action,
  compact,
  defaultCompact = false,
  onCompactChange,
  scrollRef,
  collapseOnScroll = true,
  label = "Tabs",
  className,
  style,
}: GlassTabBarProps) {
  const [internalValue, setInternalValue] = useState(
    () => defaultValue ?? items[0]?.value ?? action?.value,
  );
  const current = value ?? internalValue;
  const selectedIndex = items.findIndex((item) => item.value === current);
  const actionSelected = action !== undefined && current === action.value;
  const total = items.length + (action ? 1 : 0);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const growOnClickRef = useRef(false);

  const select = useCallback(
    (next: string) => {
      if (value === undefined) setInternalValue(next);
      if (next !== current) onValueChange?.(next);
    },
    [value, current, onValueChange],
  );
  const selectIndex = useCallback(
    (index: number) => {
      const item = items[index];
      if (item) select(item.value);
    },
    [items, select],
  );

  const tabBar = useGlassTabBar({
    count: items.length,
    hasAction: action !== undefined,
    selectedIndex,
    actionSelected,
    compact,
    defaultCompact,
    onCompactChange,
    collapseOnScroll,
    scrollRef,
    onSelectIndex: selectIndex,
  });

  const barWidth = useTransform(tabBar.slot, (s) => s * items.length + 8);
  const lensHeight = useTransform(tabBar.barHeight, (h) => h - 8);
  const bubbleLensSize = useTransform(tabBar.bubbleSize, (s) => s - 8);
  const bubbleColor = useTransform(
    tabBar.bubbleActive,
    (a) => `color-mix(in oklab, var(--gt-accent) ${Math.round(a * 100)}%, var(--gt-ink))`,
  );

  const focusAndSelect = (index: number) => {
    const wrapped = ((index % total) + total) % total;
    if (action && wrapped === items.length) select(action.value);
    else selectIndex(wrapped);
    buttonRefs.current[wrapped]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const rtl =
      tabBar.rootRef.current !== null &&
      getComputedStyle(tabBar.rootRef.current).direction === "rtl";
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        focusAndSelect(index + (rtl ? -1 : 1));
        break;
      case "ArrowLeft":
        event.preventDefault();
        focusAndSelect(index + (rtl ? 1 : -1));
        break;
      case "Home":
        event.preventDefault();
        focusAndSelect(0);
        break;
      case "End":
        event.preventDefault();
        focusAndSelect(total - 1);
        break;
      case "Enter":
      case " ":
        // Selecting from the keyboard also grows a compact bar.
        growOnClickRef.current = true;
        break;
    }
  };

  const handleClick = (next: string) => {
    if (tabBar.suppressClickRef.current) {
      tabBar.suppressClickRef.current = false;
      return;
    }
    if (growOnClickRef.current) {
      growOnClickRef.current = false;
      tabBar.requestCompact(false);
    }
    select(next);
  };

  const rovingIndex = actionSelected ? items.length : Math.max(0, selectedIndex);
  const actionBadge =
    action && action.badge !== undefined && action.badge !== 0 && action.badge !== ""
      ? action.badge
      : undefined;

  return (
    <nav
      ref={tabBar.rootRef}
      aria-label={label}
      style={style}
      className={[
        "pointer-events-none font-sans",
        "[--gt-ink:color-mix(in_oklab,var(--foreground)_88%,transparent)]",
        "dark:[--gt-ink:color-mix(in_oklab,var(--foreground)_90%,transparent)]",
        "[--gt-accent:var(--accent)]",
        "dark:[--gt-accent:oklch(from_var(--accent)_calc(max(l,min(l+0.17,0.72)))_c_h)]",
        "[--gt-badge:var(--accent)]",
        "dark:[--gt-badge:oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]",
        "[--gt-lens:color-mix(in_oklab,var(--gt-accent)_9%,var(--surface))]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div role="tablist" aria-label={label} className="flex items-end justify-center gap-[10px]">
        <motion.div
          style={{ width: barWidth, height: tabBar.barHeight }}
          className="pointer-events-auto relative flex shrink-0 touch-pan-y rounded-full px-1"
        >
          <GlassMaterial />
          <motion.span
            aria-hidden="true"
            style={{
              width: tabBar.slot,
              height: lensHeight,
              x: tabBar.lensX,
              scaleX: tabBar.lensScaleX,
              scaleY: tabBar.lensScaleY,
              opacity: tabBar.lensOpacity,
            }}
            className="absolute top-1 start-1 rounded-full bg-[var(--gt-lens)] shadow-[inset_0_0_0_0.5px_oklch(100%_0_0/0.45)] dark:shadow-[inset_0_0_0_0.5px_oklch(100%_0_0/0.1)]"
          />
          {items.map((item, index) => (
            <TabButton
              key={item.value}
              item={item}
              index={index}
              selected={index === selectedIndex}
              tabIndex={index === rovingIndex ? 0 : -1}
              buttonRef={(el) => {
                buttonRefs.current[index] = el;
              }}
              slot={tabBar.slot}
              barHeight={tabBar.barHeight}
              iconY={tabBar.iconY}
              labelOpacity={tabBar.labelOpacity}
              labelScale={tabBar.labelScale}
              labelY={tabBar.labelY}
              lensPos={tabBar.lensPos}
              lift={tabBar.lift}
              barActive={tabBar.lensOpacity}
              onClick={() => handleClick(item.value)}
              onKeyDown={(event) => onKeyDown(event, index)}
              pointerHandlers={tabBar.tabPointerHandlers(index)}
            />
          ))}
        </motion.div>

        {action ? (
          <motion.div
            style={{ width: tabBar.bubbleSize, height: tabBar.bubbleSize }}
            className="pointer-events-auto relative shrink-0 touch-pan-y rounded-full"
          >
            <GlassMaterial />
            <motion.span
              aria-hidden="true"
              style={{
                width: bubbleLensSize,
                height: bubbleLensSize,
                scale: tabBar.bubbleLensScale,
                opacity: tabBar.bubbleActive,
              }}
              className="absolute top-1 start-1 rounded-full bg-[var(--gt-lens)] shadow-[inset_0_0_0_0.5px_oklch(100%_0_0/0.45)] dark:shadow-[inset_0_0_0_0.5px_oklch(100%_0_0/0.1)]"
            />
            <motion.button
              ref={(el) => {
                buttonRefs.current[items.length] = el;
              }}
              type="button"
              role="tab"
              aria-selected={actionSelected}
              aria-label={action.label}
              tabIndex={rovingIndex === items.length ? 0 : -1}
              onClick={() => handleClick(action.value)}
              onKeyDown={(event) => onKeyDown(event, items.length)}
              style={{ color: bubbleColor }}
              className="absolute inset-0 z-10 flex cursor-pointer touch-pan-y items-center justify-center rounded-full outline-none select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span aria-hidden="true" className="block [&_svg]:block [&_svg]:size-[22px]">
                {action.icon}
              </span>
              {actionBadge !== undefined ? <TabBadge badge={actionBadge} /> : null}
            </motion.button>
          </motion.div>
        ) : null}
      </div>
    </nav>
  );
}
