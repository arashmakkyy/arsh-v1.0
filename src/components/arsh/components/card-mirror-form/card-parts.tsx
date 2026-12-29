import { AnimatePresence, motion } from "motion/react";
import { AmexLogo, DiscoverLogo, MastercardLogo, VisaLogo } from "../../lib/brand-icons";
import { MATERIALS, SWEEP } from "./materials";
import type { CardBrand, CardField } from "./types";

const spring = { type: "spring", stiffness: 520, damping: 34, mass: 0.8 } as const;

const LOGO_SIZE: Record<Exclude<CardBrand, "unknown">, { w: number; h: number }> = {
  visa: { w: 15.5, h: 5 },
  mastercard: { w: 11.7, h: 9.1 },
  amex: { w: 9.5, h: 9.5 },
  discover: { w: 15.8, h: 2.7 },
};

export function NetworkLogo({ brand, small = false }: { brand: CardBrand; small?: boolean }) {
  if (brand === "unknown") return null;
  const size = LOGO_SIZE[brand];
  const scale = small ? 0.7 : 1;
  const cls = "block h-full w-full";
  if (brand === "mastercard") {
    // The library mark includes the wordmark below the circles; the card
    // shows the circles only, so crop to the circle band (top 158/199 of
    // the artwork) and stretch it to the reference circle proportions.
    return (
      <span
        className="relative block flex-none overflow-hidden"
        style={{
          width: `${11.85 * scale}cqw`,
          height: `${8.26 * scale}cqw`,
          marginBottom: `${2.75 * scale}cqw`,
        }}
      >
        <span
          className="block w-full origin-top"
          style={{ height: `${9.21 * scale}cqw`, transform: "scaleY(1.128)" }}
        >
          <MastercardLogo className={cls} />
        </span>
      </span>
    );
  }
  return (
    <span
      className="flex flex-none items-end justify-end"
      style={{ width: `${size.w * scale}cqw`, height: `${size.h * scale}cqw` }}
    >
      {brand === "visa" ? (
        <VisaLogo className={`${cls} [filter:brightness(0)_invert(1)]`} />
      ) : brand === "amex" ? (
        <AmexLogo className={cls} />
      ) : (
        <DiscoverLogo className={cls} />
      )}
    </span>
  );
}

export function Chip() {
  const line = "oklch(from var(--tone-amber) 0.42 0.07 h)";
  return (
    <svg viewBox="0 0 46 35" className="w-[12.7cqw]" aria-hidden="true">
      <defs>
        <linearGradient id="arsh-chip" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(from var(--tone-amber) 0.9 0.06 h)" />
          <stop offset="0.35" stopColor="oklch(from var(--tone-amber) 0.74 0.11 h)" />
          <stop offset="0.55" stopColor="oklch(from var(--tone-amber) 0.86 0.08 h)" />
          <stop offset="0.8" stopColor="oklch(from var(--tone-amber) 0.66 0.1 h)" />
          <stop offset="1" stopColor="oklch(from var(--tone-amber) 0.8 0.08 h)" />
        </linearGradient>
        <linearGradient id="arsh-chip-core" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(from var(--tone-amber) 0.84 0.08 h)" />
          <stop offset="0.5" stopColor="oklch(from var(--tone-amber) 0.68 0.11 h)" />
          <stop offset="1" stopColor="oklch(from var(--tone-amber) 0.88 0.07 h)" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="45" height="34" rx="6" fill="url(#arsh-chip)" stroke={line} strokeWidth="0.8" />
      <g fill="none" stroke={line} strokeWidth="1.1">
        <path d="M0.5 11.5h13M0.5 23.5h13M45.5 11.5h-13M45.5 23.5h-13" />
        <path d="M13.5 11.5v12M32.5 11.5v12" />
        <path d="M6 0.5v5M40 0.5v5M6 29.5v5M40 29.5v5" strokeWidth="0.8" opacity="0.7" />
      </g>
      <rect x="13.5" y="8.5" width="19" height="18" rx="3.5" fill="url(#arsh-chip-core)" stroke={line} strokeWidth="1.1" />
      <path d="M13.5 17.5h19" stroke={line} strokeWidth="0.8" opacity="0.65" />
      <path
        d="M4 31 L30 3 L38 3 L12 31 Z"
        fill="oklch(from var(--neutral-0) 1 0 h / 0.16)"
      />
    </svg>
  );
}

export function Slot({
  char,
  dim,
  width,
}: {
  char: string;
  dim: boolean;
  width: string;
}) {
  return (
    <span
      className="relative inline-flex justify-center overflow-hidden"
      style={{ width, height: "1.25em", lineHeight: "1.25em" }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={char + (dim ? "-dim" : "")}
          initial={{ y: "-70%", opacity: 0 }}
          animate={{ y: 0, opacity: dim ? 0.6 : 1 }}
          exit={{ y: "70%", opacity: 0 }}
          transition={spring}
          className="inline-block"
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export interface FaceData {
  brand: CardBrand;
  prevBrand: CardBrand;
  issuer: string;
  digits: string;
  masked: boolean;
  name: string;
  namePlaceholder: string;
  expiryDigits: string;
  cvc: string;
  focused: CardField | null;
  accentColor: string;
  reduced: boolean;
  onFocusField: (field: CardField) => void;
}

const LENS: Record<string, { x: number; y: number; w: number; h: number }> = {
  number: { x: 5, y: 53, w: 74, h: 14 },
  name: { x: 5, y: 73, w: 46, h: 21 },
  expiry: { x: 53, y: 73, w: 15.5, h: 21 },
  cid: { x: 74.5, y: 29, w: 19, h: 12 },
  cvv: { x: 65.5, y: 41, w: 28, h: 23 },
};

export function Lens({ field, color, reduced }: { field: string | null; color: string; reduced: boolean }) {
  const rect = field ? LENS[field] : null;
  return (
    <AnimatePresence>
      {rect ? (
        <motion.div
          key="lens"
          className="pointer-events-none absolute z-20"
          initial={false}
          animate={{
            insetInlineStart: `${rect.x}%`,
            top: `${rect.y}%`,
            width: `${rect.w}%`,
            height: `${rect.h}%`,
            opacity: 1,
          }}
          exit={{ opacity: 0 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 34 }}
          style={{
            border: `1.5px solid color-mix(in oklab, ${color} 75%, var(--neutral-0))`,
            borderRadius: "2.4cqw",
            background: "color-mix(in oklab, var(--neutral-0) 9%, transparent)",
            boxShadow: "0 0 0 1px color-mix(in oklab, var(--neutral-11) 18%, transparent)",
          }}
        />
      ) : null}
    </AnimatePresence>
  );
}

export function Materials({ brand, prevBrand, reduced }: { brand: CardBrand; prevBrand: CardBrand; reduced: boolean }) {
  return (
    <>
      {prevBrand !== brand ? (
        <div className="absolute inset-0" style={{ background: MATERIALS[prevBrand].background }} />
      ) : null}
      <motion.div
        key={brand}
        className="absolute inset-0"
        style={{ background: MATERIALS[brand].background }}
        initial={
          reduced || prevBrand === brand
            ? false
            : { clipPath: "circle(0% at 92% 90%)" }
        }
        animate={{ clipPath: "circle(150% at 92% 90%)" }}
        transition={{ duration: reduced ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
      />
      <div className="absolute inset-0" style={{ background: SWEEP }} />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at var(--mx, 32%) var(--my, 18%), color-mix(in oklab, var(--neutral-0) 16%, transparent), transparent 46%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{ boxShadow: "inset 0 0 0 1px color-mix(in oklab, var(--neutral-0) 14%, transparent)" }}
      />
    </>
  );
}

