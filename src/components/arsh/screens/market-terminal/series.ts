import type { Candle, MarketSymbol, RangeId } from "./types";

export const END_DATE = new Date(2026, 10, 12, 14, 5);
export const COUNTS: Record<RangeId, number> = { "1D": 78, "5D": 65, "1M": 22, "6M": 126, "1Y": 252 };
// Reference 6M shape (close as a ratio of the last price), anchored to the
// reference chart: start ~252, June trough ~185, October peak high ~253.7
// (narrow spike, shoulders lowered so MA20 peak stays ~233), readout MA20 ~216.8.
const SHAPE: [number, number][] = [
  [0, 1.19], [0.024, 1.12], [0.048, 1.07], [0.072, 1.047], [0.096, 0.988],
  [0.12, 0.916], [0.144, 0.948], [0.168, 0.979], [0.192, 0.954], [0.216, 0.961],
  [0.24, 0.895], [0.264, 0.872], [0.288, 0.915], [0.312, 0.982], [0.336, 1.021],
  [0.36, 1.034], [0.384, 1.006], [0.408, 1.003], [0.432, 1.006], [0.456, 0.983],
  [0.48, 1.002], [0.504, 1.006], [0.528, 1.026], [0.552, 0.974], [0.576, 0.97],
  [0.6, 1.0], [0.624, 1.032], [0.648, 1.063], [0.672, 1.057], [0.696, 1.049],
  [0.72, 1.056], [0.744, 1.061], [0.768, 1.08], [0.792, 1.13], [0.816, 1.196],
  [0.84, 1.135], [0.864, 1.058], [0.888, 1.025], [0.912, 1.018], [0.936, 0.994],
  [0.96, 1.017], [0.984, 1.004], [1, 1],
];

function hash(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
}

function shapeAt(t: number, phase: number) {
  const x = Math.min(1, Math.max(0, t));
  for (let i = 1; i < SHAPE.length; i++) {
    const [x1, y1] = SHAPE[i]!, [x0, y0] = SHAPE[i - 1]!;
    if (x <= x1) {
      const k = (x - x0) / (x1 - x0);
      const smooth = k * k * (3 - 2 * k);
      return y0 + (y1 - y0) * smooth + Math.sin((x + phase) * 40) * 0.004;
    }
  }
  return 1;
}

export function generateSeries(symbol: MarketSymbol, range: RangeId, lastPrice: number): Candle[] {
  const count = COUNTS[range];
  const rand = hash(`${symbol.ticker}:${range}`);
  const phase = (symbol.ticker.charCodeAt(0) % 7) / 10;
  const amp = range === "1D" || range === "5D" ? 0.35 : range === "1M" ? 0.55 : 1;
  const candles: Candle[] = [];
  let prev = symbol.price * (1 + 0.24 * amp * Math.min(1.6, symbol.volatility / 0.021));
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 1 : i / (count - 1);
    const target = symbol.price * (1 + (shapeAt(t, phase) - 1) * amp * Math.min(1.6, symbol.volatility / 0.021));
    const noise = (rand() - 0.5) * 2 * symbol.volatility * symbol.price * 0.8;
    const close = i === count - 1 ? lastPrice : target + noise;
    const open = i === count - 1 ? symbol.open : prev + (rand() - 0.5) * symbol.volatility * symbol.price * 0.85;
    const high = i === count - 1 ? Math.max(symbol.high, lastPrice) : Math.max(open, close) + rand() * symbol.volatility * symbol.price * 0.85;
    const low = i === count - 1 ? symbol.low : Math.min(open, close) - rand() * symbol.volatility * symbol.price * 0.85;
    const time = new Date(END_DATE);
    if (range === "1D") time.setMinutes(time.getMinutes() - (count - 1 - i) * 5);
    else if (range === "5D") time.setMinutes(time.getMinutes() - (count - 1 - i) * 30);
    else {
      let back = count - 1 - i;
      while (back > 0) { time.setDate(time.getDate() - 1); if (time.getDay() !== 0 && time.getDay() !== 6) back--; }
    }
    const finalClose = i === count - 2 ? symbol.previousClose : close;
    candles.push({ time: time.getTime(), open,
      high: Math.max(high, finalClose), low: Math.min(low, finalClose),
      close: finalClose, volume: Math.min(1, 0.16 + rand() * 0.48 + Math.abs(finalClose - open) / symbol.price * 5) });
    prev = close;
  }
  return candles;
}

export function movingAverage(candles: Candle[], period: number): (number | null)[] {
  const out: (number | null)[] = [];
  let sum = 0;
  const first = candles[0]?.close ?? 0;
  candles.forEach((c, i) => {
    sum += c.close;
    if (i >= period) sum -= candles[i - period]!.close;
    const pad = Math.max(0, period - 1 - i) * first;
    out.push((sum + pad) / period);
  });
  return out;
}

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function candleLabel(time: number, range: RangeId) {
  const d = new Date(time);
  if (range === "1D" || range === "5D")
    return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}
