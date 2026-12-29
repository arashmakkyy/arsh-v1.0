import type { DnsNodeId } from "./types";

export const CYCLE = 16;
export const STAGE_STARTS = [0, 2.4, 4.8, 7.2, 9.6, 12.4];
export const JUMP_TARGETS = [0, 2.1, 4.5, 6.9, 9.9, 12.4];
export const SETTLED = [0, 2.1, 4.5, 6.9, 9.9, 12.4];

export interface StageInfo { short: string; title: string; caption: (c: Ctx) => string }
export interface Ctx {
  domain: string; address: string; ttl: number; lookupMs: number; cachedMs: number;
  tld: string; nsHost: string; zone: string;
}

export const STAGES: StageInfo[] = [
  { short: "Ask", title: "Ask the resolver",
    caption: (c) => `Your browser asks the resolver for ${c.domain}. It is not in the cache yet.` },
  { short: "Root", title: "Root server",
    caption: (c) => `The root server does not know the address, but points to the ${c.tld} servers.` },
  { short: ".dev", title: "TLD server",
    caption: (c) => `The ${c.tld} server points to ${c.nsHost}, the nameserver for ${c.zone}.` },
  { short: "Nameserver", title: "Authoritative nameserver",
    caption: (c) => `${c.nsHost} answers with the address ${c.address}.` },
  { short: "Answer", title: "Answer and connect",
    caption: (c) => `The resolver caches the answer for ${c.ttl} s and the browser connects in ${c.lookupMs} ms.` },
  { short: "Cache", title: "Answered from cache",
    caption: (c) => `The next lookup comes straight from the cache in ${c.cachedMs} ms, until the TTL runs out.` },
];

type RouteId = "ask" | "root" | "tld" | "auth";
interface PacketSpec { route: RouteId; reverse?: boolean; t0: number; t1: number; chip: (c: Ctx) => string }

const PACKETS: PacketSpec[] = [
  { route: "ask", t0: 0.35, t1: 1.75, chip: (c) => `A?  ${c.domain}` },
  { route: "root", t0: 2.65, t1: 4.0, chip: (c) => `A?  ${c.domain}` },
  { route: "root", reverse: true, t0: 4.15, t1: 4.95, chip: (c) => `NS  ${c.tld}` },
  { route: "tld", t0: 5.15, t1: 6.45, chip: (c) => `A?  ${c.domain}` },
  { route: "tld", reverse: true, t0: 6.6, t1: 7.35, chip: (c) => `NS  ${c.nsHost}` },
  { route: "auth", t0: 7.6, t1: 9.0, chip: (c) => `A?  ${c.domain}` },
  { route: "auth", reverse: true, t0: 9.25, t1: 10.45, chip: (c) => `A  ${c.address}` },
  { route: "ask", reverse: true, t0: 10.65, t1: 11.45, chip: (c) => `A  ${c.address}` },
  { route: "ask", t0: 12.7, t1: 13.35, chip: (c) => `A?  ${c.domain}` },
  { route: "ask", reverse: true, t0: 13.55, t1: 14.2, chip: (c) => `A  ${c.address}` },
];

export interface Status { text: string; tone: "accent" | "green"; opacity: number }
export interface PacketFrame { route: RouteId; u: number; dir: 1 | -1; chip: string; opacity: number }
export interface Frame {
  stage: number;
  packets: PacketFrame[];
  lit: Record<RouteId, number>;
  statuses: Partial<Record<DnsNodeId, Status>>;
  recordOpacity: number;
  ttlLeft: number;
  ring: number;
  expired: boolean;
  pageDraw: number;
  fade: number;
  scrub: number[];
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const win = (t: number, a: number, b: number, fade = 0.3) =>
  clamp01((t - a) / fade) * clamp01((b - t) / fade);
const ease = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));

export function stageAt(t: number): number {
  let s = 0;
  STAGE_STARTS.forEach((start, i) => { if (t >= start) s = i; });
  return s;
}

export function frameAt(rawT: number, c: Ctx): Frame {
  const t = ((rawT % CYCLE) + CYCLE) % CYCLE;
  const stage = stageAt(t);
  const packets: PacketFrame[] = [];
  for (const p of PACKETS) {
    if (t < p.t0 - 0.15 || t > p.t1 + 0.15) continue;
    const u = ease((t - p.t0) / (p.t1 - p.t0));
    packets.push({
      route: p.route,
      u: p.reverse ? 1 - u : u,
      dir: p.reverse ? -1 : 1,
      chip: p.chip(c),
      opacity: win(t, p.t0 - 0.1, p.t1 + 0.12, 0.18),
    });
  }
  const lit: Record<RouteId, number> = {
    ask: clamp01((t - 1.75) / 0.5),
    root: clamp01((t - 4.0) / 0.5),
    tld: clamp01((t - 6.45) / 0.5),
    auth: clamp01((t - 9.0) / 0.5),
  };
  const ms = Math.round(c.lookupMs * clamp01(t / 11.45));
  const statuses: Frame["statuses"] = {};
  const put = (id: DnsNodeId, text: string, tone: Status["tone"], opacity: number) => {
    if (opacity > 0.01) statuses[id] = { text, tone, opacity };
  };
  // Browser
  if (t < 11.45) put("browser", `Resolving ${ms} ms`, "accent", win(t, 0.2, 11.6));
  else if (t < 12.7) put("browser", `Connected in ${c.lookupMs} ms`, "green", win(t, 11.45, 12.85));
  else if (t < 14.2) put("browser", `Resolving ${Math.round(c.cachedMs * clamp01((t - 12.7) / 1.5))} ms`, "accent", win(t, 12.7, 14.35));
  else put("browser", `Connected in ${c.cachedMs} ms`, "green", win(t, 14.2, 15.9));
  // Resolver
  if (t >= 1.75 && t < 2.65) put("resolver", "Not cached", "accent", win(t, 1.75, 2.8));
  else if (t < 5.15 && t >= 2.65) put("resolver", "Asking root", "accent", win(t, 2.65, 5.3));
  else if (t < 7.6 && t >= 5.15) put("resolver", `Asking ${c.tld}`, "accent", win(t, 5.15, 7.75));
  else if (t < 10.45 && t >= 7.6) put("resolver", `Asking ${c.nsHost}`, "accent", win(t, 7.6, 10.6));
  else if (t >= 10.45 && t < 13.35) put("resolver", "Answer cached", "green", win(t, 10.45, 13.5));
  else if (t >= 13.35) put("resolver", "Cache hit", "green", win(t, 13.35, 15.9));
  // Servers
  if (t >= 4.0 && t < 4.15) put("root", "Looking up", "accent", 1);
  else if (t >= 4.15) put("root", `Try ${c.tld}`, "accent", win(t, 4.15, 15.9));
  if (t >= 6.45 && t < 6.6) put("tld", "Looking up", "accent", 1);
  else if (t >= 6.6) put("tld", `Try ${c.nsHost}`, "accent", win(t, 6.6, 15.9));
  if (t >= 9.0 && t < 9.25) put("authoritative", "Looking up", "accent", 1);
  else if (t >= 9.25) put("authoritative", c.address, "green", win(t, 9.25, 15.9));

  const drain = clamp01((t - 10.45) / (15.55 - 10.45));
  const ttlLeft = Math.max(0, Math.round(c.ttl * (1 - drain)));
  const scrub = STAGE_STARTS.map((start, i) => {
    const end = i < 5 ? STAGE_STARTS[i + 1] : CYCLE;
    return clamp01((t - start) / ((end ?? CYCLE) - start));
  });
  return {
    stage, packets, lit, statuses,
    recordOpacity: win(t, 10.45, 15.85, 0.45),
    ttlLeft,
    ring: t < 10.45 ? 0 : 1 - drain,
    expired: t >= 15.55,
    pageDraw: Math.max(clamp01((t - 11.45) / 0.8), t >= 14.2 ? 1 : 0) * (t < 12.7 || t >= 14.2 ? 1 : 0.35),
    fade: t > 15.55 ? clamp01((CYCLE - t) / 0.45) : 1,
    scrub,
  };
}
