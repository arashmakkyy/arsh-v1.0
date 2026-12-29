import { motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { GlassSegmentedProps } from "./types";
import { useLiquidDrop } from "./use-liquid-drop";

const SIZES = {
  sm: { root: "h-9 p-[3px]", segment: "h-7 px-2.5 text-[12.5px]", restHeight: 28, radius: 14 },
  md: { root: "h-11 p-1", segment: "h-[34px] px-2 text-[13px]", restHeight: 34, radius: 17 },
} as const;

/**
 * A glass segmented control with a liquid indicator: the leading edge
 * races ahead and the trailing edge catches up, so the drop stretches
 * and thins between segments. Drag the selected segment to slide it.
 */
export function GlassSegmented({
  options,
  label,
  value,
  defaultValue,
  onValueChange,
  size = "md",
  fullWidth = false,
  className,
  style,
}: GlassSegmentedProps) {
  const firstEnabled = options.find((o) => !o.disabled)?.value;
  const [internal, setInternal] = useState(defaultValue ?? firstEnabled);
  const current = value ?? internal;
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === current),
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const segmentRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dims = SIZES[size];

  const pick = useCallback(
    (index: number, focus = false) => {
      const option = options[index];
      if (!option || option.disabled) return;
      if (value === undefined) setInternal(option.value);
      if (option.value !== current) onValueChange?.(option.value);
      if (focus) segmentRefs.current[index]?.focus();
    },
    [options, value, current, onValueChange],
  );

  const drop = useLiquidDrop(
    rootRef,
    segmentRefs,
    selectedIndex,
    options.map((o) => !o.disabled),
    dims.restHeight,
    (index) => pick(index),
  );

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const rtl = rootRef.current?.closest("[dir]")?.getAttribute("dir") === "rtl";
    const step = (dir: number) => {
      let next = index;
      for (let i = 0; i < options.length; i++) {
        next = (next + dir + options.length) % options.length;
        if (!options[next]?.disabled) break;
      }
      pick(next, true);
    };
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        step(rtl ? -1 : 1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        step(rtl ? 1 : -1);
        break;
      case "ArrowDown":
        event.preventDefault();
        step(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        step(-1);
        break;
      case "Home": {
        event.preventDefault();
        const first = options.findIndex((o) => !o.disabled);
        if (first >= 0) pick(first, true);
        break;
      }
      case "End": {
        event.preventDefault();
        for (let i = options.length - 1; i >= 0; i--) {
          if (!options[i]?.disabled) {
            pick(i, true);
            break;
          }
        }
        break;
      }
    }
  };

  return (
    <div
      ref={rootRef}
      role="radiogroup"
      aria-label={label}
      style={style}
      className={[
        "relative flex touch-pan-y rounded-full border select-none",
        "border-[color-mix(in_oklab,var(--foreground)_10%,transparent)]",
        "bg-[color-mix(in_oklab,var(--surface)_78%,transparent)]",
        "shadow-[inset_0_1px_0_color-mix(in_oklab,var(--control-thumb)_50%,transparent),0_1px_2px_oklch(0%_0_0/0.06),0_10px_28px_-10px_oklch(0%_0_0/0.24)]",
        "dark:shadow-[inset_0_1px_0_oklch(100%_0_0/0.12),0_1px_2px_oklch(0%_0_0/0.3),0_12px_32px_-10px_oklch(0%_0_0/0.55)]",
        "backdrop-blur-2xl backdrop-saturate-[1.7]",
        "[--gs-fill:var(--accent)] dark:[--gs-fill:oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]",
        dims.root,
        fullWidth ? "w-full" : "w-fit",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible [filter:drop-shadow(0_1px_1px_oklch(0%_0_0/0.08))_drop-shadow(0_4px_10px_oklch(0%_0_0/0.12))]"
      >
        <motion.rect
          x={drop.left}
          y={drop.y}
          width={drop.width}
          height={drop.height}
          rx={dims.radius}
          style={{ fill: "var(--gs-fill)" }}
        />
        <motion.rect
          x={drop.left}
          y={drop.y}
          width={drop.width}
          height={drop.height}
          rx={dims.radius}
          transform="translate(0 0.5)"
          className="fill-none stroke-[color-mix(in_oklab,var(--control-thumb)_90%,transparent)] opacity-90"
          strokeWidth={1}
        />
      </svg>
      {options.map((option, index) => {
        const selected = index === selectedIndex;
        return (
          <button
            key={option.value}
            ref={(el) => {
              segmentRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={option.disabled}
            tabIndex={selected ? 0 : -1}
            onClick={() => {
              if (drop.suppressClick.current) {
                drop.suppressClick.current = false;
                return;
              }
              pick(index);
            }}
            onKeyDown={(event) => onKeyDown(event, index)}
            onPointerDown={(event) => drop.handlers.onPointerDown(event, index)}
            onPointerMove={drop.handlers.onPointerMove}
            onPointerUp={drop.handlers.onPointerUp}
            onPointerCancel={drop.handlers.onPointerCancel}
            className={[
              "relative z-10 flex items-center justify-center gap-1.5 rounded-full",
              "leading-[1.45] font-medium tracking-[-0.005em] whitespace-nowrap",
              "transition-colors duration-150 ease-out outline-none",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              dims.segment,
              fullWidth ? "flex-1" : "",
              selected
                ? `text-control-thumb ${drop.dragging ? "cursor-grabbing" : "cursor-grab"}`
                : "cursor-pointer text-secondary hover:text-foreground",
              option.disabled ? "cursor-not-allowed opacity-40 hover:text-secondary" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {option.icon}
            <bdi>{option.label}</bdi>
            {option.badge !== undefined ? (
              <span
                className="text-[11px] leading-none font-semibold tabular-nums"
                style={{ color: selected ? "var(--control-thumb)" : "var(--gs-fill)" }}
              >
                {option.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
