"use client";

import { useEffect, useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import { gooeyGeometry, type GooeyMenuProps } from "./types";
import { useGooeyMenu } from "./use-gooey-menu";
import { GooBlob, GooItem } from "./parts";

export type { GooeyMenuItem, GooeyMenuProps } from "./types";

export function GooeyMenu({
  items,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  direction = "up",
  labelSide = "start",
  label = "Create",
  icon,
  size = 56,
  gap = 14,
  className,
  style,
}: GooeyMenuProps) {
  const [rtl, setRtl] = useState(false);
  const reduced = useReducedMotion() ?? false;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const filterId = `goo-${uid}`;
  const menuId = `goo-menu-${uid}`;
  const geometry = gooeyGeometry(items.length, size, gap, direction, rtl);
  const menu = useGooeyMenu({
    items,
    openProp,
    defaultOpen,
    onOpenChange,
    geometry,
    rtl,
  });
  const { open } = menu;

  useEffect(() => {
    const el = menu.rootRef.current;
    if (el) setRtl(getComputedStyle(el).direction === "rtl");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shared = (i: number, item: (typeof items)[number]) => ({
    item,
    index: i,
    count: items.length,
    open,
    active: menu.active === i,
    reduced,
    geometry,
  });

  return (
    <div
      ref={menu.rootRef}
      className={`shrink-0 [--goo-color:var(--accent)] [--goo-ink:var(--control-thumb)] dark:[--goo-color:oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] ${className ?? ""}`}
      style={{ width: size, height: size, ...style }}
    >
      <div className="relative size-full">
      <svg aria-hidden="true" className="absolute size-0">
        <defs>
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" result="shape" />
            <feDropShadow
              in="shape"
              dx="0"
              dy={size / 9}
              stdDeviation="8"
              floodColor="black"
              floodOpacity="0.16"
            />
          </filter>
        </defs>
      </svg>

      {/* Liquid layer: plain circles merged by the goo filter. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2"
        style={{
          left: "50%",
          width: geometry.reach * 2,
          height: geometry.reach * 2,
          translate: "-50% -50%",
          filter: reduced ? undefined : `url(#${filterId})`,
        }}
      >
        {items.map((item, i) => (
          <GooBlob key={i} {...shared(i, item)} />
        ))}
        <span
          className="absolute top-1/2 block rounded-full"
          style={{
            width: size,
            height: size,
            left: "50%",
            marginTop: -size / 2,
            marginLeft: -size / 2,
            background: "var(--goo-color)",
          }}
        />
      </div>

      {/* Crisp layer: real buttons, icons and labels above the liquid. */}
      <div
        role="menu"
        id={menuId}
        aria-label={label}
        inert={!open}
        className="absolute inset-0"
      >
        {items.map((item, i) => (
          <GooItem
            key={i}
            {...shared(i, item)}
            labelSide={labelSide}
            buttonRef={(el) => {
              menu.itemRefs.current[i] = el;
            }}
            onActivate={menu.setActive}
            onKeyDown={menu.onItemKey}
            onSelect={() => menu.select(item)}
          />
        ))}
      </div>

      <button
        ref={menu.triggerRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full text-[var(--goo-ink)] transition-colors duration-150 outline-none hover:bg-foreground/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:bg-foreground/12 [&_svg]:size-5"
        onKeyDown={menu.onTriggerKey}
        onClick={(e) => {
          const next = !open;
          menu.setOpen(next);
          if (next && e.detail === 0) {
            requestAnimationFrame(() => menu.focusItem(0));
          }
        }}
      >
        <motion.span
          aria-hidden="true"
          className="flex items-center justify-center"
          initial={false}
          animate={{ rotate: open ? 45 : 0 }}
          transition={
            reduced
              ? { duration: 0 }
              : { type: "spring", stiffness: 380, damping: 26 }
          }
        >
          {icon ?? <Plus />}
        </motion.span>
      </button>
      </div>
    </div>
  );
}
