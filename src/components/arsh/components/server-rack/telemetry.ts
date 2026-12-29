import type { ServerRackLiveStatus, ServerRackUnit } from "./types";

export interface UnitTelemetry {
  cpu: number;
  memory: number;
  network: number;
  cpuSeries: number[];
  memorySeries: number[];
  networkSeries: number[];
  /** 0..1 blink phases for the two faceplate activity lights. */
  blink: [number, number];
  seed: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function hashSeed(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

/** Deterministic pseudo-random step from a seed and tick. */
export function rand(seed: number, tick: number, salt = 0): number {
  const x = Math.sin(seed * 127.1 + tick * 311.7 + salt * 74.7) * 43758.5453;
  return x - Math.floor(x);
}

function targets(unit: ServerRackUnit, status: ServerRackLiveStatus, phase: number) {
  const load = unit.load ?? 0.4;
  const memory = unit.memory ?? 0.5;
  const network = unit.network ?? 1;
  if (status === "error") return { cpu: 0.965, memory: 0.84, network: 0.08 };
  if (status === "restarting") {
    if (phase < 0.25) return { cpu: 0.04, memory: 0.08, network: 0.02 };
    if (phase < 0.55) return { cpu: 0.5, memory: 0.14, network: 0.3 };
    return { cpu: load * 0.9, memory: memory * 0.45, network: network * 0.5 };
  }
  return { cpu: load, memory, network };
}

function series(seed: number, end: number, kind: "cpu" | "memory" | "network", unit: ServerRackUnit, status: ServerRackLiveStatus): number[] {
  const points: number[] = [];
  const n = 28;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    let v: number;
    if (status === "error" && kind === "cpu") {
      // Calm, then a step up to saturation that stays there.
      const base = (unit.load ?? 0.5) * 0.72;
      const step = t < 0.3 ? 0 : Math.min(1, (t - 0.3) / 0.08);
      v = base + (0.965 - base) * step + (rand(seed, i, 1) - 0.5) * 0.02;
    } else if (status === "error" && kind === "memory") {
      v = 0.52 + 0.32 * Math.pow(t, 1.4) + (rand(seed, i, 2) - 0.5) * 0.015;
    } else if (status === "error" && kind === "network") {
      const base = (unit.network ?? 1) * 0.55;
      const drop = t < 0.34 ? 0 : Math.min(1, (t - 0.34) / 0.1);
      v = base * (1 - drop) + 0.06 * drop + (rand(seed, i, 3) - 0.5) * 0.05;
    } else {
      const drift = Math.sin(t * 5.2 + seed * 9) * 0.35 + Math.sin(t * 11.7 + seed * 4) * 0.18;
      v = end * (1 + drift * 0.16) + (rand(seed, i, kind.length) - 0.5) * end * 0.05;
    }
    points.push(Math.max(0, v));
  }
  points[n - 1] = end;
  return points;
}

export function initialTelemetry(unit: ServerRackUnit, status: ServerRackLiveStatus): UnitTelemetry {
  const seed = hashSeed(unit.id);
  const t = targets(unit, status, 1);
  const cpu = clamp(t.cpu + (rand(seed, 0) - 0.5) * 0.05, 0.01, 0.99);
  const memory = clamp(t.memory + (rand(seed, 1) - 0.5) * 0.03, 0.01, 0.99);
  const network = Math.max(0, t.network * (0.92 + rand(seed, 2) * 0.16));
  return {
    cpu,
    memory,
    network,
    cpuSeries: series(seed, cpu, "cpu", unit, status),
    memorySeries: series(seed, memory, "memory", unit, status),
    networkSeries: series(seed, network, "network", unit, status),
    blink: [rand(seed, 3), rand(seed, 4)],
    seed,
  };
}

export function stepTelemetry(
  prev: UnitTelemetry,
  unit: ServerRackUnit,
  status: ServerRackLiveStatus,
  tick: number,
  phase: number,
): UnitTelemetry {
  const t = targets(unit, status, phase);
  const walk = (value: number, target: number, spread: number, salt: number) =>
    value + (target - value) * 0.34 + (rand(prev.seed, tick, salt) - 0.5) * spread;
  const cpu = clamp(walk(prev.cpu, t.cpu, status === "error" ? 0.012 : 0.055, 11), 0.01, 0.99);
  const memory = clamp(walk(prev.memory, t.memory, 0.02, 12), 0.01, 0.99);
  const network = Math.max(0, walk(prev.network, t.network, Math.max(0.06, t.network * 0.16), 13));
  const push = (arr: number[], v: number) => [...arr.slice(1), v];
  return {
    cpu,
    memory,
    network,
    cpuSeries: push(prev.cpuSeries, cpu),
    memorySeries: push(prev.memorySeries, memory),
    networkSeries: push(prev.networkSeries, network),
    blink: [rand(prev.seed, tick, 21), rand(prev.seed, tick, 22)],
    seed: prev.seed,
  };
}

/** Smooth sparkline path in a 100x40 viewBox; max scales the values. */
export function sparkPath(values: number[], max: number): { line: string; area: string; headY: number } {
  const w = 100;
  const h = 40;
  const pad = 3;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - pad - clamp(v / max, 0, 1) * (h - pad * 2);
    return [x, y] as const;
  });
  const first = pts[0] ?? [0, h - pad];
  let line = `M ${first[0].toFixed(1)} ${first[1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1] ?? first;
    const [x1, y1] = pts[i] ?? first;
    const mx = (x0 + x1) / 2;
    line += ` C ${mx.toFixed(1)} ${y0.toFixed(1)}, ${mx.toFixed(1)} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  return { line, area: `${line} L ${w} ${h} L 0 ${h} Z`, headY: (pts[pts.length - 1] ?? first)[1] };
}

export function formatNetwork(value: number): string {
  return value >= 10 ? `${Math.round(value)} Gb/s` : `${value.toFixed(1)} Gb/s`;
}
