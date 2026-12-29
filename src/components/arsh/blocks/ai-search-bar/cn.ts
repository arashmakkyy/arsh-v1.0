import { twMerge } from "tailwind-merge";

export function cn(...inputs: Array<string | false | null | undefined>): string {
  return twMerge(inputs.filter(Boolean).join(" "));
}

/** Accent ink that stays readable on dark surfaces. */
export const ACCENT_INK =
  "text-accent dark:text-[color-mix(in_oklab,var(--accent)_62%,var(--foreground))]";
