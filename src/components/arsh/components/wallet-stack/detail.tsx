import { useEffect, useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { WalletStackCard } from "./types";

export function formatMoney(
  value: number,
  currency: string,
  locale: string,
  signed = false,
): string {
  const text = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(Math.abs(value));
  if (value < 0) return `−${text}`;
  return signed ? `+${text}` : text;
}

function useCountUp(target: number, active: boolean, reduced: boolean | null) {
  const [value, setValue] = useState(active ? 0 : target);
  useEffect(() => {
    if (!active) return;
    if (reduced) {
      setValue(target);
      return;
    }
    const controls = animate(0, target, {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: setValue,
    });
    return () => controls.stop();
  }, [active, reduced, target]);
  return value;
}

export function CardDetail({
  card,
  currency,
  locale,
  open,
}: {
  card: WalletStackCard | null;
  currency: string;
  locale: string;
  open: boolean;
}) {
  const reduced = useReducedMotion();
  const balance = useCountUp(card?.balance ?? 0, open, reduced);
  if (!card) return null;
  return (
    <motion.section
      aria-hidden={!open}
      inert={!open || undefined}
      className="pointer-events-none absolute inset-x-0 z-40"
      style={{ top: "calc(63.05cqw + 20px)" }}
      initial={false}
      animate={{ opacity: open ? 1 : 0, y: open ? 0 : 16 }}
      transition={pickTransition(reduced, motionTokens.spring.gentle)}
    >
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-[13px] leading-[19px] text-secondary">
          <bdi>{card.balanceLabel}</bdi>
        </span>
        <span dir="ltr" className="text-[18px] leading-5 tabular-nums text-foreground">
          {formatMoney(balance, currency, locale)}
        </span>
      </div>
      <ul className="mt-2 border-t" style={{ borderColor: "color-mix(in oklab, var(--foreground) 12%, transparent)" }}>
        {card.transactions.slice(0, 3).map((tx, i) => (
          <motion.li
            key={tx.id}
            className="flex h-10 items-center gap-3"
            initial={false}
            animate={{ opacity: open ? 1 : 0, y: open ? 0 : 8 }}
            transition={{
              ...pickTransition(reduced, motionTokens.spring.smooth),
              delay: open && !reduced ? 0.08 + i * 0.06 : 0,
            }}
          >
            <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-muted text-secondary">
              {tx.avatar ? (
                <img src={tx.avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                tx.icon ?? (
                  <span aria-hidden="true" className="text-xs font-medium">
                    {tx.merchant.slice(0, 1)}
                  </span>
                )
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] leading-[17px] text-foreground">
                <bdi>{tx.merchant}</bdi>
              </span>
              <span className="block truncate text-xs leading-4 text-muted">
                <bdi>{tx.detail}</bdi>
              </span>
            </span>
            <span
              dir="ltr"
              className="text-[13px] leading-[19px] tabular-nums"
              style={{
                color:
                  tx.amount > 0
                    ? "oklch(from var(--success) calc(max(l, min(l + 0.02, 0.56))) c h)"
                    : "var(--foreground)",
              }}
            >
              {formatMoney(tx.amount, currency, locale, true)}
            </span>
          </motion.li>
        ))}
      </ul>
    </motion.section>
  );
}
