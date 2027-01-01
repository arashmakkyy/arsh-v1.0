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
  olivia: orb("oklch(68% 0.12 288)", "oklch(60% 0.13 295)", "oklch(70% 0.13 302)", "oklch(82% 0.09 235)", "oklch(88% 0.07 282)", "oklch(76% 0.11 298)"),
  ryan: orb("oklch(66% 0.1 230)", "oklch(57% 0.11 238)", "oklch(74% 0.12 215)", "oklch(85% 0.09 330)", "oklch(88% 0.06 225)", "oklch(74% 0.1 245)"),
  chloe: orb("oklch(70% 0.062 175)", "oklch(62% 0.07 182)", "oklch(83% 0.133 44)", "oklch(87% 0.078 185)", "oklch(90% 0.062 55)", "oklch(84% 0.078 90)"),
  daniel: orb("oklch(68% 0.09 255)", "oklch(60% 0.1 262)", "oklch(86% 0.07 220)", "oklch(78% 0.09 275)", "oklch(90% 0.05 230)", "oklch(80% 0.08 260)"),
  tyler: orb("oklch(68% 0.09 200)", "oklch(59% 0.1 208)", "oklch(80% 0.11 185)", "oklch(86% 0.08 250)", "oklch(89% 0.05 200)", "oklch(76% 0.09 225)"),
  andre: orb("oklch(62% 0.11 300)", "oklch(54% 0.12 308)", "oklch(72% 0.13 320)", "oklch(84% 0.09 230)", "oklch(86% 0.07 300)", "oklch(72% 0.11 315)"),
  jasmine: orb("oklch(70% 0.11 330)", "oklch(62% 0.12 338)", "oklch(76% 0.11 255)", "oklch(80% 0.12 345)", "oklch(88% 0.07 300)", "oklch(78% 0.1 330)"),
  hannah: orb("oklch(68% 0.11 175)", "oklch(59% 0.12 182)", "oklch(80% 0.13 165)", "oklch(85% 0.09 210)", "oklch(88% 0.06 175)", "oklch(74% 0.1 190)"),
  jordan: orb("oklch(62% 0.16 350)", "oklch(54% 0.17 355)", "oklch(72% 0.17 345)", "oklch(82% 0.12 300)", "oklch(86% 0.09 350)", "oklch(70% 0.15 352)"),
  ava: orb("oklch(90% 0.012 60)", "oklch(84% 0.018 55)", "oklch(95% 0.015 70)", "oklch(95% 0.012 250)", "oklch(97% 0.008 60)", "oklch(92% 0.012 65)"),
  nathan: orb("oklch(90% 0.012 250)", "oklch(84% 0.018 255)", "oklch(95% 0.015 240)", "oklch(95% 0.012 290)", "oklch(97% 0.008 250)", "oklch(92% 0.012 255)"),
  diane: orb("oklch(93% 0.006 340)", "oklch(89% 0.008 345)", "oklch(97% 0.006 330)", "oklch(97% 0.005 20)", "oklch(98.5% 0.004 340)", "oklch(95% 0.006 345)"),
  mateo: orb("oklch(93% 0.006 220)", "oklch(89% 0.008 225)", "oklch(97% 0.006 210)", "oklch(97% 0.005 260)", "oklch(98.5% 0.004 220)", "oklch(95% 0.006 225)"),
  sofia: orb("oklch(63% 0.11 252)", "oklch(55% 0.12 258)", "oklch(72% 0.12 245)", "oklch(86% 0.08 205)", "oklch(87% 0.06 235)", "oklch(74% 0.1 255)"),
};

/** Saturated guest-list variants: the reference guest rows render Nathan,
 *  Jasmine and Olivia as deep glossy discs, paler elsewhere. */
const VIVID: Record<string, string> = {
  nathan: orb("oklch(62% 0.16 300)", "oklch(54% 0.17 308)", "oklch(68% 0.16 320)", "oklch(74% 0.13 265)", "oklch(82% 0.1 295)", "oklch(64% 0.15 312)"),
  jasmine: orb("oklch(64% 0.15 335)", "oklch(56% 0.16 342)", "oklch(68% 0.15 255)", "oklch(74% 0.16 348)", "oklch(84% 0.09 305)", "oklch(70% 0.13 335)"),
  olivia: orb("oklch(56% 0.19 288)", "oklch(48% 0.2 295)", "oklch(54% 0.21 302)", "oklch(70% 0.14 235)", "oklch(76% 0.12 282)", "oklch(62% 0.17 298)"),
  emma: orb("oklch(58% 0.13 258)", "oklch(50% 0.14 264)", "oklch(62% 0.16 256)", "oklch(76% 0.12 56)", "oklch(76% 0.1 238)", "oklch(64% 0.13 260)"),
  sofia: orb("oklch(56% 0.14 252)", "oklch(48% 0.15 258)", "oklch(64% 0.15 245)", "oklch(80% 0.1 205)", "oklch(80% 0.08 235)", "oklch(66% 0.13 255)"),
  andre: orb("oklch(54% 0.14 300)", "oklch(46% 0.15 308)", "oklch(64% 0.16 320)", "oklch(78% 0.11 230)", "oklch(78% 0.09 300)", "oklch(64% 0.14 315)"),
};

export type OrbVariant = boolean | "invitations";

export function orbFor(name: string, vivid: OrbVariant = false): string {
  const key = name.split(" ")[0]?.toLowerCase() ?? "";
  // Invitation cards render saturated discs except the near-white people.
  const saturated = vivid === true
    || (vivid === "invitations" && !["nathan", "diane", "mateo", "ava"].includes(key));
  return (saturated ? VIVID[key] : undefined) ?? ORBS[key] ?? ORBS.emma!;
}
