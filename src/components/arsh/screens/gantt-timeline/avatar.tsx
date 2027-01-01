import { personById } from "./data";

/** Pale glossy multi-hue gradient orb avatar, identical in light and dark. */
export function Avatar({ person, size = 20 }: { person?: string; size?: number }) {
  const [a, b, c] = personById(person).hues;
  const bg = [
    `radial-gradient(circle closest-side at 30% 18%, oklch(98% 0.01 ${b}) 0%, transparent 52%)`,
    `radial-gradient(circle closest-side at 82% 86%, oklch(56% 0.19 ${c}) 0%, transparent 66%)`,
    `radial-gradient(circle closest-side at 14% 82%, oklch(70% 0.16 ${b}) 0%, transparent 62%)`,
    `radial-gradient(circle closest-side at 68% 30%, oklch(84% 0.09 ${c}) 0%, transparent 70%)`,
    `linear-gradient(140deg, oklch(92% 0.06 ${a}), oklch(78% 0.11 ${a}) 80%)`,
  ].join(",");
  return (
    <span aria-hidden className="relative inline-block shrink-0 overflow-hidden rounded-full"
      style={{ width: size, height: size, background: bg,
        boxShadow: `inset 0 0 0 1px oklch(38% 0.07 ${a} / 0.28), inset -3px -4px 6px oklch(36% 0.09 ${a} / 0.42), inset 2px 3px 5px oklch(99% 0.01 ${b} / 0.55)` }} />
  );
}

/** Solid danger disc with a white exclamation mark (reference conflict glyph). */
export function ConflictDisc({ size = 14 }: { size?: number }) {
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-[color:var(--danger)] font-bold leading-none text-[color:var(--surface)]"
      style={{ width: size, height: size, fontSize: size * 0.72 }}>!</span>
  );
}
