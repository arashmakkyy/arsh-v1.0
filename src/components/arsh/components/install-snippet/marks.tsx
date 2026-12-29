import type { ComponentType } from "react";
import {
  BunLogo,
  Html5Logo,
  NextLogo,
  NpmLogo,
  PnpmLogo,
  ReactLogo,
  VueLogo,
  YarnLogo,
  type BrandIconProps,
} from "../../lib/brand-icons";

/**
 * Framework / package-manager marks — real logos from the shared
 * brand-icons library (AGENTS rule 6). The reference renders them
 * monochrome in the tab's text color (accent when selected, secondary
 * otherwise), so the color artwork is overridden to currentColor while
 * its light negative-space fills stay on the surface token.
 */
const MONO =
  "[&_path]:fill-current [&_circle]:fill-current [&_ellipse]:fill-current";
const LIGHT = "[&_path[fill='#fff']]:fill-[var(--surface)]";

const MARKS: Record<string, { Logo: ComponentType<BrandIconProps>; mono: string }> = {
  next: {
    // The vendored artwork's mask references an unprefixed id, so the
    // mask resolves empty and hides the mark; drop it — the N geometry
    // already sits inside the circle.
    Logo: NextLogo,
    mono: "[&_g]:[mask:none] [&_circle]:fill-current [&_path]:fill-[var(--surface)]",
  },
  react: { Logo: ReactLogo, mono: MONO },
  vue: {
    Logo: VueLogo,
    mono: `${MONO} [&_path[fill='#35495e']]:fill-[var(--surface)]`,
  },
  html: {
    Logo: Html5Logo,
    mono: `${MONO} ${LIGHT} [&_path[fill='#ebebeb']]:fill-[var(--surface)]`,
  },
  npm: { Logo: NpmLogo, mono: `${MONO} ${LIGHT}` },
  pnpm: { Logo: PnpmLogo, mono: MONO },
  yarn: { Logo: YarnLogo, mono: `${MONO} ${LIGHT}` },
  bun: {
    Logo: BunLogo,
    mono: `${MONO} ${LIGHT} [&_path[fill='#fbf0df']]:fill-[var(--surface)] [&_path[fill='#f6dece']]:fill-[var(--surface)] [&_path[fill='#fffefc']]:fill-[var(--surface)]`,
  },
};

export function Mark({ id, size }: { id: string; size: number }) {
  const mark = MARKS[id];
  if (!mark) return null;
  const { Logo, mono } = mark;
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <Logo size={size} className={mono} />
    </span>
  );
}
