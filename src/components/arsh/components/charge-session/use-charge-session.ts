import { useEffect, useRef, type RefObject } from "react";
import { CABLE_LENGTH, cableAt, packX, powerAt } from "./math";
import { PACKET_COUNT, type SceneRefs } from "./scene";
import type { CurveRefs } from "./curve";
import { createRenderer, type Packet, type SimState } from "./render";
import type { ChargeSessionDetail, ChargeSessionLabels, ChargeState } from "./types";

export interface TextRefs {
  percent: RefObject<HTMLSpanElement | null>;
  power: RefObject<HTMLElement | null>;
  energy: RefObject<HTMLElement | null>;
  time: RefObject<HTMLElement | null>;
  cost: RefObject<HTMLElement | null>;
  slider: RefObject<HTMLDivElement | null>;
}

interface Opts {
  capacity: number;
  maxPower: number;
  startCharge: number;
  taperAt: number;
  rate: number;
  currency: string;
  locale: string;
  speed: number;
  paused: boolean;
  reducedMotion: boolean;
  mode: ChargeState;
  limit: number;
  labels: ChargeSessionLabels;
  rootRef: RefObject<HTMLElement | null>;
  scene: SceneRefs;
  curve: CurveRefs;
  text: TextRefs;
  onComplete: (detail: ChargeSessionDetail) => void;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Arc-length spacing between energy packets along cable + pack. */
const PACKET_SPACING = 64;

/** Packets pre-spaced along the path so a live session opens at full density. */
const seedPackets = (startCharge: number): Packet[] => {
  const travel = CABLE_LENGTH + Math.max(0, packX(startCharge) - 212);
  return Array.from({ length: PACKET_COUNT }, (_, i) => {
    const dist = 32 + i * PACKET_SPACING;
    return { dist, alive: dist < travel - 16, inside: dist > CABLE_LENGTH };
  });
};

/**
 * One rAF loop advances the simulated session and writes SVG attributes,
 * positions and text directly; React re-renders only on state changes.
 */
export function useChargeSession(opts: Opts) {
  const o = useRef(opts);
  o.current = opts;
  const sim = useRef<SimState>({
    soc: opts.startCharge,
    energy: 0,
    avail: 0,
    flash: 0,
    spawnAcc: 32,
    completed: false,
    packets:
      opts.mode === "charging"
        ? seedPackets(opts.startCharge)
        : Array.from({ length: PACKET_COUNT }, (): Packet => ({ dist: 0, alive: false, inside: false })),
    cache: new Map<string, string>(),
  });

  const detail = (): ChargeSessionDetail => ({
    charge: Math.round(sim.current.soc),
    energy: sim.current.energy,
    cost: sim.current.energy * o.current.rate,
    limit: Math.round(o.current.limit),
  });

  useEffect(() => {
    const s = sim.current;
    let raf = 0;
    let last = performance.now();
    let visible = true;
    let onScreen = true;

    const frame = (now: number) => {
      raf = 0;
      const p = o.current;
      const dt = clamp((now - last) / 1000, 0, 0.1);
      last = now;
      const charging = p.mode === "charging";

      if (p.reducedMotion) {
        s.avail = charging ? 1 : 0;
      } else if (!p.paused) {
        const target = charging ? 1 : 0;
        const tau = charging ? 0.45 : 0.55;
        s.avail += (target - s.avail) * (1 - Math.exp(-dt / tau));
        if (Math.abs(target - s.avail) < 0.001) s.avail = target;
        const kw = powerAt(s.soc, p.maxPower, p.taperAt) * s.avail;
        if (charging && p.speed > 0) {
          const simSeconds = dt * 40 * p.speed;
          const added = (kw * simSeconds) / 3600;
          s.energy += added;
          s.soc = clamp(s.soc + (added / p.capacity) * 100, 0, 100);
          if (s.soc >= p.limit && !s.completed) {
            s.soc = p.limit;
            s.completed = true;
            p.onComplete(detail());
          }
        }
        if (charging) s.completed = s.soc >= p.limit;
        stepPackets(dt, charging);
      }
      render();

      const drained = !charging && s.avail === 0 && !s.packets.some((pk) => pk.alive);
      if (!p.paused && !p.reducedMotion && visible && onScreen && !drained) {
        raf = requestAnimationFrame(frame);
      }
    };

    const stepPackets = (dt: number, charging: boolean) => {
      const s2 = sim.current;
      const velocity = 155 * (0.45 + 0.55 * s2.avail);
      const front = packX(s2.soc);
      for (const pk of s2.packets) {
        if (!pk.alive) continue;
        pk.dist += velocity * dt;
        const x = pk.dist <= CABLE_LENGTH ? cableAt(pk.dist)[0] : 212 + (pk.dist - CABLE_LENGTH);
        if (x >= front - 2) {
          pk.alive = false;
          s2.flash = 1;
        }
      }
      // Spawn by travelled distance, not elapsed time: the accumulator keeps
      // exact spacing at any frame rate (a clamped dt cannot thin the stream),
      // and each new packet starts at the overshoot distance past the charger.
      if (charging && s2.avail > 0.04) {
        s2.spawnAcc += velocity * dt;
        while (s2.spawnAcc >= PACKET_SPACING) {
          s2.spawnAcc -= PACKET_SPACING;
          const free = s2.packets.find((pk) => !pk.alive);
          if (free) {
            free.alive = true;
            free.dist = s2.spawnAcc;
            free.inside = false;
          }
        }
      } else {
        s2.spawnAcc = 0;
      }
      s2.flash = Math.max(0, s2.flash - dt * 2.4);
    };

    const render = createRenderer(s, () => o.current);
    const kick = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const onVisibility = () => {
      visible = !document.hidden;
      if (visible) kick();
    };
    document.addEventListener("visibilitychange", onVisibility);
    const root = o.current.rootRef.current;
    const io = root
      ? new IntersectionObserver((entries) => {
          onScreen = entries.some((e) => e.isIntersecting);
          if (onScreen) kick();
        })
      : null;
    if (root && io) io.observe(root);
    kick();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      io?.disconnect();
    };
    // Restart the loop when the session mode or hold flags change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.mode, opts.paused, opts.reducedMotion, opts.limit]);

  return {
    detail,
    soc: () => sim.current.soc,
    reset: () => {
      const s = sim.current;
      s.soc = o.current.startCharge;
      s.energy = 0;
      s.avail = 0;
      s.flash = 0;
      s.spawnAcc = 32;
      s.completed = false;
      s.packets = seedPackets(o.current.startCharge);
      s.cache.clear();
    },
  };
}
