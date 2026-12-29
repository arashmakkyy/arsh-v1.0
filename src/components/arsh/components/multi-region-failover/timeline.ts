import type { FailoverNodeId, ResolvedNode } from "./types";

export const CYCLE = 21;
/** Paused-from-start and reduced-motion settled frame: traffic shifting away. */
export const SETTLED = 8.5;

export interface Ctx {
  hostname: string; requestsPerSecond: number; latencyMs: number;
  nodes: Record<FailoverNodeId, ResolvedNode>;
}

export interface StageInfo {
  short: string; title: string; start: number; duration: number;
  caption: (ctx: Ctx) => string;
}

export const STAGES: StageInfo[] = [
  {
    short: "Balanced", title: "Balanced", start: 0, duration: 3.5,
    caption: (c) => `The load balancer splits traffic evenly between ${c.nodes.primary.label} and ${c.nodes.secondary.label}, and both regions pass their health checks.`,
  },
  {
    short: "Degrade", title: "Region degrades", start: 3.5, duration: 5,
    caption: (c) => `Instances in ${c.nodes.primary.label} start failing. Requests sent there return errors and its health checks fail one after another.`,
  },
  {
    short: "Fail over", title: "Fail over", start: 8.5, duration: 2.5,
    caption: (c) => `After 3 failed checks ${c.nodes.primary.label} is marked unhealthy and its share of traffic shifts smoothly to ${c.nodes.secondary.label}.`,
  },
  {
    short: "One region", title: "One region serves", start: 11, duration: 2,
    caption: (c) => `${c.nodes.secondary.label} serves every request and errors fall back to zero while ${c.nodes.primary.label} is out of rotation.`,
  },
  {
    short: "Recover", title: "Recovery", start: 13, duration: 5,
    caption: (c) => `${c.nodes.primary.label} comes back, but it has to pass 3 health checks in a row before it gets traffic again.`,
  },
  {
    short: "Rebalance", title: "Rebalance", start: 18, duration: 3,
    caption: (c) => `Traffic ramps back to ${c.nodes.primary.label} gradually, so its warm up stays smooth, until the split is even again.`,
  },
];

export const JUMP_TARGETS = STAGES.map((s) => s.start);

export type Tone = "blue" | "green" | "amber" | "red";
export interface Status { text: string; tone: Tone }

export interface Packet {
  leg: 0 | 1; u: number; region: "primary" | "secondary"; cube: number;
  opacity: number; scale: number; error: number;
}

export interface Probe { u: number; opacity: number; kind: "out" | "fail" | "pass"; text: string }

export interface Frame {
  stage: number; weight: number; down: boolean[]; downFrac: number;
  errorRate: number; total: number; primaryReq: number; secondaryReq: number;
  secondaryLatency: number;
  statuses: Record<FailoverNodeId, Status>;
  metrics: Record<"primary" | "secondary", string>;
  packets: (Packet | null)[]; probe: Probe | null; devices: number[];
  hits: { primary: number[]; secondary: number[] };
  loads: { primary: number; secondary: number };
  lit: { inbound: number; primary: number; secondary: number };
  scrub: number[]; captionOpacity: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const u = clamp01(v); return u * u * (3 - 2 * u); };
const glide = (u: number) => u + Math.sin(2 * Math.PI * u) / (2 * Math.PI) * 0.32;
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export function formatRate(v: number): string {
  return v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${Math.round(v)}`;
}

/** Instance failure order within the primary platform (cube indices). */
const FAIL_ORDER = [4, 1, 3, 0, 5, 2];
const FAIL_AT = [0.7, 1.1, 1.5, 1.9, 2.3, 2.7];
const RECOVER_AT = [1.2, 1.5, 1.8, 2.1, 2.4, 2.7];

interface Trip { start: number; result: "fail" | "pass"; countAt: number }
const TRIPS: Trip[] = [
  { start: 0.6, result: "pass", countAt: -1 },
  { start: 2.2, result: "pass", countAt: -1 },
  { start: 4.7, result: "fail", countAt: 5.8 },
  { start: 6.2, result: "fail", countAt: 7.3 },
  { start: 7.4, result: "fail", countAt: 8.5 },
  { start: 10.55, result: "fail", countAt: -1 },
  { start: 12.15, result: "fail", countAt: -1 },
  { start: 14.0, result: "pass", countAt: 15.1 },
  { start: 15.3, result: "pass", countAt: 16.4 },
  { start: 16.6, result: "pass", countAt: 17.7 },
];
const TRIP_DUR = 1.1;

function weightAt(t: number): number {
  if (t < 8.5) return 0.5;
  if (t < 11) return 0.5 * (1 - smooth((t - 8.7) / 2.1));
  if (t < 18) return 0;
  return 0.5 * smooth((t - 18) / 3);
}

function downAt(t: number): boolean[] {
  const down = [false, false, false, false, false, false];
  if (t >= 3.5 && t < 13) {
    FAIL_ORDER.forEach((cube, i) => { if (t - 3.5 >= (FAIL_AT[i] ?? 0)) down[cube] = true; });
  } else if (t >= 13 && t < 18) {
    FAIL_ORDER.forEach((cube, i) => { if (t - 13 < (RECOVER_AT[i] ?? 0)) down[cube] = true; });
  }
  return down;
}

const checksAt = (t: number, result: "fail" | "pass"): number =>
  TRIPS.filter((trip) => trip.result === result && trip.countAt >= 0 && t >= trip.countAt).length;

function statusesAt(t: number, weight: number, downFrac: number, errorRate: number, total: number): Record<FailoverNodeId, Status> {
  const failed = checksAt(t, "fail");
  const passed = t >= 13 ? checksAt(t, "pass") - 1 : 0;
  let primary: Status;
  if (t < 3.5 || t >= 21) primary = { text: "Healthy", tone: "green" };
  else if (t < 8.5) {
    if (failed > 0) primary = { text: `Failed checks ${Math.min(3, failed)}/3`, tone: "amber" };
    else if (downFrac > 0) primary = { text: "Degraded", tone: "amber" };
    else primary = { text: "Healthy", tone: "green" };
  } else if (t < 11) primary = { text: "Draining", tone: "red" };
  else if (t < 14.1) primary = { text: "Out of rotation", tone: "red" };
  else if (t < 18) {
    primary = passed > 0
      ? { text: `Passed checks ${Math.min(3, passed)}/3`, tone: "green" }
      : { text: "Recovering", tone: "blue" };
  } else if (weight >= 0.499) primary = { text: "Healthy", tone: "green" };
  else primary = { text: `Warming ${Math.round(weight * 200)}%`, tone: "blue" };
  const secondary: Status = weight < 0.02
    ? { text: "Serving 100%", tone: "green" }
    : { text: "Healthy", tone: "green" };
  return {
    users: { text: `${formatRate(total)} req/s`, tone: "blue" },
    balancer: errorRate < 0.0005
      ? { text: "No errors", tone: "green" }
      : { text: `Errors ${(errorRate * 100).toFixed(1)}%`, tone: "red" },
    primary, secondary,
  };
}

const PACKETS = 15;
const JOURNEY = 3.2;

function packetsAt(t: number, weight: number, down: boolean[]): (Packet | null)[] {
  const out: (Packet | null)[] = [];
  for (let i = 0; i < PACKETS; i++) {
    const phase = t + i * (JOURNEY / PACKETS) * 1.7;
    const local = phase % JOURNEY;
    const cycle = Math.floor(phase / JOURNEY);
    const region = hash(i * 17 + cycle * 131) < weight ? "primary" : "secondary";
    const cube = Math.floor(hash(i * 29 + cycle * 57) * 6) % 6;
    if (local < 1.15) {
      const u = glide(local / 1.15);
      out.push({ leg: 0, u, region, cube, opacity: clamp01(local / 0.12), scale: 1, error: 0 });
    } else if (local < 2.3) {
      const raw = (local - 1.15) / 1.15;
      const failing = region === "primary" && down[cube];
      const u = failing ? glide(Math.min(raw, 0.82)) : glide(raw);
      const fade = failing ? clamp01((1 - raw) / 0.18) : clamp01((1 - raw) / 0.1);
      out.push({
        leg: 1, u, region, cube, opacity: Math.min(1, fade + 0.001),
        scale: 1 - smooth((raw - 0.7) / 0.3) * 0.28,
        error: failing ? smooth((raw - 0.55) / 0.3) : 0,
      });
    } else out.push(null);
  }
  return out;
}

function probeAt(t: number): Probe | null {
  for (const trip of TRIPS) {
    const local = t - trip.start;
    if (local < 0 || local > TRIP_DUR) continue;
    const half = TRIP_DUR / 2;
    if (local < half) {
      return { u: glide(local / half), opacity: clamp01(local / 0.1), kind: "out", text: "GET /healthz" };
    }
    const back = (local - half) / half;
    return {
      u: glide(1 - back),
      opacity: clamp01((1 - back) / 0.12),
      kind: trip.result,
      text: trip.result === "fail" ? "503" : "200",
    };
  }
  return null;
}

/** Gentle request-rate drift, exact at stage starts. */
const TOTAL_POINTS: [number, number][] = [[0, 1], [3.5, 1.0167], [8.5, 0.9833], [11, 0.9917], [13, 1.0083], [18, 1], [21, 1]];
function totalFactor(t: number): number {
  for (let i = 0; i < TOTAL_POINTS.length - 1; i++) {
    const [t0, f0] = TOTAL_POINTS[i]!; const [t1, f1] = TOTAL_POINTS[i + 1]!;
    if (t >= t0 && t <= t1) return f0 + (f1 - f0) * smooth((t - t0) / (t1 - t0));
  }
  return 1;
}

export function frameAt(rawT: number, ctx: Ctx): Frame {
  const t = ((rawT % CYCLE) + CYCLE) % CYCLE;
  const stage = STAGES.findIndex((s) => t >= s.start && t < s.start + s.duration);
  const weight = weightAt(t);
  const down = downAt(t);
  const downFrac = down.filter(Boolean).length / 6;
  const errorRate = weight * downFrac;
  const total = ctx.requestsPerSecond * totalFactor(t);
  const primaryReq = total * weight;
  const secondaryReq = total * (1 - weight);
  const secondaryLatency = Math.round(ctx.latencyMs + 4 + 11 * Math.max(0, 1 - 2 * weight));
  const metric = (req: number, region: "primary" | "secondary"): string => {
    if (req < 0.5) return "0 req/s, no traffic";
    if (region === "primary" && downFrac > 0) {
      return `${formatRate(req)} req/s · ${Math.round(downFrac * 100)}% errors`;
    }
    const lat = region === "primary" ? ctx.latencyMs : secondaryLatency;
    return `${formatRate(req)} req/s · p50 ${lat} ms`;
  };
  const hits = (receiving: number, seed: number) =>
    Array.from({ length: 6 }, (_, i) =>
      receiving * Math.pow(Math.max(0, Math.sin((2 * Math.PI * t) / 1.3 + i * 2.1 + seed)), 8));
  const boundaryDist = Math.min(...STAGES.map((s) => Math.abs(t - s.start)), Math.abs(t - CYCLE));
  return {
    stage: stage < 0 ? 0 : stage, weight, down, downFrac, errorRate,
    total, primaryReq, secondaryReq, secondaryLatency,
    statuses: statusesAt(t, weight, downFrac, errorRate, total),
    metrics: { primary: metric(primaryReq, "primary"), secondary: metric(secondaryReq, "secondary") },
    packets: packetsAt(t, weight, down),
    probe: probeAt(t),
    devices: [0, 1, 2, 3].map((i) =>
      0.55 * Math.pow(Math.max(0, Math.sin((2 * Math.PI * t) / 1.6 + i * 1.7)), 3)),
    hits: {
      primary: hits(clamp01(weight * 2), 0),
      secondary: hits(clamp01((1 - weight) * 2), 1.3),
    },
    loads: { primary: clamp01((weight - 0.5) * 2), secondary: clamp01((0.5 - weight) * 2) },
    lit: { inbound: 1, primary: clamp01(weight * 2), secondary: clamp01((1 - weight) * 2) },
    scrub: STAGES.map((s) => clamp01((t - s.start) / s.duration)),
    captionOpacity: t < 0.35 ? 1 : smooth(boundaryDist / 0.35),
  };
}
