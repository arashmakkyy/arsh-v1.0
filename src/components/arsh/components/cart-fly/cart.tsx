import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { ShoppingBag } from "lucide-react";
import { motionTokens } from "../../lib/motion-tokens";
import { useCartFly } from "./context";
import type { CartFlyCartProps } from "./types";

function Odometer({ value }: { value: number }) {
  const digits = String(value).split("");
  return (
    <span aria-hidden="true" className="flex h-[18px] items-start overflow-hidden">
      {digits.map((d, i) => (
        <span key={`${digits.length - i}`} className="relative block h-[18px] w-[8px] shrink-0">
          <motion.span
            className="absolute start-0 top-0 flex flex-col"
            initial={false}
            animate={{ y: -Number(d) * 18 }}
            transition={motionTokens.spring.smooth}
          >
            {["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"].map((n) => (
              <span key={n} className="flex h-[18px] w-[8px] items-center justify-center">
                {n}
              </span>
            ))}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function CartFlyCart({ label, ariaLabel, icon, onClick, buttonProps, ref, className }: CartFlyCartProps) {
  const ctx = useCartFly();
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLSpanElement>(null);
  const y = useMotionValue(0);
  const scaleY = useMotionValue(1);
  const scaleX = useMotionValue(1);
  const rotate = useMotionValue(0);
  const badgeScale = useMotionValue(ctx.landed > 0 ? 1 : 0.4);
  const side = useRef(1);
  const firstBadge = useRef(ctx.landed === 0);

  useEffect(() => {
    ctx.registerCart(wrapRef.current, () => {
      if (reduced) return;
      side.current *= -1;
      // Impulses add to current offsets, so bursts stack instead of restarting.
      y.set(y.get() + 2.6);
      scaleY.set(Math.max(0.8, scaleY.get() - 0.15));
      scaleX.set(Math.min(1.14, scaleX.get() + 0.09));
      rotate.set(rotate.get() + side.current * 4);
      const spring = { type: "spring", stiffness: 340, damping: 13, mass: 0.7 } as const;
      animate(y, 0, spring);
      animate(scaleY, 1, spring);
      animate(scaleX, 1, spring);
      animate(rotate, 0, { ...spring, damping: 11 });
      badgeScale.set(Math.min(1.45, badgeScale.get() + 0.32));
      animate(badgeScale, 1, { type: "spring", stiffness: 420, damping: 14, mass: 0.6 });
    });
    return () => ctx.registerCart(null, null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useEffect(() => {
    if (ctx.landed > 0 && firstBadge.current) {
      firstBadge.current = false;
      if (reduced) badgeScale.set(1);
      else animate(badgeScale, 1, { type: "spring", stiffness: 420, damping: 15, mass: 0.6 });
    }
    if (ctx.landed === 0) firstBadge.current = true;
  }, [ctx.landed, reduced, badgeScale]);

  const name = ariaLabel ?? `Cart, ${ctx.countLabel(ctx.landed)}`;
  const digits = String(ctx.landed).length;
  const inner = (
    <span className="flex items-center gap-2">
      <span ref={wrapRef} data-cart-fly-icon="" className="relative block h-6 w-6 shrink-0">
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center"
          style={{ y, scaleX, scaleY, rotate, transformOrigin: "50% 92%" }}
        >
          {icon ?? <ShoppingBag size={20} strokeWidth={1.5} />}
        </motion.span>
        {ctx.landed > 0 && (
          <motion.span
            aria-hidden="true"
            className="absolute -top-[5px] flex h-[18px] items-center justify-center rounded-full bg-[var(--accent)] text-[12px] leading-[18px] font-medium text-[var(--accent-foreground)]"
            style={{
              insetInlineEnd: -9,
              scale: badgeScale,
              boxShadow: "0 0 0 2px var(--cart-fly-ring, var(--surface))",
            }}
            initial={false}
            animate={{ width: Math.max(18, digits * 8 + 8) }}
            transition={motionTokens.spring.smooth}
          >
            <Odometer value={ctx.landed} />
          </motion.span>
        )}
      </span>
      {label != null && <span>{label}</span>}
    </span>
  );
  const classes = `inline-flex h-8 items-center rounded-[13px] px-3 text-[13px] leading-[18.85px] font-medium text-[var(--text-secondary)] transition-colors ${className ?? ""}`;
  if (!onClick) {
    return (
      <span role="img" aria-label={name} className={classes}>
        {inner}
      </span>
    );
  }
  return (
    <button
      {...buttonProps}
      ref={ref}
      type="button"
      aria-label={name}
      onClick={onClick}
      className={`${classes} cursor-pointer hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]`}
    >
      {inner}
    </button>
  );
}
