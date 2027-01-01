/** Glossy iridescent avatar orbs: rim ring, specular, saturated pools, crescent.
 *  Absolute oklch pins so the discs read identically in light and dark. */
function orb(rim: string, deep: string, pool: string, pool2: string, base1: string, base2: string): string {
  return [
    `radial-gradient(circle closest-side, transparent 84%, ${rim} 95%, ${deep} 100%)`,
    "radial-gradient(ellipse 42% 32% at 32% 22%, oklch(97% 0.02 230 / 0.9), transparent 70%)",
    `radial-gradient(ellipse 62% 68% at 84% 50%, ${pool2}, transparent 74%)`,
    `radial-gradient(ellipse 70% 66% at 38% 58%, ${pool}, transparent 78%)`,
    `radial-gradient(ellipse 80% 40% at 50% 99%, ${pool2}, transparent 85%)`,
    `linear-gradient(120deg, ${base1}, ${base2})`,
  ].join(", ");
}

export const ORBS: Record<string, string> = {
  emma: orb("oklch(64% 0.101 258)", "oklch(56% 0.109 264)", "oklch(69% 0.14 256)", "oklch(83% 0.109 56)", "oklch(84% 0.078 238)", "oklch(72% 0.109 260)"),
  marcus: orb("oklch(74% 0.09 178)", "oklch(65% 0.09 182)", "oklch(87% 0.11 142)", "oklch(88% 0.08 172)", "oklch(92% 0.055 155)", "oklch(85% 0.075 178)"),
  olivia: orb("oklch(67% 0.117 266)", "oklch(58% 0.125 272)", "oklch(65% 0.156 294)", "oklch(78% 0.109 212)", "oklch(87% 0.07 250)", "oklch(75% 0.109 292)"),
  ryan: orb("oklch(66% 0.1 230)", "oklch(57% 0.11 238)", "oklch(74% 0.12 215)", "oklch(85% 0.09 330)", "oklch(88% 0.06 225)", "oklch(74% 0.1 245)"),
  chloe: orb("oklch(70% 0.062 175)", "oklch(62% 0.07 182)", "oklch(83% 0.133 44)", "oklch(87% 0.078 185)", "oklch(90% 0.062 55)", "oklch(84% 0.078 90)"),
  ava: orb("oklch(63% 0.11 252)", "oklch(55% 0.12 258)", "oklch(72% 0.12 245)", "oklch(86% 0.08 205)", "oklch(87% 0.06 235)", "oklch(74% 0.1 255)"),
  daniel: orb("oklch(60% 0.12 266)", "oklch(52% 0.12 270)", "oklch(82% 0.1 212)", "oklch(63% 0.14 274)", "oklch(86% 0.07 222)", "oklch(72% 0.1 262)"),
  tyler: orb("oklch(68% 0.09 200)", "oklch(59% 0.1 208)", "oklch(80% 0.11 185)", "oklch(86% 0.08 250)", "oklch(89% 0.05 200)", "oklch(76% 0.09 225)"),
  andre: orb("oklch(62% 0.11 300)", "oklch(54% 0.12 308)", "oklch(72% 0.13 320)", "oklch(84% 0.09 230)", "oklch(86% 0.07 300)", "oklch(72% 0.11 315)"),
  nathan: orb("oklch(60% 0.12 245)", "oklch(52% 0.13 252)", "oklch(70% 0.13 235)", "oklch(84% 0.1 190)", "oklch(84% 0.07 240)", "oklch(70% 0.11 255)"),
  diane: orb("oklch(66% 0.1 340)", "oklch(58% 0.11 348)", "oklch(78% 0.12 355)", "oklch(86% 0.08 250)", "oklch(89% 0.06 340)", "oklch(76% 0.1 350)"),
  jasmine: orb("oklch(69% 0.109 280)", "oklch(59% 0.117 288)", "oklch(83% 0.117 198)", "oklch(67% 0.179 338)", "oklch(84% 0.086 205)", "oklch(73% 0.109 290)"),
  hannah: orb("oklch(68% 0.11 175)", "oklch(59% 0.12 182)", "oklch(80% 0.13 165)", "oklch(85% 0.09 210)", "oklch(88% 0.06 175)", "oklch(74% 0.1 190)"),
  jordan: orb("oklch(62% 0.16 350)", "oklch(54% 0.17 355)", "oklch(72% 0.17 345)", "oklch(82% 0.12 300)", "oklch(86% 0.09 350)", "oklch(70% 0.15 352)"),
  mateo: orb("oklch(63% 0.11 255)", "oklch(55% 0.12 262)", "oklch(74% 0.12 248)", "oklch(87% 0.08 200)", "oklch(87% 0.06 240)", "oklch(75% 0.1 258)"),
  sofia: orb("oklch(80% 0.05 260)", "oklch(72% 0.06 268)", "oklch(88% 0.06 250)", "oklch(90% 0.05 320)", "oklch(93% 0.04 255)", "oklch(85% 0.05 270)"),
};

export function orbFor(name: string): string {
  const key = name.split(" ")[0]?.toLowerCase() ?? "";
  return ORBS[key] ?? ORBS.emma!;
}
