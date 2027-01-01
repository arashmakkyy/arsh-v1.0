import { useCallback, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "motion/react";
import { CartFlyContext, type CartFlyContextValue } from "./context";
import { Flight } from "./flight";
import { defaultCountLabel, type CartFlyAddOptions, type CartFlyProps, type FlightSpec } from "./types";

export function CartFly({
  count,
  defaultCount = 0,
  onCountChange,
  onAdd,
  announce,
  countLabel = defaultCountLabel,
  children,
  className,
  style,
}: CartFlyProps) {
  const reduced = useReducedMotion();
  const [innerCount, setInnerCount] = useState(defaultCount);
  const [inFlight, setInFlight] = useState(0);
  const [flights, setFlights] = useState<FlightSpec[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const cartEl = useRef<HTMLElement | null>(null);
  const impulse = useRef<(() => void) | null>(null);
  const nextId = useRef(1);
  const realCount = count ?? innerCount;
  const landed = Math.max(0, realCount - inFlight);

  const registerCart = useCallback((el: HTMLElement | null, fn: (() => void) | null) => {
    cartEl.current = el;
    impulse.current = fn;
  }, []);

  const catchQuantity = useCallback((quantity: number) => {
    setInFlight((n) => Math.max(0, n - quantity));
    impulse.current?.();
  }, []);

  const add = useCallback(
    (options: CartFlyAddOptions & { buttonEl: HTMLElement | null }) => {
      const quantity = Math.max(1, options.quantity);
      const newCount = realCount + quantity;
      if (count === undefined) setInnerCount(newCount);
      onCountChange?.(newCount);
      onAdd?.({ name: options.name, image: options.image, source: options.source, quantity });
      setAnnouncement(
        announce
          ? announce(options.name, newCount)
          : `${options.name ? `${options.name} added to cart. ` : "Added to cart. "}${countLabel(newCount)} in cart.`,
      );

      const source = options.source ?? options.buttonEl;
      const cart = cartEl.current;
      const canFly =
        !reduced && !!options.image && !!source && !!cart &&
        source.getBoundingClientRect().width > 0;
      if (!canFly) return; // count already updated; nothing in the air
      const sr = source.getBoundingClientRect();
      const cr = cart.getBoundingClientRect();
      const inView = (r: DOMRect) =>
        r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth;
      if (!inView(sr) || !inView(cr)) return;
      const radius = parseFloat(getComputedStyle(source).borderTopLeftRadius) || 14;
      setInFlight((n) => n + quantity);
      setFlights((f) => [
        ...f,
        {
          id: nextId.current++,
          image: options.image as string,
          from: { x: sr.x, y: sr.y, w: sr.width, h: sr.height, radius },
          to: { x: cr.x + cr.width / 2, y: cr.y + cr.height / 2 },
          quantity,
          sourceEl: source,
        },
      ]);
    },
    [realCount, count, onCountChange, onAdd, announce, countLabel, reduced],
  );

  const value = useMemo<CartFlyContextValue>(
    () => ({ landed, countLabel, registerCart, add }),
    [landed, countLabel, registerCart, add],
  );

  return (
    <CartFlyContext.Provider value={value}>
      <div className={className} style={{ display: "contents", ...style }}>
        {children}
      </div>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
      {flights.length > 0 &&
        createPortal(
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50">
            {flights.map((spec) => (
              <Flight
                key={spec.id}
                spec={spec}
                onCatch={catchQuantity}
                onDone={(id) => setFlights((f) => f.filter((x) => x.id !== id))}
              />
            ))}
          </div>,
          document.body,
        )}
    </CartFlyContext.Provider>
  );
}
