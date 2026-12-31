export interface SmallMultiplesSeries {
  id: string;
  name: string;
  values: number[];
}

export interface SmallMultiplesPeriod {
  short: string;
  long: string;
}

export type SmallMultiplesSort = "latest" | "growth" | "name";
export type SmallMultiplesScale = "independent" | "shared";

const MONTHS = [
  ["Oct", "October"], ["Nov", "November"], ["Dec", "December"],
  ["Jan", "January"], ["Feb", "February"], ["Mar", "March"],
  ["Apr", "April"], ["May", "May"], ["Jun", "June"],
  ["Jul", "July"], ["Aug", "August"], ["Sep", "September"],
] as const;

/** Monthly periods, October 2024 through September 2026. */
export const smallMultiplesPeriods: SmallMultiplesPeriod[] = Array.from({ length: 24 }, (_, i) => {
  const [short, long] = MONTHS[i % 12]!;
  const year = 2024 + Math.floor((i + 9) / 12);
  return { short: `${short} ${year}`, long: `${long} ${year}` };
});

export const smallMultiplesDescription = "Monthly net revenue, October 2024 to September 2026";

/** Sample regional revenue, in thousands of US dollars per month. */
export const smallMultiplesSeries: SmallMultiplesSeries[] = [
  { id: "north-america", name: "North America", values: [1216, 1263, 1296, 1306, 1311, 1279, 1240, 1252, 1264, 1288, 1341, 1422, 1466, 1535, 1572, 1556, 1549, 1533, 1517, 1506, 1528, 1540, 1629, 1705] },
  { id: "united-kingdom", name: "United Kingdom", values: [544, 559, 580, 574, 570, 558, 556, 560, 558, 549, 581, 589, 606, 645, 652, 644, 645, 618, 617, 616, 626, 616, 650, 656] },
  { id: "germany", name: "Germany", values: [624, 641, 630, 638, 622, 616, 598, 601, 593, 595, 606, 622, 626, 644, 650, 647, 639, 616, 610, 603, 591, 600, 605, 626] },
  { id: "nordics", name: "Nordics", values: [240, 260, 260, 274, 264, 266, 258, 265, 266, 280, 291, 312, 328, 346, 359, 359, 351, 358, 343, 348, 353, 372, 389, 412] },
  { id: "france", name: "France", values: [397, 400, 404, 400, 396, 383, 377, 365, 359, 367, 375, 380, 389, 402, 399, 394, 388, 382, 373, 362, 358, 363, 367, 378] },
  { id: "brazil", name: "Brazil", values: [152, 158, 171, 173, 174, 178, 179, 184, 186, 194, 213, 226, 243, 243, 269, 270, 279, 280, 285, 291, 294, 306, 331, 345] },
  { id: "japan", name: "Japan", values: [441, 433, 432, 424, 413, 408, 395, 384, 382, 373, 379, 377, 384, 378, 374, 370, 366, 350, 343, 338, 334, 329, 326, 332] },
  { id: "australia", name: "Australia", values: [264, 275, 275, 271, 272, 262, 255, 253, 252, 254, 258, 263, 271, 273, 279, 278, 273, 267, 266, 257, 255, 261, 263, 272] },
];

/** Default value format: thousands of US dollars ($412k, $1.71M). */
export function formatThousands(value: number): string {
  if (Math.abs(value) >= 1000) return `$${(value / 1000).toFixed(2)}M`;
  return `$${Math.round(value)}k`;
}

/** Default compact axis tick format ($650k, $1.2M, $1M). */
export function formatThousandsTick(value: number): string {
  if (Math.abs(value) >= 1000) {
    const millions = value / 1000;
    return `$${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`;
  }
  return `$${Math.round(value)}k`;
}

export function growthOf(values: number[], lag: number): number {
  const latest = values[values.length - 1] ?? 0;
  const before = values[Math.max(0, values.length - 1 - lag)] ?? latest;
  return before === 0 ? 0 : latest / before - 1;
}

export function formatGrowth(growth: number): string {
  const sign = growth < 0 ? "−" : "+";
  return `${sign}${Math.abs(growth * 100).toFixed(1)}%`;
}

export type Domain = [number, number];

/** Independent domain: data extent padded so the line breathes in the plot. */
export function independentDomain(values: number[]): Domain {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || Math.abs(max) || 1;
  return [min - range * 0.22, max + range * 0.198];
}

/** Shared domain: zero to a round ceiling above the largest value. */
export function sharedDomain(all: SmallMultiplesSeries[]): Domain {
  const max = Math.max(0, ...all.flatMap((s) => s.values));
  const step = tickStep(0, max, 3) || 1;
  const hi = Math.ceil(max / step) * step;
  return [0, hi === max ? hi + step : hi];
}

/** Ghost domain: the total series in its own, tighter scale. */
export function ghostDomain(totals: number[]): Domain {
  const min = Math.min(...totals);
  const max = Math.max(...totals);
  const range = max - min || Math.abs(max) || 1;
  return [min - range * 0.18, max + range * 0.09];
}

/** d3-style tick step for roughly `count` ticks across [start, stop]. */
export function tickStep(start: number, stop: number, count: number): number {
  const step0 = Math.abs(stop - start) / Math.max(1, count);
  if (!step0 || !Number.isFinite(step0)) return 0;
  let step1 = 10 ** Math.floor(Math.log10(step0));
  const error = step0 / step1;
  if (error >= Math.sqrt(50)) step1 *= 10;
  else if (error >= Math.sqrt(10)) step1 *= 5;
  else if (error >= Math.sqrt(2)) step1 *= 2;
  return step1;
}

/** Axis ticks for one panel under the given scale. */
export function ticksFor(values: number[], domain: Domain, scale: SmallMultiplesScale): number[] {
  const step = tickStep(domain[0], domain[1], 3);
  if (!step) return [];
  const ticks: number[] = [];
  if (scale === "shared") {
    for (let v = Math.ceil(domain[0] / step) * step; v < domain[1]; v += step) {
      if (v > domain[0]) ticks.push(v);
    }
    return ticks;
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const from = min - (max - min) * 0.1;
  for (let v = Math.ceil(from / step) * step; v <= max; v += step) ticks.push(v);
  return ticks;
}

/** Y position in the 1000×100 viewBox for a value under a domain. */
export function yFor(value: number, [lo, hi]: Domain): number {
  return ((hi - value) / (hi - lo)) * 100;
}

export function linePath(values: number[], domain: Domain): string {
  const step = values.length > 1 ? 1000 / (values.length - 1) : 0;
  return values
    .map((v, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(2)},${yFor(v, domain).toFixed(2)}`)
    .join("");
}

export function areaPath(values: number[], domain: Domain): string {
  return `${linePath(values, domain)}L1000,100L0,100Z`;
}
