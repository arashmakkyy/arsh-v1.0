/** Glossy iridescent avatar orbs: rim ring, specular, saturated pools, crescent.
 *  Absolute oklch pins so the discs read identically in light and dark. */
function orb(rim: string, deep: string, pool: string, pool2: string, base1: string, base2: string): string {
  return [
    `radial-gradient(circle closest-side, transparent 80%, ${rim} 93%, ${deep} 100%)`,
    "radial-gradient(ellipse 44% 36% at 30% 20%, oklch(98% 0.01 230 / 0.95), transparent 68%)",
    `radial-gradient(ellipse 48% 54% at 88% 58%, ${pool2} 20%, transparent 76%)`,
    `radial-gradient(ellipse 66% 64% at 34% 64%, ${pool} 26%, transparent 80%)`,
    `radial-gradient(ellipse 80% 38% at 50% 104%, ${pool2} 22%, transparent 82%)`,
    `linear-gradient(120deg, ${base1}, ${base2})`,
  ].join(", ");
}

export const ORBS: Record<string, string> = {
  emma: orb("oklch(61% 0.115 258)", "oklch(53% 0.125 264)", "oklch(66% 0.160 256)", "oklch(84% 0.070 60)", "oklch(81% 0.089 238)", "oklch(69% 0.125 260)"),
  marcus: orb("oklch(68% 0.110 178)", "oklch(58% 0.110 182)", "oklch(78% 0.130 142)", "oklch(74% 0.110 175)", "oklch(88% 0.063 155)", "oklch(74% 0.100 180)"),
  olivia: orb("oklch(64% 0.134 266)", "oklch(55% 0.143 272)", "oklch(62% 0.179 294)", "oklch(72% 0.080 260)", "oklch(84% 0.080 250)", "oklch(72% 0.125 292)"),
  ryan: orb("oklch(63% 0.114 245)", "oklch(54% 0.126 252)", "oklch(68% 0.110 255)", "oklch(78% 0.130 335)", "oklch(85% 0.069 225)", "oklch(71% 0.114 245)"),
  chloe: orb("oklch(67% 0.071 175)", "oklch(59% 0.080 182)", "oklch(82% 0.090 40)", "oklch(78% 0.100 185)", "oklch(87% 0.071 55)", "oklch(81% 0.089 90)"),
  ava: orb("oklch(60% 0.126 252)", "oklch(52% 0.137 258)", "oklch(69% 0.137 245)", "oklch(83% 0.092 205)", "oklch(84% 0.069 235)", "oklch(71% 0.114 255)"),
  daniel: orb("oklch(57% 0.137 266)", "oklch(49% 0.137 270)", "oklch(79% 0.114 212)", "oklch(60% 0.160 274)", "oklch(83% 0.080 222)", "oklch(69% 0.114 262)"),
  tyler: orb("oklch(65% 0.103 200)", "oklch(56% 0.114 208)", "oklch(77% 0.126 185)", "oklch(83% 0.092 250)", "oklch(86% 0.057 200)", "oklch(73% 0.103 225)"),
  andre: orb("oklch(59% 0.126 300)", "oklch(51% 0.137 308)", "oklch(69% 0.149 320)", "oklch(81% 0.103 230)", "oklch(83% 0.080 300)", "oklch(69% 0.126 315)"),
  nathan: orb("oklch(57% 0.137 245)", "oklch(49% 0.149 252)", "oklch(67% 0.149 235)", "oklch(81% 0.114 190)", "oklch(81% 0.080 240)", "oklch(67% 0.126 255)"),
  diane: orb("oklch(63% 0.114 340)", "oklch(55% 0.126 348)", "oklch(75% 0.137 355)", "oklch(83% 0.092 250)", "oklch(86% 0.069 340)", "oklch(73% 0.114 350)"),
  jasmine: orb("oklch(66% 0.125 280)", "oklch(56% 0.134 288)", "oklch(80% 0.134 198)", "oklch(64% 0.185 338)", "oklch(81% 0.099 205)", "oklch(70% 0.125 290)"),
  hannah: orb("oklch(62% 0.130 175)", "oklch(53% 0.140 182)", "oklch(74% 0.150 160)", "oklch(72% 0.110 190)", "oklch(85% 0.069 175)", "oklch(71% 0.114 190)"),
  jordan: orb("oklch(59% 0.183 350)", "oklch(51% 0.185 355)", "oklch(72% 0.150 345)", "oklch(79% 0.137 300)", "oklch(83% 0.103 350)", "oklch(67% 0.172 352)"),
  mateo: orb("oklch(60% 0.126 255)", "oklch(52% 0.137 262)", "oklch(71% 0.137 248)", "oklch(84% 0.092 200)", "oklch(84% 0.069 240)", "oklch(72% 0.114 258)"),
  sofia: orb("oklch(90% 0.018 260)", "oklch(84% 0.024 268)", "oklch(96% 0.016 250)", "oklch(95% 0.02 320)", "oklch(98.5% 0.008 255)", "oklch(93% 0.018 270)"),
};

export function orbFor(name: string): string {
  const key = name.split(" ")[0]?.toLowerCase() ?? "";
  return ORBS[key] ?? ORBS.emma!;
}
