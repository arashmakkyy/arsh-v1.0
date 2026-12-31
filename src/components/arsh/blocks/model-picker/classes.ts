/** Blue selection ink derived from the sky series token (light + dark). */
export const ACCENT_INK =
  "text-[oklch(from_var(--series-1)_calc(min(l_+_0.03,0.68))_calc(c_+_0.09)_calc(h_+_19))]";
export const HIGHLIGHT_BG =
  "bg-[color-mix(in_oklab,var(--series-1)_9%,var(--surface))]";
export const MENU_SURFACE =
  "rounded-[20px] border border-border bg-surface text-foreground shadow-[0_16px_36px_-10px_oklch(0%_0_0/0.16),0_2px_8px_oklch(0%_0_0/0.05)] outline-none";
export const ROW =
  "relative z-10 flex cursor-pointer items-center rounded-[14px] outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50";
