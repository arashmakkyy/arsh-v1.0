import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "./cn";
import { ACCENT_TEXT, FOCUS, MUTED, NAV_INK } from "./controls";
import { SettingIcon, type SettingIconName } from "./icons";
import { motionTokens, pickTransition } from "./motion";

interface SelectProps {
  id: string;
  label: string;
  icon: SettingIconName;
  options: string[];
  value: string;
  describedBy?: string;
  onChange: (next: string) => void;
  controlRef?: (el: HTMLButtonElement | null) => void;
}

export function SettingSelect({ id, label, icon, options, value, describedBy, onChange, controlRef }: SelectProps) {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open ]);

  const toggle = () => {
    if (!open) {
      const rect = triggerRef.current?.getBoundingClientRect();
      const frame = triggerRef.current?.closest("[data-sc-frame]")?.getBoundingClientRect();
      setUp(Boolean(rect && frame && rect.bottom + options.length * 36 + 20 > frame.bottom));
      setActive(Math.max(0, options.indexOf(value)));
    }
    setOpen(!open);
  };
  const pick = (option: string) => {
    onChange(option);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div ref={wrapRef} className="relative w-[220px] max-w-full shrink-0 @max-[480px]:w-full">
      <button
        ref={(el) => { triggerRef.current = el; controlRef?.(el); }}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        aria-describedby={describedBy}
        onClick={toggle}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); toggle(); }
          if (open && e.key === "Escape") { e.preventDefault(); setOpen(false); }
          if (open && e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(options.length - 1, a + 1)); }
          if (open && e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
          if (open && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(options[active]!); }
        }}
        className={cn(
          "flex h-8 w-full cursor-pointer items-center gap-2 rounded-[14px] border bg-background px-[10px] text-[13px] leading-[18.85px] transition-colors duration-150",
          open
            ? "border-[color:var(--accent)] dark:border-[color:color-mix(in_oklab,var(--accent)_62%,white)]"
            : "border-[color:color-mix(in_oklab,var(--foreground)_14%,var(--surface))] hover:border-[color:color-mix(in_oklab,var(--foreground)_22%,var(--surface))]",
          FOCUS,
        )}
      >
        <SettingIcon name={icon} className={cn("size-4 shrink-0", NAV_INK)} />
        <span className="min-w-0 flex-1 truncate text-start"><bdi dir="auto">{value}</bdi></span>
        <SettingIcon
          name="chevron"
          className={cn("size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none", MUTED, open && "rotate-180")}
        />
      </button>
      {open && (
        <motion.div
          role="listbox"
          aria-label={label}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: up ? 4 : -4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={pickTransition(reduced, motionTokens.spring.snappy)}
          className={cn(
            "absolute start-0 z-30 w-full rounded-[20px] border border-border bg-surface p-1.5 dark:bg-surface-raised",
            "shadow-[0_8px_24px_-8px_color-mix(in_oklab,var(--foreground)_10%,transparent),0_1px_3px_color-mix(in_oklab,var(--foreground)_4%,transparent)]",
            up ? "bottom-[calc(100%+6px)] origin-bottom" : "top-[calc(100%+6px)] origin-top",
          )}
        >
          {options.map((option, index) => {
            const selected = option === value;
            return (
              <div
                key={option}
                role="option"
                aria-selected={selected}
                onPointerEnter={() => setActive(index)}
                onClick={() => pick(option)}
                className={cn(
                  "flex h-9 cursor-pointer items-center gap-2 rounded-[13px] ps-[11px] pe-[10px] text-[13px] leading-[18.85px]",
                  selected
                    ? "bg-[color:color-mix(in_oklab,var(--accent)_16%,var(--surface))] dark:bg-[color:color-mix(in_oklab,var(--accent)_28%,var(--background))]"
                    : index === active && "bg-[color:color-mix(in_oklab,var(--foreground)_4%,var(--surface))]",
                )}
              >
                <SettingIcon name={icon} className={cn("size-4 shrink-0", NAV_INK)} />
                <span className="min-w-0 flex-1 truncate"><bdi dir="auto">{option}</bdi></span>
                {selected && <Check size={16} strokeWidth={1.5} className={cn("shrink-0", ACCENT_TEXT)} aria-hidden="true" />}
              </div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}

