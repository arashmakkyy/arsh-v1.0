/** Glossy iridescent avatar orbs: pale two-tone base, translucent colour pools,
 *  a darker rim ring and a white specular crescent, as in the reference.
 *  Absolute oklch pins so the discs read identically in light and dark. */
function orb(rim: string, pool: string, pool2: string, base1: string, base2: string): string {
  return [
    `radial-gradient(circle closest-side, transparent 86%, ${rim} 96%, ${rim} 100%)`,
    "radial-gradient(ellipse 46% 34% at 30% 20%, oklch(90% 0.045 230 / 0.95), transparent 72%)",
    `radial-gradient(ellipse 64% 62% at 82% 62%, ${pool2}, transparent 76%)`,
    `radial-gradient(ellipse 72% 68% at 34% 62%, ${pool}, transparent 80%)`,
    `radial-gradient(ellipse 84% 42% at 50% 102%, ${pool2}, transparent 86%)`,
    `linear-gradient(125deg, ${base1}, ${base2})`,
  ].join(", ");
}

export const ORBS: Record<string, string> = {
  emma: orb("oklch(62% 0.11 258)", "oklch(63% 0.145 252 / 0.75)", "oklch(71% 0.125 58 / 0.8)", "oklch(90% 0.045 235)", "oklch(71% 0.100 258)"),
  jasmine: orb("oklch(68% 0.1 335)", "oklch(71% 0.125 255 / 0.7)", "oklch(73% 0.135 345 / 0.8)", "oklch(92% 0.04 320)", "oklch(77% 0.090 335)"),
  marcus: orb("oklch(70% 0.1 168)", "oklch(75% 0.135 145 / 0.75)", "oklch(75% 0.115 190 / 0.8)", "oklch(92% 0.05 155)", "oklch(77% 0.100 172)"),
  daniel: orb("oklch(64% 0.11 252)", "oklch(67% 0.135 238 / 0.75)", "oklch(71% 0.115 292 / 0.75)", "oklch(90% 0.05 230)", "oklch(73% 0.110 255)"),
  chloe: orb("oklch(72% 0.08 42)", "oklch(77% 0.125 48 / 0.8)", "oklch(77% 0.105 185 / 0.75)", "oklch(93% 0.04 60)", "oklch(80% 0.090 45)"),
  hannah: orb("oklch(68% 0.1 178)", "oklch(73% 0.135 165 / 0.75)", "oklch(75% 0.105 212 / 0.8)", "oklch(91% 0.05 175)", "oklch(76% 0.100 182)"),
  mateo: orb("oklch(62% 0.12 250)", "oklch(65% 0.155 245 / 0.8)", "oklch(73% 0.115 200 / 0.8)", "oklch(89% 0.05 232)", "oklch(70% 0.120 252)"),
  olivia: orb("oklch(64% 0.13 290)", "oklch(65% 0.165 300 / 0.75)", "oklch(73% 0.125 238 / 0.8)", "oklch(90% 0.05 285)", "oklch(73% 0.120 295)"),
  nathan: orb("oklch(68% 0.11 302)", "oklch(71% 0.145 318 / 0.75)", "oklch(73% 0.115 268 / 0.8)", "oklch(91% 0.045 295)", "oklch(76% 0.110 308)"),
  ava: orb("oklch(66% 0.1 245)", "oklch(71% 0.125 235 / 0.75)", "oklch(75% 0.115 340 / 0.7)", "oklch(91% 0.04 228)", "oklch(75% 0.100 250)"),
};

export function orbFor(personId: string): string {
  return ORBS[personId] ?? ORBS.emma!;
}
