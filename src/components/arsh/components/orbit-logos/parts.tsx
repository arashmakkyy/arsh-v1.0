import { motion } from "motion/react";
import { Check } from "lucide-react";
import type { OrbitLogo } from "./types";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

export function LogoMark({ logo, size }: { logo: OrbitLogo; size: number }) {
  if (typeof logo.icon !== "string") {
    return (
      <span className="grid shrink-0 place-items-center" style={{ width: size, height: size }} aria-hidden>
        {logo.icon}
      </span>
    );
  }
  if (/^(https?:|\/|data:)/.test(logo.icon)) {
    return <img src={logo.icon} alt="" width={size} height={size} className="shrink-0 object-contain" draggable={false} />;
  }
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className="shrink-0"
      style={logo.color ? { color: logo.color } : undefined}
      aria-hidden
    >
      <path d={logo.icon} fill="currentColor" />
    </svg>
  );
}

interface ChipProps {
  logo: OrbitLogo;
  index: number;
  selected: boolean;
  dimmed: boolean;
  connected: boolean;
  tabbable: boolean;
  reduced: boolean;
  register: (el: HTMLButtonElement | null) => void;
  onPick: (index: number) => void;
  onFocus: (index: number) => void;
  onKey: (event: React.KeyboardEvent, index: number) => void;
}

export function LogoChip(p: ChipProps) {
  const { logo } = p;
  const name = [logo.name, logo.category, p.connected ? "connected" : null].filter(Boolean).join(", ");
  return (
    <button
      ref={p.register}
      type="button"
      aria-label={name}
      aria-pressed={p.selected}
      tabIndex={p.tabbable ? 0 : -1}
      onClick={() => p.onPick(p.index)}
      onFocus={() => p.onFocus(p.index)}
      onKeyDown={(e) => p.onKey(e, p.index)}
      style={{ left: 0 }}
      className="group absolute top-0 size-11 cursor-pointer rounded-full outline-none will-change-transform @min-[760px]:size-[54px]"
    >
      <span
        className={[
          "relative grid size-full place-items-center rounded-full border bg-surface text-foreground",
          "shadow-[0_1px_2px_oklch(0%_0_0/0.04),0_8px_18px_-6px_oklch(0%_0_0/0.1)]",
          "transition-[scale,opacity,filter,border-color,box-shadow] duration-300 ease-out",
          "group-hover:scale-105 group-focus-visible:scale-105",
          "group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-accent",
          p.selected
            ? "border-accent/60 shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.1),0_1px_3px_oklch(0%_0_0/0.035)] dark:border-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h/0.6)]"
            : "border-border group-hover:border-border-strong",
          p.dimmed ? "scale-[0.87] opacity-35 grayscale" : "",
        ].join(" ")}
      >
        <span className="grid place-items-center [&_img]:size-[19px] [&_svg]:size-[19px] @min-[760px]:[&_img]:size-6 @min-[760px]:[&_svg]:size-6">
          <LogoMark logo={logo} size={24} />
        </span>
        {p.connected ? (
          <Check
            aria-hidden
            className="absolute -top-0.5 -end-0.5 size-3.5 text-success"
            strokeWidth={1.6}
          />
        ) : null}
      </span>
      <span
        aria-hidden
        style={{ left: "50%" }}
        className={[
          "pointer-events-none absolute -top-[30px] -translate-x-1/2 rounded-pill bg-foreground px-2.5 py-[3px]",
          "text-xs leading-[15.6px] font-medium whitespace-nowrap text-background",
          "opacity-0 transition-[opacity,translate] duration-150",
          "group-hover:opacity-100 group-focus-visible:opacity-100",
          "max-[759px]:hidden [@media(hover:none)]:hidden",
        ].join(" ")}
      >
        <bdi>{logo.name}</bdi>
      </span>
    </button>
  );
}

interface CategoryRowProps {
  categories: string[];
  category: string | null;
  allLabel: string;
  reduced: boolean;
  layoutId: string;
  onChoose: (category: string | null) => void;
}

export function CategoryRow(p: CategoryRowProps) {
  return (
    <div className="relative grid grid-cols-3 gap-1 @min-[760px]:flex @min-[760px]:flex-wrap @min-[760px]:justify-center">
      {[null, ...p.categories].map((cat) => {
        const active = p.category === cat;
        return (
          <button
            key={cat ?? "__all"}
            type="button"
            aria-pressed={active}
            onClick={() => p.onChoose(cat)}
            className={`relative h-11 cursor-pointer rounded-pill px-4 text-[13px] leading-[13px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent @min-[760px]:h-8 ${
              active
                ? "text-accent dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
                : "text-secondary hover:text-foreground"
            }`}
          >
            {active ? (
              <motion.span
                layoutId={p.layoutId}
                className="absolute inset-0 rounded-pill bg-accent/10 dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h/0.16)]"
                transition={pickTransition(p.reduced, motionTokens.spring.smooth)}
                aria-hidden
              />
            ) : null}
            <span className="relative"><bdi>{cat ?? p.allLabel}</bdi></span>
          </button>
        );
      })}
    </div>
  );
}
