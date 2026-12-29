import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ShoppingBag, Tag, Truck, X } from "lucide-react";
import { RollingNumber } from "./counter";
import { FREE_SHIPPING, PROMO, money, type CartLine, type Labels, type Product } from "./data";
import { motionTokens, pickTransition } from "./motion";
import { CartRow, focusRing } from "./rows";

export interface Totals { subtotal: number; discount: number; shipping: number; total: number; count: number }
export type Phase = "cart" | "placing" | "placed";

interface DrawerProps {
  labels: Labels; lines: CartLine[]; products: Map<string, Product>; totals: Totals;
  phase: Phase; promoApplied: boolean; promoError: string | null;
  onClose: () => void; onSetQty: (id: string, qty: number) => void;
  onRemove: (id: string) => void; onApplyPromo: (code: string) => void;
  onRemovePromo: () => void; onCheckout: () => void; closeRef: RefObject<HTMLButtonElement | null>;
}

export function CartDrawerPanel(props: DrawerProps) {
  const { labels, lines, products, totals, phase } = props;
  const reduced = useReducedMotion();
  const [code, setCode] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const placed = phase === "placed";
  const placing = phase === "placing";
  const unlocked = totals.subtotal >= FREE_SHIPPING;
  const progress = Math.min(1, totals.subtotal / FREE_SHIPPING);

  useEffect(() => { if (props.promoError) inputRef.current?.focus(); }, [props.promoError]);

  const submitPromo = (e: FormEvent) => { e.preventDefault(); props.onApplyPromo(code.trim()); };

  return (
    <motion.aside
      role="dialog" aria-modal="true" aria-label={placed ? labels.orderPlaced : labels.yourCart}
      initial={reduced ? { opacity: 0 } : { x: 440, opacity: 0.6 }}
      animate={{ x: 0, opacity: 1 }}
      exit={reduced ? { opacity: 0 } : { x: 440, opacity: 0.6 }}
      transition={pickTransition(reduced, { type: "spring", stiffness: 320, damping: 36, mass: 1 })}
      className="absolute top-2 bottom-2 z-20 flex w-[min(400px,calc(100%-16px))] flex-col overflow-hidden rounded-[16px] border border-border bg-surface shadow-[0_16px_36px_-10px_oklch(0%_0_0/0.16),0_2px_8px_oklch(0%_0_0/0.05)] [right:8px] @max-[380px]:inset-1 @max-[380px]:w-auto @max-[380px]:rounded-[20px]"
    >
      <header className="flex items-center gap-2 pt-3.5 ps-5 pe-3 pb-2.5">
        <h3 className="font-display text-[15px] leading-[16px] font-medium">{placed ? labels.orderPlaced : labels.yourCart}</h3>
        {!placed && (
          <span className="flex items-baseline gap-1 text-[13px] text-muted">
            <RollingNumber value={totals.count} />
            <span>{totals.count === 1 ? labels.item : labels.items}</span>
          </span>
        )}
        <button ref={props.closeRef} type="button" aria-label={labels.closeCart} onClick={props.onClose}
          className={`[margin-left:auto] flex size-8 cursor-pointer items-center justify-center rounded-full text-secondary transition-colors hover:bg-surface-muted ${focusRing}`}>
          <X className="size-4" />
        </button>
      </header>

      {placed ? (
        <>
          <div className="flex flex-1 flex-col items-center overflow-y-auto px-7 py-6 text-center">
            <motion.span layoutId="cart-checkout-disc"
              className="mt-[141px] flex size-16 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--success)_12%,var(--surface))] text-success @max-[380px]:mt-16">
              <motion.svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <motion.path d="M4 12.5 9.5 18 20 6.5" initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0 : 0.45, delay: reduced ? 0 : 0.15, ease: motionTokens.ease.enter }} />
              </motion.svg>
            </motion.span>
            <p className="mt-[18px] text-[15px] leading-[22px] font-medium">{labels.thanks}</p>
            <p className="mt-1.5 text-[13px] leading-[19px] text-secondary">{labels.demoOrder}</p>
            <dl className="mt-[22px] w-full max-w-[320px] border-t border-border-subtle pt-3 text-start text-[13px] leading-[19px]">
              {[[labels.itemsFact, String(totals.count)], [labels.paid, money(totals.total)], [labels.arrives, labels.arrivesValue]].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-3 py-[3px]">
                  <dt className="font-medium text-secondary">{k}</dt>
                  <dd dir={k === labels.arrives ? undefined : "ltr"} className="[unicode-bidi:isolate]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <footer className="border-t border-border-subtle px-4 pt-3 pb-4">
            <button type="button" onClick={props.onClose}
              className={`h-[42px] w-full cursor-pointer rounded-[14px] bg-surface-muted text-[13px] font-medium transition-colors hover:bg-border-subtle ${focusRing}`}>
              {labels.continueShopping}
            </button>
          </footer>
        </>
      ) : (
        <>
          <div inert={placing || undefined} className="flex min-h-0 flex-1 flex-col px-3 pb-3">
            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2.5 px-8 py-8 text-center">
                <ShoppingBag className="size-5 text-secondary" aria-hidden="true" />
                <p className="text-[13px] leading-[19px] text-secondary">{labels.empty}</p>
                <button type="button" onClick={props.onClose}
                  className={`h-8 cursor-pointer rounded-[13px] border border-border-subtle bg-background px-3.5 text-[13px] font-medium transition-colors hover:bg-surface-muted ${focusRing}`}>
                  {labels.keepBrowsing}
                </button>
              </div>
            ) : (
              <>
                <div className="mx-2 rounded-[8px] bg-surface-muted px-3.5 py-3">
                  <p className={`flex items-center gap-2 text-[13px] leading-[19px] ${unlocked ? "text-foreground" : "text-secondary"}`}>
                    <Truck className={`size-4 shrink-0 ${unlocked ? "text-success" : ""}`} aria-hidden="true" />
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span key={unlocked ? "unlocked" : "away"}
                        initial={reduced ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0, y: -4 }}
                        transition={pickTransition(reduced, { duration: 0.18 })}>
                        {unlocked ? labels.freeShippingUnlocked : labels.awayFromFreeShipping(money(FREE_SHIPPING - totals.subtotal))}
                      </motion.span>
                    </AnimatePresence>
                  </p>
                  <div role="progressbar" aria-valuemin={0} aria-valuemax={FREE_SHIPPING} aria-valuenow={Math.min(totals.subtotal, FREE_SHIPPING)}
                    aria-label={labels.freeShippingUnlocked} dir="ltr"
                    className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/8">
                    <motion.span className={`block h-full rounded-full ${unlocked ? "bg-success" : "bg-accent"}`}
                      initial={false} animate={{ width: `${progress * 100}%` }}
                      transition={pickTransition(reduced, motionTokens.spring.smooth)} />
                  </div>
                </div>
                <ul className="mt-3 min-h-0 flex-1 overflow-y-auto">
                  <AnimatePresence initial={false}>
                    {lines.map((line) => {
                      const product = products.get(line.id);
                      return product ? <CartRow key={line.id} line={line} product={product} labels={labels} disabled={placing}
                        onSetQty={props.onSetQty} onRemove={props.onRemove} /> : null;
                    })}
                  </AnimatePresence>
                </ul>
              </>
            )}
          </div>

          <footer inert={placing || undefined} className="border-t border-border-subtle px-4 pt-3 pb-4">
            {lines.length > 0 && (
              <div className="pb-3.5">
                {props.promoApplied ? (
                  <div className="flex h-11 items-center gap-2 rounded-[8px] border border-[color-mix(in_oklab,var(--success)_28%,var(--surface))] bg-[color-mix(in_oklab,var(--success)_8%,var(--surface))] ps-3 pe-1.5 text-xs font-medium text-success">
                    <Tag className="size-3.5 shrink-0" aria-hidden="true" />
                    <span><strong className="font-medium">{PROMO.code}</strong> {labels.promoOff}</span>
                    <button type="button" onClick={props.onRemovePromo}
                      className={`ms-auto h-8 cursor-pointer rounded-[10px] px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-surface/70 ${focusRing}`}>
                      {labels.remove}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={submitPromo} noValidate>
                    <div className={`flex h-11 items-center rounded-[8px] border bg-background ps-3.5 pe-1 ${props.promoError ? "border-danger/60" : "border-border"}`}>
                      <input ref={inputRef} value={code} onChange={(e) => setCode(e.target.value)}
                        placeholder={labels.promoCode} aria-label={labels.promoCode}
                        aria-invalid={props.promoError ? true : undefined}
                        className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted" />
                      <button type="submit"
                        className={`h-9 shrink-0 cursor-pointer rounded-full bg-accent px-4 text-[13px] font-medium text-accent-foreground transition-opacity hover:opacity-90 ${focusRing}`}>
                        {labels.apply}
                      </button>
                    </div>
                    <p className={`ps-0.5 pt-1.5 text-xs leading-[17px] ${props.promoError ? "text-danger" : "text-muted"}`}>
                      {props.promoError ?? labels.promoHint}
                    </p>
                  </form>
                )}
                <dl className="mt-3 text-[13px] leading-[19px]">
                  <div className="flex items-baseline justify-between gap-3 py-0.5">
                    <dt className="font-medium text-secondary">{labels.subtotal}</dt>
                    <dd><RollingNumber value={totals.subtotal} prefix="$" /></dd>
                  </div>
                  <AnimatePresence initial={false}>
                    {totals.discount > 0 && (
                      <motion.div key="discount" initial={reduced ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={reduced ? undefined : { opacity: 0, height: 0 }}
                        className="flex items-baseline justify-between gap-3 overflow-hidden py-0.5">
                        <dt className="font-medium text-secondary">{labels.discount}</dt>
                        <dd className="flex items-baseline text-success"><span aria-hidden="true">−</span><RollingNumber value={totals.discount} prefix="$" /></dd>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div className="flex items-baseline justify-between gap-3 py-0.5">
                    <dt className="font-medium text-secondary">{labels.shipping}</dt>
                    <dd>{totals.shipping === 0 ? labels.free : <RollingNumber value={totals.shipping} prefix="$" />}</dd>
                  </div>
                  <div className="mt-1.5 flex items-baseline justify-between gap-3 border-t border-border-subtle pt-2 text-sm leading-5 font-medium">
                    <dt>{labels.total}</dt>
                    <dd><RollingNumber value={totals.total} prefix="$" /></dd>
                  </div>
                </dl>
              </div>
            )}
            <motion.button type="button" layoutId="cart-checkout-disc" disabled={placing} onClick={props.onCheckout}
              aria-label={`${labels.demoCheckout} ${money(totals.total)}`}
              className={`flex h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-[14px] bg-accent px-[18px] text-[13px] font-medium text-accent-foreground transition-opacity hover:opacity-92 disabled:cursor-wait ${focusRing}`}>
              {placing ? (
                <><motion.span aria-hidden="true" className="size-3.5 rounded-full border-2 border-current border-t-transparent"
                  animate={reduced ? undefined : { rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: "linear" }} />{labels.placing}</>
              ) : (
                <>{labels.demoCheckout}<RollingNumber value={totals.total} prefix="$" /></>
              )}
            </motion.button>
          </footer>
        </>
      )}
    </motion.aside>
  );
}
