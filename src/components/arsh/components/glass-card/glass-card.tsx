import { useId, useRef, useState, type PointerEvent } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { ChevronUp } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { AURORA, useReducedTransparency, type GlassCardProps } from "./parts";

export type { GlassCardProps } from "./parts";

export function GlassCard({
  image,
  imageAlt,
  title,
  subtitle,
  aside,
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  tilt = 6,
  variant = "photo",
  className,
  style,
}: GlassCardProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const reduceMotion = useReducedMotion();
  const reduceTransparency = useReducedTransparency();
  const detailId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLButtonElement>(null);

  const rotateX = useSpring(useMotionValue(0), { stiffness: 180, damping: 22, mass: 0.6 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 180, damping: 22, mass: 0.6 });
  const glareX = useSpring(useMotionValue(-400), { stiffness: 260, damping: 30, mass: 0.6 });
  const glareY = useSpring(useMotionValue(-400), { stiffness: 260, damping: 30, mass: 0.6 });
  const glare = useSpring(useMotionValue(0), { stiffness: 200, damping: 28, mass: 0.6 });
  const edgeBackground = useMotionTemplate`radial-gradient(160px at ${glareX}px ${glareY}px, var(--control-thumb), transparent 70%)`;
  const fillBackground = useMotionTemplate`radial-gradient(240px at ${glareX}px ${glareY}px, color-mix(in oklab, var(--control-thumb) 14%, transparent), transparent 70%)`;

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(relX * 2 * tilt);
    rotateX.set(-relY * 2 * tilt);
    const panel = panelRef.current?.getBoundingClientRect();
    if (panel) {
      glareX.set(event.clientX - panel.left);
      glareY.set(event.clientY - panel.top);
    }
    glare.set(1);
  };

  const handlePointerLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    glare.set(0);
  };

  const morph = pickTransition(reduceMotion, motionTokens.spring.gentle);
  const profile = variant === "profile";

  return (
    <motion.div
      className={`relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-[24px] bg-accent select-none ${className ?? ""}`}
      style={{ ...style, rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("button, a, input, select, textarea")) return;
        setOpen(!open);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          headerRef.current?.focus();
        }
      }}
    >
      {profile && (
        <motion.div
          aria-hidden="true"
          className="absolute -inset-1/4"
          style={{
            backgroundColor: "oklch(from var(--accent) calc(l * 0.95) calc(c * 1.25) calc(h + 8))",
            backgroundImage: AURORA,
          }}
          initial={false}
          animate={
            reduceMotion
              ? { rotate: -12, scale: 1.05 }
              : { rotate: [-18, 16, -18], scale: [1.02, 1.1, 1.02], x: [-6, 16, -6], y: [8, -30, 8] }
          }
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 18, repeat: Infinity, ease: "easeInOut" }
          }
        />
      )}
      <motion.img
        src={image}
        alt={imageAlt}
        draggable={false}
        className={
          profile
            ? "pointer-events-none absolute start-[29%] top-[22%] aspect-square w-[42%] rounded-full object-cover"
            : "pointer-events-none absolute inset-0 h-full w-full object-cover"
        }
        initial={false}
        animate={
          profile
            ? { scale: open ? 0.72 : 1.001, y: open ? "-35%" : "0%" }
            : { scale: open ? 1.05 : 1.001 }
        }
        transition={pickTransition(reduceMotion, { duration: 0.24, ease: motionTokens.ease.standard })}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(0deg, color-mix(in oklab, var(--neutral-11) 22%, transparent), transparent 45%)",
        }}
        initial={false}
        animate={{ opacity: open ? 1 : 0.6 }}
        transition={morph}
      />
      <div
        ref={panelRef}
        className="absolute inset-x-3 bottom-3 overflow-hidden rounded-[12px] border border-[color-mix(in_oklab,var(--control-thumb)_42%,transparent)] shadow-[inset_0_1px_0_color-mix(in_oklab,var(--control-thumb)_50%,transparent),0_8px_24px_-8px_color-mix(in_oklab,var(--neutral-11)_10%,transparent),0_1px_3px_color-mix(in_oklab,var(--neutral-11)_3.5%,transparent)] dark:shadow-[inset_0_1px_0_color-mix(in_oklab,var(--control-thumb)_12%,transparent),0_10px_28px_-8px_color-mix(in_oklab,var(--neutral-11)_45%,transparent)]"
        style={{
          backgroundColor: reduceTransparency
            ? "var(--surface)"
            : "color-mix(in oklab, var(--surface) 62%, transparent)",
          backdropFilter: reduceTransparency ? undefined : "blur(22px) saturate(1.7)",
          WebkitBackdropFilter: reduceTransparency ? undefined : "blur(22px) saturate(1.7)",
        }}
      >
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[12px]"
          style={{ background: fillBackground, opacity: glare }}
        />
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[12px] p-px"
          style={{
            background: edgeBackground,
            opacity: glare,
            WebkitMask: "linear-gradient(var(--control-thumb) 0 0) content-box, linear-gradient(var(--control-thumb) 0 0)",
            WebkitMaskComposite: "xor",
            mask: "linear-gradient(var(--control-thumb) 0 0) content-box, linear-gradient(var(--control-thumb) 0 0)",
            maskComposite: "exclude",
          }}
        />
        <div className="relative">
          <button
            ref={headerRef}
            type="button"
            aria-expanded={open}
            aria-controls={detailId}
            onClick={(event) => {
              event.stopPropagation();
              setOpen(!open);
            }}
            className="flex w-full cursor-pointer items-center gap-2 px-4 py-[14.5px] text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
          >
            <span className="flex min-w-0 flex-1 flex-col items-start">
              <bdi className="max-w-full truncate text-[14px] leading-[20.3px] font-medium text-foreground">
                {title}
              </bdi>
              {subtitle != null && (
                <bdi className="max-w-full truncate text-[13px] leading-[18.85px] text-secondary">
                  {subtitle}
                </bdi>
              )}
            </span>
            <span aria-hidden="true" className="flex shrink-0 items-center text-foreground">
              {aside ?? (
                <motion.span
                  className="flex"
                  initial={false}
                  animate={{ rotate: open ? 180 : 0 }}
                  transition={morph}
                >
                  <ChevronUp size={18} strokeWidth={1.5} />
                </motion.span>
              )}
            </span>
          </button>
        </div>
        {children != null && (
          <motion.div
            id={detailId}
            role="region"
            aria-hidden={!open}
            inert={!open ? true : undefined}
            className="relative overflow-hidden"
            initial={false}
            animate={{
              height: open ? "auto" : 0,
              opacity: open ? 1 : 0,
              filter: open || reduceMotion ? "blur(0px)" : "blur(4px)",
            }}
            transition={morph}
          >
            <div className="px-4 pb-4">{children}</div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
