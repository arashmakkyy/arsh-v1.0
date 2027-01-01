import type { PointerEvent, ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import type { CardDef, CardId } from "./data";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";

export function Card({
  def,
  active,
  open,
  onActive,
  onOpen,
  buttonRef,
  children,
}: {
  def: CardDef;
  active: boolean;
  open: boolean;
  onActive: (id: CardId | null) => void;
  onOpen: (id: CardId) => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const mx = useMotionValue(-9999);
  const my = useMotionValue(-9999);
  const sx = useSpring(mx, { stiffness: 260, damping: 30, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 260, damping: 30, mass: 0.6 });
  const lit = useSpring(0, { stiffness: 260, damping: 32 });
  const wash = useMotionTemplate`radial-gradient(560px circle at ${sx}px ${sy}px, oklch(from var(--foreground) l c h / 0.035), transparent 70%)`;
  const light = useMotionTemplate`radial-gradient(340px circle at ${sx}px ${sy}px, oklch(from var(--foreground) l c h / 0.38), transparent 70%)`;

  function onPointerMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse" || reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - rect.left);
    my.set(e.clientY - rect.top);
    lit.set(1);
  }

  return (
    <article
      data-card={def.id}
      onPointerMove={onPointerMove}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") onActive(def.id);
      }}
      onPointerLeave={() => {
        lit.set(0);
        onActive(null);
      }}
      className={cn(
        "relative flex h-[252px] flex-col gap-[18px] rounded-[28px] p-5 @max-[520px]:h-[232px] @max-[520px]:p-[18px]",
        def.wide && "@min-[520px]:col-span-2",
      )}
    >
      <motion.div
        aria-hidden="true"
        layoutId={reduced ? undefined : `spotlight-surface-${def.id}`}
        className="absolute inset-0 rounded-3xl border border-border bg-surface"
        style={{ opacity: open ? 0 : 1 }}
        transition={pickTransition(reduced, motionTokens.spring.gentle)}
      />
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[28px]"
        style={{ background: wash, opacity: lit }}
      />
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[28px] p-px"
        style={{
          background: light,
          opacity: lit,
          WebkitMask:
            "linear-gradient(var(--foreground) 0 0) content-box, linear-gradient(var(--foreground) 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      <button
        ref={buttonRef}
        type="button"
        aria-label={def.title}
        aria-expanded={open}
        aria-controls={`spotlight-detail-${def.id}`}
        aria-describedby={`spotlight-blurb-${def.id}`}
        onClick={() => onOpen(def.id)}
        onFocus={() => onActive(def.id)}
        onBlur={() => onActive(null)}
        className="absolute inset-0 z-10 cursor-pointer rounded-[28px] outline-none focus-visible:ring-2 focus-visible:ring-foreground/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none relative flex min-h-0 flex-1 items-end transition-opacity duration-200"
        style={{ opacity: open ? 0 : 1 }}
      >
        {children}
      </div>
      <div className="pointer-events-none relative grid gap-1">
        <h3 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.45px]">
          <motion.span
            layoutId={reduced ? undefined : `spotlight-title-${def.id}`}
            className="inline-block"
            style={{ opacity: open ? 0 : 1 }}
            transition={pickTransition(reduced, motionTokens.spring.gentle)}
          >
            <bdi>{def.title}</bdi>
          </motion.span>
        </h3>
        <p
          id={`spotlight-blurb-${def.id}`}
          className="text-[13px] leading-[18.2px] text-secondary transition-opacity duration-200"
          style={{ opacity: open ? 0 : 1 }}
        >
          <bdi>{def.blurb}</bdi>
        </p>
      </div>
      <span className="sr-only">{active ? "Preview playing. " : ""}Activate to open details.</span>
    </article>
  );
}

