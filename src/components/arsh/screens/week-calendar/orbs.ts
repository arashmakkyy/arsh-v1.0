/** Glossy iridescent avatar orbs: rim ring, specular, saturated pools, crescent.
 *  Absolute oklch pins so the discs read identically in light and dark. */
function orb(rim: string, deep: string, pool: string, pool2: string, base1: string, base2: string): string {
  const alpha = (c: string, a: number) => c.replace(/\)$/, ` / ${a})`);
  return [
    `radial-gradient(circle closest-side, transparent 82%, ${alpha(rim, 0.9)} 94%, ${alpha(deep, 0.95)} 100%)`,
    "radial-gradient(ellipse 46% 34% at 30% 20%, oklch(98% 0.015 230 / 0.95), transparent 72%)",
    `radial-gradient(ellipse 52% 58% at 88% 56%, ${alpha(pool2, 0.85)}, transparent 74%)`,
    `radial-gradient(ellipse 58% 54% at 34% 66%, ${alpha(pool, 0.88)}, transparent 78%)`,
    `radial-gradient(ellipse 84% 42% at 50% 102%, ${alpha(pool2, 0.88)}, transparent 85%)`,
    `linear-gradient(120deg, ${base1}, ${base2})`,
  ].join(", ");
}

export const ORBS: Record<string, string> = {
  emma: orb("oklch(67% 0.083 258)", "oklch(59% 0.089 264)", "oklch(72% 0.115 256)", "oklch(86% 0.089 56)", "oklch(87% 0.064 238)", "oklch(75% 0.089 260)"),
  marcus: orb("oklch(77% 0.074 178)", "oklch(68% 0.074 182)", "oklch(90% 0.090 142)", "oklch(91% 0.066 172)", "oklch(94% 0.045 155)", "oklch(88% 0.061 178)"),
  olivia: orb("oklch(71% 0.098 288)", "oklch(63% 0.107 295)", "oklch(73% 0.107 302)", "oklch(85% 0.074 235)", "oklch(91% 0.057 282)", "oklch(79% 0.090 298)"),
  ryan: orb("oklch(69% 0.082 230)", "oklch(60% 0.090 238)", "oklch(77% 0.098 215)", "oklch(88% 0.074 330)", "oklch(91% 0.049 225)", "oklch(77% 0.082 245)"),
  chloe: orb("oklch(73% 0.051 175)", "oklch(65% 0.057 182)", "oklch(86% 0.109 44)", "oklch(90% 0.064 185)", "oklch(93% 0.051 55)", "oklch(87% 0.064 90)"),
  daniel: orb("oklch(71% 0.074 255)", "oklch(63% 0.082 262)", "oklch(89% 0.057 220)", "oklch(81% 0.074 275)", "oklch(93% 0.041 230)", "oklch(83% 0.066 260)"),
  tyler: orb("oklch(71% 0.074 200)", "oklch(62% 0.082 208)", "oklch(83% 0.090 185)", "oklch(89% 0.066 250)", "oklch(92% 0.041 200)", "oklch(79% 0.074 225)"),
  andre: orb("oklch(65% 0.090 300)", "oklch(57% 0.098 308)", "oklch(75% 0.107 320)", "oklch(87% 0.074 230)", "oklch(89% 0.057 300)", "oklch(75% 0.090 315)"),
  jasmine: orb("oklch(73% 0.090 330)", "oklch(65% 0.098 338)", "oklch(79% 0.090 255)", "oklch(83% 0.098 345)", "oklch(91% 0.057 300)", "oklch(81% 0.082 330)"),
  hannah: orb("oklch(71% 0.090 175)", "oklch(62% 0.098 182)", "oklch(83% 0.107 165)", "oklch(88% 0.074 210)", "oklch(91% 0.049 175)", "oklch(77% 0.082 190)"),
  jordan: orb("oklch(65% 0.131 350)", "oklch(57% 0.139 355)", "oklch(75% 0.139 345)", "oklch(85% 0.098 300)", "oklch(89% 0.074 350)", "oklch(73% 0.123 352)"),
  ava: orb("oklch(93% 0.010 60)", "oklch(87% 0.015 55)", "oklch(94% 0.012 70)", "oklch(94% 0.010 250)", "oklch(94% 0.007 60)", "oklch(94% 0.010 65)"),
  nathan: orb("oklch(93% 0.010 250)", "oklch(87% 0.015 255)", "oklch(94% 0.012 240)", "oklch(94% 0.010 290)", "oklch(94% 0.007 250)", "oklch(94% 0.010 255)"),
  diane: orb("oklch(94% 0.005 340)", "oklch(92% 0.007 345)", "oklch(94% 0.005 330)", "oklch(94% 0.004 20)", "oklch(94% 0.003 340)", "oklch(94% 0.005 345)"),
  mateo: orb("oklch(94% 0.005 220)", "oklch(92% 0.007 225)", "oklch(94% 0.005 210)", "oklch(94% 0.004 260)", "oklch(94% 0.003 220)", "oklch(94% 0.005 225)"),
  sofia: orb("oklch(66% 0.090 252)", "oklch(58% 0.098 258)", "oklch(75% 0.098 245)", "oklch(89% 0.066 205)", "oklch(90% 0.049 235)", "oklch(77% 0.082 255)"),
};

/** Saturated guest-list variants: the reference guest rows render Nathan,
 *  Jasmine and Olivia as deep glossy discs, paler elsewhere. */
const VIVID: Record<string, string> = {
  nathan: orb("oklch(71% 0.096 300)", "oklch(63% 0.102 308)", "oklch(77% 0.096 320)", "oklch(83% 0.078 265)", "oklch(91% 0.060 295)", "oklch(73% 0.090 312)"),
  jasmine: orb("oklch(73% 0.090 335)", "oklch(65% 0.096 342)", "oklch(77% 0.090 255)", "oklch(83% 0.096 348)", "oklch(93% 0.054 305)", "oklch(79% 0.078 335)"),
  olivia: orb("oklch(65% 0.114 288)", "oklch(57% 0.120 295)", "oklch(63% 0.126 302)", "oklch(79% 0.084 235)", "oklch(85% 0.072 282)", "oklch(71% 0.102 298)"),
  emma: orb("oklch(67% 0.078 258)", "oklch(59% 0.084 264)", "oklch(71% 0.096 256)", "oklch(85% 0.072 56)", "oklch(85% 0.060 238)", "oklch(73% 0.078 260)"),
  sofia: orb("oklch(65% 0.084 252)", "oklch(57% 0.090 258)", "oklch(73% 0.090 245)", "oklch(89% 0.060 205)", "oklch(89% 0.048 235)", "oklch(75% 0.078 255)"),
  diane: orb("oklch(67% 0.066 205)", "oklch(59% 0.072 212)", "oklch(73% 0.072 198)", "oklch(87% 0.060 175)", "oklch(89% 0.048 225)", "oklch(75% 0.066 208)"),
  tyler: orb("oklch(71% 0.078 25)", "oklch(63% 0.084 18)", "oklch(77% 0.078 38)", "oklch(89% 0.060 350)", "oklch(91% 0.048 55)", "oklch(77% 0.072 28)"),
  mateo: orb("oklch(69% 0.072 230)", "oklch(61% 0.078 238)", "oklch(75% 0.072 215)", "oklch(89% 0.060 185)", "oklch(91% 0.048 250)", "oklch(77% 0.066 232)"),
  ava: orb("oklch(71% 0.072 250)", "oklch(63% 0.078 258)", "oklch(77% 0.072 240)", "oklch(91% 0.054 205)", "oklch(93% 0.042 265)", "oklch(79% 0.066 252)"),
  andre: orb("oklch(63% 0.084 300)", "oklch(55% 0.090 308)", "oklch(73% 0.096 320)", "oklch(87% 0.066 230)", "oklch(87% 0.054 300)", "oklch(73% 0.084 315)"),
};

export type OrbVariant = boolean | "invitations";

export function orbFor(name: string, vivid: OrbVariant = false): string {
  const key = name.split(" ")[0]?.toLowerCase() ?? "";
  // Invitation cards render saturated discs except the near-white people.
  const saturated = vivid === true
    || (vivid === "invitations" && !["nathan", "diane", "mateo", "ava"].includes(key));
  return (saturated ? VIVID[key] : undefined) ?? ORBS[key] ?? ORBS.emma!;
}
