import type { CardBrand } from "./types";

/**
 * Card materials per network, derived from foundation tones with relative
 * color syntax so no raw palette values live in the item. Measured against
 * the reference: ink blue (Visa), warm black (Mastercard), brushed platinum
 * (Amex), paper white (Discover), graphite before detection.
 */
export interface CardMaterial {
  background: string;
  ink: string;
  inkDim: string;
  dark: boolean;
}

const lightInk = "var(--neutral-0)";
const lightDim = "color-mix(in oklab, var(--neutral-0) 64%, transparent)";
const darkInk = "var(--neutral-11)";
const darkDim = "color-mix(in oklab, var(--neutral-11) 58%, transparent)";

const radial = (a: string, b: string, c: string) =>
  `radial-gradient(120% 140% at 10% 0, ${a}, ${b} 55%, ${c})`;

export const MATERIALS: Record<CardBrand, CardMaterial> = {
  unknown: {
    background: radial(
      "color-mix(in oklab, var(--neutral-9) 82%, var(--neutral-11))",
      "color-mix(in oklab, var(--neutral-10) 88%, var(--neutral-11))",
      "var(--neutral-11)",
    ),
    ink: lightInk,
    inkDim: lightDim,
    dark: false,
  },
  visa: {
    background: radial(
      "oklch(from var(--tone-sky) 0.43 0.15 calc(h + 24))",
      "oklch(from var(--tone-sky) 0.3 0.14 calc(h + 26))",
      "oklch(from var(--tone-sky) 0.21 0.1 calc(h + 28))",
    ),
    ink: lightInk,
    inkDim: lightDim,
    dark: false,
  },
  mastercard: {
    background: radial(
      "oklch(from var(--tone-amber) 0.32 0.012 calc(h - 13))",
      "oklch(from var(--tone-amber) 0.2 0.008 calc(h - 13))",
      "oklch(from var(--tone-amber) 0.13 0.004 calc(h - 13))",
    ),
    ink: lightInk,
    inkDim: lightDim,
    dark: false,
  },
  amex: {
    background:
      "radial-gradient(120% 90% at 22% 12%, color-mix(in oklab, var(--neutral-0) 80%, transparent), transparent 50%), " +
      "conic-gradient(from 215deg at 58% 46%, var(--neutral-3), var(--neutral-5) 18%, var(--neutral-2) 38%, " +
      "var(--neutral-4) 55%, var(--neutral-2) 72%, var(--neutral-5) 88%, var(--neutral-3))",
    ink: darkInk,
    inkDim: darkDim,
    dark: true,
  },
  discover: {
    background: radial(
      "oklch(from var(--tone-amber) 0.994 0.004 calc(h + 12))",
      "oklch(from var(--tone-amber) 0.96 0.012 calc(h + 6))",
      "oklch(from var(--tone-amber) 0.91 0.02 calc(h - 2))",
    ),
    ink: darkInk,
    inkDim: darkDim,
    dark: true,
  },
};

export const CHIP_BACKGROUND =
  "linear-gradient(135deg, oklch(from var(--tone-amber) 0.88 0.07 h), " +
  "oklch(from var(--tone-amber) 0.72 0.1 h) 45%, oklch(from var(--tone-amber) 0.84 0.08 h) 70%, " +
  "oklch(from var(--tone-amber) 0.66 0.1 h))";

export const SWEEP =
  "linear-gradient(112deg, transparent 24%, color-mix(in oklab, var(--neutral-0) 12%, transparent) 40%, " +
  "color-mix(in oklab, var(--neutral-0) 2%, transparent) 55%, transparent 72%)";

export const SIGNATURE_STRIP =
  "repeating-linear-gradient(-58deg, oklch(from var(--tone-amber) 0.95 0.006 calc(h + 17)) 0 2.5px, " +
  "oklch(from var(--tone-amber) 0.9 0.01 calc(h + 17)) 2.5px 5px)";
