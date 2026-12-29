import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { CardFace } from "./card-face";
import { CardDetail, formatMoney } from "./detail";
import { clamp, placement } from "./geometry";
import { DEFAULT_LABELS } from "./types";
import type { WalletStackProps } from "./types";

export function WalletStack({
  cards,
  label = "Wallet",
  currency = "USD",
  locale = "en-US",
  labels: labelOverrides,
  onSelectedChange,
  className,
}: WalletStackProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduced = useReducedMotion();
  const hintId = useId();
  const [front, setFront] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [fan, setFan] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [dragY, setDragY] = useState(0);
  const [light, setLight] = useState({ x: 62, y: 42, on: false });
  const [announce, setAnnounce] = useState("");
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const drag = useRef<{ y: number; t: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const open = openIndex !== null;
  const active = openIndex ?? front;

  const select = useCallback(
    (index: number | null) => {
      setOpenIndex(index);
      onSelectedChange?.(index === null ? null : cards[index] ?? null);
      if (index !== null) {
        const c = cards[index];
        if (c) setAnnounce(`${c.issuer} ${c.product} ${labels.open}`);
      }
    },
    [cards, labels.open, onSelectedChange],
  );

  const cycle = useCallback(
    (next: number) => {
      const target = clamp(next, 0, cards.length - 1);
      if (open) {
        setFront(target);
        select(target);
      } else {
        setFront(target);
        const c = cards[target];
        if (c) setAnnounce(`${c.issuer} ${c.product} ${labels.inFront}, ${target + 1} ${labels.of} ${cards.length}`);
      }
      requestAnimationFrame(() => buttonRefs.current[target]?.focus({ preventScroll: true }));
    },
    [cards, labels.inFront, labels.of, open, select],
  );

  const close = useCallback(() => {
    const index = openIndex ?? front;
    select(null);
    setFront(index);
    requestAnimationFrame(() => buttonRefs.current[index]?.focus({ preventScroll: true }));
  }, [front, openIndex, select]);

  useEffect(() => {
    if (front > cards.length - 1) setFront(Math.max(0, cards.length - 1));
  }, [cards.length, front]);

  function onKeyDown(event: KeyboardEvent) {
    const rtl = (event.currentTarget as HTMLElement).closest("[dir='rtl']") !== null;
    const nextKeys = rtl ? ["ArrowDown", "ArrowLeft"] : ["ArrowDown", "ArrowRight"];
    const prevKeys = rtl ? ["ArrowUp", "ArrowRight"] : ["ArrowUp", "ArrowLeft"];
    if (nextKeys.includes(event.key)) {
      event.preventDefault();
      cycle(active + 1);
    } else if (prevKeys.includes(event.key)) {
      event.preventDefault();
      cycle(active - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      cycle(0);
    } else if (event.key === "End") {
      event.preventDefault();
      cycle(cards.length - 1);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      close();
    }
  }

  function onPointerDown(event: PointerEvent) {
    drag.current = { y: event.clientY, t: performance.now(), moved: false };
  }
  function onPointerMove(event: PointerEvent) {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    if (event.pointerType === "mouse") {
      setLight({
        x: clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100),
        y: clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100),
        on: true,
      });
    }
    if (!drag.current || event.buttons === 0) return;
    const dy = event.clientY - drag.current.y;
    if (Math.abs(dy) > 6) drag.current.moved = true;
    const limit = open ? 160 : 120;
    setDragY(clamp(dy, -limit, limit) * (Math.abs(dy) > limit ? 0.4 : 1));
  }
  function onPointerUp(event: PointerEvent) {
    if (!drag.current) return;
    const dy = event.clientY - drag.current.y;
    const velocity = dy / Math.max(1, performance.now() - drag.current.t);
    suppressClick.current = drag.current.moved;
    drag.current = null;
    setDragY(0);
    const flick = Math.abs(velocity) > 0.45 && Math.abs(dy) > 24;
    if (dy > 64 || (flick && dy > 0)) {
      if (open) close();
      else cycle(front + 1);
    } else if (dy < -64 || (flick && dy < 0)) {
      if (!open) cycle(front - 1);
    }
  }


  const tilt = light.on && !open && !reduced
    ? { rotateX: (50 - light.y) / 14, rotateY: (light.x - 50) / 14 }
    : { rotateX: 0, rotateY: 0 };

  return (
    <div
      role="group"
      aria-label={label}
      aria-describedby={hintId}
      onKeyDown={onKeyDown}
      className={`relative w-[min(100%,18.5rem)] [container-type:inline-size] ${className ?? ""}`}
    >
      <p id={hintId} className="sr-only">{labels.hint}</p>
      <p aria-live="polite" className="sr-only">{announce}</p>
      <div className="flex h-8 items-center justify-between gap-4">
        <h3 className="truncate text-sm leading-[15.4px] font-medium tracking-[-0.03em] text-foreground">
          <bdi>{label}</bdi>
        </h3>
        {open ? (
          <button
            type="button"
            onClick={close}
            className="inline-flex shrink-0 items-center gap-0.5 rounded-md text-[13px] leading-[19px] text-secondary transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 [outline-color:var(--accent)]"
          >
            <ChevronLeft aria-hidden="true" className="size-3.5 rtl:-scale-x-100" strokeWidth={1.5} />
            {labels.allCards}
          </button>
        ) : (
          <span dir="ltr" className="shrink-0 text-[13px] leading-[19px] tabular-nums text-muted">
            {front + 1} {labels.of} {cards.length}
          </span>
        )}
      </div>
      <div
        className={`relative -mx-3 overflow-hidden px-3 ${open ? "[touch-action:none]" : "[touch-action:pan-x]"}`}
        style={{ height: "calc(63.05cqw + 220px)" }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse" && !open) setFan(true);
        }}
        onPointerLeave={() => {
          setFan(false);
          setHovered(null);
          setLight((l) => ({ ...l, on: false }));
          setDragY(0);
          drag.current = null;
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { drag.current = null; setDragY(0); }}
      >
        {cards.map((card, index) => {
          const place = placement({ index, front, openIndex, fan, hovered, dragY });
          const isActive = index === active;
          return (
            <motion.div
              key={card.id}
              className="absolute inset-x-3 top-3 aspect-[85.6/53.98] [container-type:inline-size]"
              style={{ zIndex: cards.length - index, transformOrigin: "50% 0%" }}
              initial={false}
              animate={{ y: place.y, scale: place.scale }}
              transition={
                dragY !== 0 && isActive
                  ? { duration: 0 }
                  : pickTransition(reduced, { type: "spring", stiffness: 320, damping: 34, mass: 1 })
              }
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-[6%] top-[24%] h-[84%] rounded-[12%] blur-xl transition-opacity duration-300"
                style={{ opacity: isActive ? 0.2 : 0.1, background: "oklch(0% 0 0)" }}
              />
              <motion.button
                ref={(node) => {
                  buttonRefs.current[index] = node;
                }}
                type="button"
                tabIndex={isActive ? 0 : -1}
                disabled={!isActive && !fan}
                aria-expanded={open && index === openIndex}
                aria-label={`${card.issuer} ${card.product} ${labels.endingIn} ${card.lastFour}, ${index + 1} ${labels.of} ${cards.length}, ${card.balanceLabel.toLowerCase()} ${formatMoney(card.balance, currency, locale)}`}
                className="absolute inset-0 block w-full cursor-pointer rounded-[3.72cqw] focus-visible:outline-2 focus-visible:outline-offset-2 [outline-color:var(--accent)]"
                style={{ transformPerspective: 900 }}
                animate={isActive ? tilt : { rotateX: 0, rotateY: 0 }}
                transition={pickTransition(reduced, motionTokens.spring.responsive)}
                onMouseEnter={() => setHovered(index)}
                onClick={() => {
                  if (suppressClick.current) {
                    suppressClick.current = false;
                    return;
                  }
                  if (open && index === openIndex) close();
                  else {
                    setFront(index);
                    select(index);
                  }
                }}
              >
                <CardFace card={card} labels={labels} light={isActive ? light : { x: 62, y: 42, on: false }} />
              </motion.button>
            </motion.div>
          );
        })}
        <div className="pointer-events-none absolute inset-x-3 top-0 h-full">
          <CardDetail
            card={openIndex === null ? cards[front] ?? null : cards[openIndex] ?? null}
            currency={currency}
            locale={locale}
            open={open}
          />
        </div>
      </div>
    </div>
  );
}
