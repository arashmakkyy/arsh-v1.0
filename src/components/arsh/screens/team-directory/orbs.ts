/** Glossy pale two-tone avatar orbs: rim ring, specular, deep pools, crescent.
 *  Absolute oklch pins so the discs read identically in light and dark. */
function orb(rim: string, deep: string, pool: string, pool2: string, base1: string, base2: string): string {
  return [
    `radial-gradient(circle closest-side, transparent 82%, ${rim} 94%, ${deep} 100%)`,
    "radial-gradient(ellipse 34% 26% at 30% 18%, oklch(99% 0.005 230 / 0.98), transparent 72%)",
    "radial-gradient(ellipse 58% 44% at 34% 26%, oklch(97% 0.01 230 / 0.4), transparent 78%)",
    `radial-gradient(ellipse 64% 70% at 86% 52%, ${pool2}, transparent 76%)`,
    `radial-gradient(ellipse 72% 68% at 36% 60%, ${pool}, transparent 80%)`,
    `radial-gradient(ellipse 82% 42% at 50% 100%, ${pool2}, transparent 86%)`,
    `linear-gradient(125deg, ${base1}, ${base2})`,
  ].join(", ");
}

const ORBS: Record<string, string> = {
  "nathan-cole": orb("oklch(66% 0.148 305)", "oklch(58% 0.156 312)", "oklch(76% 0.133 330)", "oklch(67% 0.125 262)", "oklch(85% 0.078 320)", "oklch(66% 0.140 300)"),
  "daniel-kim": orb("oklch(61% 0.125 255)", "oklch(55% 0.133 262)", "oklch(74% 0.101 225)", "oklch(64% 0.109 285)", "oklch(87% 0.055 225)", "oklch(64% 0.125 258)"),
  "marcus-johnson": orb("oklch(72% 0.101 175)", "oklch(65% 0.101 182)", "oklch(84% 0.109 145)", "oklch(74% 0.094 195)", "oklch(91% 0.062 150)", "oklch(78% 0.094 178)"),
  "mateo-alvarez": orb("oklch(57% 0.135 248)", "oklch(50% 0.14 255)", "oklch(72% 0.105 232)", "oklch(60% 0.115 268)", "oklch(87% 0.06 232)", "oklch(59% 0.135 250)"),
  "olivia-bennett": orb("oklch(62% 0.140 290)", "oklch(56% 0.148 298)", "oklch(72% 0.125 305)", "oklch(71% 0.101 240)", "oklch(85% 0.070 285)", "oklch(66% 0.133 295)"),
  "jasmine-brooks": orb("oklch(62% 0.135 335)", "oklch(55% 0.14 342)", "oklch(66% 0.125 255)", "oklch(72% 0.13 350)", "oklch(85% 0.075 310)", "oklch(65% 0.125 332)"),
  "emma-collins": orb("oklch(66% 0.101 258)", "oklch(59% 0.109 264)", "oklch(69% 0.117 256)", "oklch(81% 0.086 55)", "oklch(85% 0.055 240)", "oklch(70% 0.101 260)"),
  "tyler-hayes": orb("oklch(66% 0.125 25)", "oklch(58% 0.133 20)", "oklch(76% 0.117 35)", "oklch(67% 0.101 250)", "oklch(87% 0.062 45)", "oklch(68% 0.117 28)"),
  "ava-mitchell": orb("oklch(62% 0.117 250)", "oklch(56% 0.125 258)", "oklch(76% 0.101 235)", "oklch(66% 0.094 275)", "oklch(88% 0.055 235)", "oklch(66% 0.117 252)"),
  "hannah-walsh": orb("oklch(69% 0.109 175)", "oklch(62% 0.109 182)", "oklch(83% 0.109 160)", "oklch(71% 0.094 200)", "oklch(90% 0.062 165)", "oklch(74% 0.101 178)"),
  "ryan-sullivan": orb("oklch(72% 0.101 320)", "oklch(65% 0.109 328)", "oklch(81% 0.086 335)", "oklch(76% 0.086 250)", "oklch(91% 0.047 320)", "oklch(78% 0.094 325)"),
  "diane-foster": orb("oklch(61% 0.101 215)", "oklch(54% 0.109 222)", "oklch(74% 0.094 200)", "oklch(64% 0.094 240)", "oklch(86% 0.055 205)", "oklch(65% 0.101 218)"),
  "sofia-ramirez": orb("oklch(62% 0.117 252)", "oklch(56% 0.125 258)", "oklch(70% 0.109 245)", "oklch(79% 0.086 205)", "oklch(85% 0.055 240)", "oklch(68% 0.109 255)"),
  "andre-williams": orb("oklch(61% 0.117 300)", "oklch(54% 0.125 308)", "oklch(70% 0.117 320)", "oklch(78% 0.086 240)", "oklch(83% 0.062 300)", "oklch(65% 0.109 305)"),
  "chloe-nguyen": orb("oklch(70% 0.094 175)", "oklch(63% 0.094 182)", "oklch(83% 0.101 45)", "oklch(78% 0.078 185)", "oklch(90% 0.055 60)", "oklch(76% 0.086 140)"),
  "jordan-reyes": orb("oklch(66% 0.140 350)", "oklch(58% 0.148 355)", "oklch(74% 0.133 345)", "oklch(81% 0.094 300)", "oklch(86% 0.070 350)", "oklch(70% 0.125 352)"),
};

export function orbFor(id: string): string {
  return ORBS[id] ?? ORBS["emma-collins"]!;
}
