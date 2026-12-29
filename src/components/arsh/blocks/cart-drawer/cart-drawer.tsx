import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Check, Plus, ShoppingBag } from "lucide-react";
import { RollingNumber } from "./counter";
import { DEFAULT_LABELS, FREE_SHIPPING, PRODUCTS, PROMO, SHIPPING, money, type CartLine, type Labels, type Product } from "./data";
import { CartDrawerPanel, type Phase, type Totals } from "./drawer";
import { motionTokens, pickTransition } from "./motion";
import { focusRing } from "./rows";

interface Flight { id: number; product: Product; from: { x: number; y: number; w: number; h: number }; to: { x: number; y: number } }

function FlyingPhoto({ flight, onLand }: { flight: Flight; onLand: (f: Flight) => void }) {
  const t = useMotionValue(0);
  const { from, to } = flight;
  const cx = (from.x + to.x) / 2;
  const cy = Math.min(from.y, to.y) - 90;
  const x = useTransform(t, (v) => (1 - v) * (1 - v) * from.x + 2 * (1 - v) * v * cx + v * v * (to.x - 18));
  const y = useTransform(t, (v) => (1 - v) * (1 - v) * from.y + 2 * (1 - v) * v * cy + v * v * (to.y - 18));
  const scale = useTransform(t, [0, 1], [1, 36 / from.w]);
  const rotate = useTransform(t, [0, 1], [0, -8]);
  const opacity = useTransform(t, [0, 0.85, 1], [1, 1, 0.4]);
  useEffect(() => {
    const controls = animate(t, 1, { duration: 0.78, ease: [0.3, 0.7, 0.4, 1], onComplete: () => onLand(flight) });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <motion.div aria-hidden="true" className="pointer-events-none absolute top-0 z-30 overflow-hidden rounded-[8px] shadow-[0_12px_28px_oklch(0%_0_0/0.22)]"
      style={{ x, y, scale, rotate, opacity, left: 0, width: from.w, height: from.h, transformOrigin: "top left" }}>
      {flight.product.imageSrc ? <img src={flight.product.imageSrc} alt="" className="size-full object-cover" draggable={false} /> : null}
    </motion.div>
  );
}

export interface CartDrawerProps { products?: Product[]; labels?: Partial<Labels>; className?: string }

export function CartDrawer({ products: productList = PRODUCTS, labels: labelOverrides, className }: CartDrawerProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelOverrides }), [labelOverrides]);
  const reduced = useReducedMotion();
  const [lines, setLines] = useState<CartLine[]>([{ id: "carafe", qty: 1 }]);
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("cart");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [bump, setBump] = useState(0);
  const [announce, setAnnounce] = useState("");
  const rootRef = useRef<HTMLElement>(null);
  const cartBtnRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const imageRefs = useRef(new Map<string, HTMLSpanElement>());
  const timers = useRef<number[]>([]);
  const flightSeq = useRef(0);
  const products = useMemo(() => new Map(productList.map((p) => [p.id, p])), [productList]);

  const totals: Totals = useMemo(() => {
    const subtotal = lines.reduce((sum, l) => sum + (products.get(l.id)?.price ?? 0) * l.qty, 0);
    const discount = promoApplied ? Math.round(subtotal * PROMO.rate) : 0;
    const shipping = lines.length === 0 || subtotal >= FREE_SHIPPING ? 0 : SHIPPING;
    return { subtotal, discount, shipping, total: subtotal - discount + shipping, count: lines.reduce((s, l) => s + l.qty, 0) };
  }, [lines, products, promoApplied]);

  useEffect(() => () => { timers.current.forEach((t) => window.clearTimeout(t)); }, []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const commitAdd = useCallback((product: Product) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.id === product.id);
      return existing ? prev.map((l) => (l.id === product.id ? { ...l, qty: l.qty + 1 } : l)) : [...prev, { id: product.id, qty: 1 }];
    });
    setAnnounce(`Added ${product.name} to your cart`);
    if (!reduced) setBump((b) => b + 1);
  }, [reduced]);

  const add = (product: Product) => {
    setAddedId(product.id);
    later(() => setAddedId((cur) => (cur === product.id ? null : cur)), 1600);
    const root = rootRef.current, frame = imageRefs.current.get(product.id), cart = cartBtnRef.current;
    if (reduced || !root || !frame || !cart) { commitAdd(product); return; }
    const r = root.getBoundingClientRect(), f = frame.getBoundingClientRect(), c = cart.getBoundingClientRect();
    const flight: Flight = {
      id: ++flightSeq.current, product,
      from: { x: f.x - r.x, y: f.y - r.y, w: f.width, h: f.height },
      to: { x: c.x - r.x + c.width / 2, y: c.y - r.y + c.height / 2 },
    };
    setFlights((prev) => [...prev, flight]);
  };

  const land = useCallback((flight: Flight) => {
    setFlights((prev) => prev.filter((f) => f.id !== flight.id));
    commitAdd(flight.product);
  }, [commitAdd]);

  const close = useCallback(() => {
    if (phase === "placing") return;
    setOpen(false);
    if (phase === "placed") {
      later(() => { setPhase("cart"); setLines([{ id: "carafe", qty: 1 }]); setPromoApplied(false); setPromoError(null); }, 350);
    }
    cartBtnRef.current?.focus();
  }, [phase]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const setQty = (id: string, qty: number) => setLines((prev) => prev.map((l) => (l.id === id ? { ...l, qty } : l)));
  const remove = (id: string) => {
    const product = products.get(id);
    setLines((prev) => prev.filter((l) => l.id !== id));
    if (product) setAnnounce(`Removed ${product.name}`);
  };
  const applyPromo = (code: string) => {
    if (code.toUpperCase() === PROMO.code) {
      setPromoApplied(true); setPromoError(null);
      setAnnounce("Promo code applied, 10% off");
    } else {
      setPromoError(labels.promoInvalid(code || labels.promoCode));
    }
  };
  const checkout = () => {
    if (lines.length === 0 || phase !== "cart") return;
    setPhase("placing");
    later(() => {
      setPhase("placed");
      setAnnounce(`Order placed. ${totals.count} ${totals.count === 1 ? "item" : "items"}, ${money(totals.total)}.`);
    }, 1300);
  };

  return (
    <LayoutGroup>
      <section ref={rootRef} className={`@container relative h-full min-h-0 w-full overflow-hidden font-sans text-[13px] text-foreground antialiased ${className ?? ""}`}>
        <div inert={open || undefined} className="mx-auto h-full w-full max-w-[720px] overflow-y-auto px-6 py-3 @max-[640px]:px-4">
          <header className="flex h-8 items-center gap-4">
            <h2 className="font-display text-[15px] leading-[16px] font-medium">{labels.title}</h2>
            <div className="relative ms-auto">
              <AnimatePresence>
                {bump > 0 && (
                  <motion.span key={bump} aria-hidden="true"
                    initial={{ opacity: 0.55, scale: 1 }} animate={{ opacity: 0, scale: 1.18 }} exit={{ opacity: 0 }}
                    transition={{ duration: 0.55, ease: motionTokens.ease.enter }}
                    onAnimationComplete={() => setBump(0)}
                    className="absolute inset-0 rounded-[13px] border-2 border-accent" />
                )}
              </AnimatePresence>
              <motion.button ref={cartBtnRef} type="button" aria-haspopup="dialog" aria-expanded={open}
                aria-label={labels.cartCount(totals.count)} onClick={() => setOpen(true)}
                animate={bump > 0 && !reduced ? { scale: [1, 1.07, 1] } : { scale: 1 }}
                transition={{ duration: 0.38, ease: motionTokens.ease.enter }}
                className={`relative flex h-8 cursor-pointer items-center gap-2 rounded-[13px] border border-border-subtle bg-background ps-3 pe-2.5 text-[13px] font-medium transition-colors hover:bg-surface-muted ${focusRing}`}>
                <ShoppingBag className="size-4" aria-hidden="true" />
                <span className="pe-1 @max-[380px]:hidden">{labels.cart}</span>
                {totals.count > 0 && (
                  <span className="flex h-[22px] min-w-7 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--accent)_28%,var(--surface))] bg-[color-mix(in_oklab,var(--accent)_9%,var(--surface))] px-1.5 text-xs leading-none font-medium text-accent">
                    <RollingNumber value={totals.count} />
                  </span>
                )}
              </motion.button>
            </div>
          </header>

          <ul className="mt-5 grid grid-cols-3 gap-4 @max-[640px]:grid-cols-2 @max-[640px]:gap-x-3">
            {productList.map((product) => {
              const added = addedId === product.id;
              return (
                <li key={product.id} className="min-w-0">
                  <span ref={(el) => { if (el) imageRefs.current.set(product.id, el); }}
                    className="block aspect-square overflow-hidden rounded-[8px] bg-surface-muted">
                    {product.imageSrc ? <img src={product.imageSrc} alt={product.name} className="size-full object-cover" draggable={false} /> : null}
                  </span>
                  <div className="mt-3 flex items-baseline justify-between gap-2 @max-[380px]:flex-col @max-[380px]:gap-0">
                    <p className="truncate leading-[19px] font-medium">{product.name}</p>
                    <p dir="ltr" className="shrink-0 leading-[19px] [unicode-bidi:isolate]">{money(product.price)}</p>
                  </div>
                  <p className="mt-1 truncate text-xs leading-[17px] text-secondary">{product.detail}</p>
                  <button type="button" aria-label={labels.addItem(product.name)} onClick={() => add(product)}
                    className={`mt-3 flex h-8 w-full cursor-pointer items-center justify-center gap-2 rounded-[13px] border border-border-subtle px-3 text-[13px] font-medium transition-colors ${added ? "bg-surface-muted" : "bg-background hover:bg-surface-muted"} ${focusRing}`}>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span key={added ? "added" : "add"} className="flex items-center gap-2"
                        initial={reduced ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0, y: -5 }}
                        transition={pickTransition(reduced, { duration: 0.16 })}>
                        {added ? <Check className="size-3.5 text-success" aria-hidden="true" /> : <Plus className="size-3.5" aria-hidden="true" />}
                        {added ? labels.added : labels.addToCart}
                      </motion.span>
                    </AnimatePresence>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30">
          {flights.map((flight) => <FlyingPhoto key={flight.id} flight={flight} onLand={land} />)}
        </div>

        <AnimatePresence>
          {open && (
            <>
              <motion.div key="scrim" aria-hidden="true" onClick={close}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={pickTransition(reduced, { duration: 0.22 })}
                className="absolute inset-0 z-10 bg-black/16 dark:bg-black/42" />
              <CartDrawerPanel key="drawer" labels={labels} lines={lines} products={products} totals={totals}
                phase={phase} promoApplied={promoApplied} promoError={promoError}
                onClose={close} onSetQty={setQty} onRemove={remove}
                onApplyPromo={applyPromo}
                onRemovePromo={() => { setPromoApplied(false); setAnnounce("Promo code removed"); }}
                onCheckout={checkout} closeRef={closeRef} />
            </>
          )}
        </AnimatePresence>
        <p aria-live="polite" className="sr-only">{announce}</p>
      </section>
    </LayoutGroup>
  );
}

export default CartDrawer;
