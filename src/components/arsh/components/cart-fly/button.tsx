import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Plus } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { useCartFly } from "./context";
import type { CartFlyButtonProps } from "./types";

export function CartFlyButton({
  name,
  image,
  sourceRef,
  quantity = 1,
  label = "Add to cart",
  addedLabel = "Added",
  confirmFor = 1600,
  variant = "primary",
  onAdd,
  disabled = false,
  className,
  style,
}: CartFlyButtonProps) {
  const ctx = useCartFly();
  const reduced = useReducedMotion();
  const btnRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [added, setAdded] = useState(false);
  const [tickKey, setTickKey] = useState(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const press = () => {
    if (disabled) return;
    const btn = btnRef.current;
    let source: HTMLElement | null = sourceRef?.current ?? null;
    if (!source && btn) {
      const item = btn.closest("[data-cart-fly-item]");
      source = item?.querySelector<HTMLElement>("[data-cart-fly-source]") ?? btn;
    }
    let img = image;
    if (!img && source) {
      const imgEl = source.tagName === "IMG" ? (source as HTMLImageElement) : source.querySelector("img");
      img = imgEl?.currentSrc || imgEl?.src || undefined;
    }
    ctx.add({ name, image: img, source, quantity, buttonEl: btn });
    onAdd?.();
    setAdded(true);
    setTickKey((k) => k + 1);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), confirmFor);
  };

  const face = (isAdded: boolean) => (
    <motion.span
      aria-hidden="true"
      className="col-start-1 row-start-1 flex items-center justify-center gap-2"
      initial={false}
      animate={
        reduced
          ? { opacity: added === isAdded ? 1 : 0 }
          : {
              opacity: added === isAdded ? 1 : 0,
              y: added === isAdded ? 0 : isAdded ? 5 : -5,
              filter: added === isAdded ? "blur(0px)" : "blur(3px)",
            }
      }
      transition={pickTransition(reduced, { duration: 0.22, ease: motionTokens.ease.enter })}
    >
      {isAdded ? (
        <motion.span
          key={tickKey}
          className="flex"
          initial={reduced ? false : { scale: 0.5, rotate: -24, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={motionTokens.spring.snappy}
        >
          <Check size={16} strokeWidth={1.5} />
        </motion.span>
      ) : (
        <Plus size={16} strokeWidth={1.5} />
      )}
      <span>{isAdded ? addedLabel : label}</span>
    </motion.span>
  );

  const variantClasses =
    variant === "primary"
      ? "bg-[var(--accent)] text-[var(--accent-foreground)] hover:bg-[var(--accent-strong)] border border-transparent"
      : `border border-[var(--border)] text-[var(--foreground)] ${
          added ? "bg-[var(--surface-muted)]" : "bg-[var(--surface)] hover:bg-[var(--surface-muted)]"
        }`;

  return (
    <motion.button
      ref={btnRef}
      type="button"
      disabled={disabled}
      aria-label={name ? `${label}, ${name}` : label}
      onClick={press}
      whileTap={reduced || disabled ? undefined : { scale: 0.965 }}
      transition={motionTokens.spring.snappy}
      style={style}
      className={`inline-flex h-[38px] cursor-pointer items-center justify-center rounded-[14px] px-4 text-[13px] leading-[18.85px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses} ${className ?? ""}`}
    >
      <span className="grid">
        {face(false)}
        {face(true)}
      </span>
    </motion.button>
  );
}
