import { useCallback, useEffect, useRef, useState } from "react";
import { drawWinner, type Arc, type PrizeSegment } from "./types";

export type WheelPhase = "idle" | "drag" | "wind" | "spin" | "done";

interface Options {
  segments: PrizeSegment[];
  arcs: Arc[];
  pickWinner?: (segments: PrizeSegment[]) => number;
  onResult?: (segment: PrizeSegment, index: number) => void;
  once: boolean;
  speed: number;
  paused: boolean;
  reduced: boolean;
  announce: (message: string) => void;
  spinningText: string;
  wonText: (segment: PrizeSegment) => string;
}

const mod360 = (deg: number) => ((deg % 360) + 360) % 360;

export function useWheel(opts: Options) {
  const [phase, setPhase] = useState<WheelPhase>("idle");
  const [winner, setWinner] = useState<number | null>(null);
  const [weak, setWeak] = useState(false);
  const [spinCount, setSpinCount] = useState(0);
  const rotorRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<SVGGElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const st = useRef({
    rotation: 0,
    velocity: 0,
    pointer: 0,
    pointerVel: 0,
    charge: 0,
    windStart: 0,
    windBase: 0,
    spinStart: 0,
    spinFrom: 0,
    spinTravel: 0,
    spinDuration: 1,
    pendingWinner: -1,
    hasSpun: false,
    visible: true,
    raf: 0,
    last: 0,
  });
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const paint = useCallback(() => {
    const s = st.current;
    if (rotorRef.current) rotorRef.current.style.transform = `rotate(${s.rotation}deg)`;
    if (flapRef.current)
      flapRef.current.setAttribute("transform", `rotate(${s.pointer.toFixed(2)} 200 7)`);
    if (ringRef.current) {
      const c = 2 * Math.PI * 46;
      ringRef.current.style.strokeDasharray = `${c}`;
      ringRef.current.style.strokeDashoffset = `${c * (1 - s.charge)}`;
      ringRef.current.style.opacity = s.charge > 0.01 ? "1" : "0";
    }
  }, []);

  const finishSpin = useCallback(() => {
    const s = st.current;
    const o = optsRef.current;
    const index = s.pendingWinner;
    setWinner(index);
    setPhase("done");
    setSpinCount((n) => n + 1);
    const segment = o.segments[index];
    if (segment) {
      o.announce(o.wonText(segment));
      o.onResult?.(segment, index);
    }
  }, []);

  const startSpin = useCallback(
    (omega: number) => {
      const s = st.current;
      const o = optsRef.current;
      if (phaseRef.current === "spin") return;
      if (o.once && s.hasSpun) return;
      const index = o.pickWinner
        ? Math.min(o.segments.length - 1, Math.max(0, o.pickWinner(o.segments)))
        : drawWinner(o.segments);
      s.pendingWinner = index;
      s.hasSpun = true;
      setWinner(null);
      setWeak(false);
      const arc = o.arcs[index];
      const span = arc ? arc.end - arc.start : 45;
      const offset = (Math.random() * 2 - 1) * span * 0.28;
      const target = -(arc ? arc.mid : 0) + offset;
      const direction = omega < 0 ? -1 : 1;
      const speedAbs = Math.max(420, Math.abs(omega));
      const duration = Math.min(7.5, Math.max(3.6, 2.6 + speedAbs / 620));
      const natural = (speedAbs * duration) / 3;
      const base = mod360(direction > 0 ? target - s.rotation : s.rotation - target);
      let travel = base + 360 * Math.max(2, Math.round((natural - base) / 360));
      if (travel < 720) travel += 360;
      s.spinFrom = s.rotation;
      s.spinTravel = direction * travel;
      s.spinDuration = o.reduced ? 0 : (3 * travel) / speedAbs;
      s.spinStart = performance.now();
      s.charge = 0;
      o.announce(o.spinningText);
      if (o.reduced) {
        s.rotation = s.spinFrom + s.spinTravel;
        paint();
        finishSpin();
        return;
      }
      setPhase("spin");
    },
    [finishSpin, paint],
  );

  // Pointer spring: pegs at segment boundaries push the flap as they pass the top.
  const stepPointer = useCallback((dt: number) => {
    const s = st.current;
    const o = optsRef.current;
    if (o.reduced) {
      s.pointer = 0;
      return;
    }
    const sub = 4;
    const h = dt / sub;
    for (let i = 0; i < sub; i++) {
      let force = -950 * s.pointer - 15 * s.pointerVel;
      const wheelVel = s.velocity;
      if (Math.abs(wheelVel) > 4) {
        for (const arc of o.arcs) {
          const peg = mod360(arc.start + s.rotation + 180) - 180;
          const windowDeg = 8;
          if (Math.abs(peg) < windowDeg) {
            const push = Math.sign(wheelVel) * 26000 * (1 - Math.abs(peg) / windowDeg);
            force += push;
          }
        }
      }
      s.pointerVel += force * h;
      s.pointer += s.pointerVel * h;
      s.pointer = Math.max(-34, Math.min(34, s.pointer));
    }
  }, []);

  useEffect(() => {
    const s = st.current;
    const loop = (now: number) => {
      s.raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, s.last ? (now - s.last) / 1000 : 0.016);
      s.last = now;
      const o = optsRef.current;
      const phaseNow = phaseRef.current;
      const prevRotation = s.rotation;
      if (phaseNow === "spin") {
        const t = Math.min(1, (now - s.spinStart) / (s.spinDuration * 1000));
        const eased = 1 - Math.pow(1 - t, 3);
        s.rotation = s.spinFrom + s.spinTravel * eased;
        if (t >= 1) {
          s.velocity = 0;
          paint();
          finishSpin();
          return;
        }
      } else if (phaseNow === "wind") {
        const t = Math.min(1, (now - s.windStart) / 1150);
        const eased = t * t * (3 - 2 * t);
        s.charge = eased;
        s.rotation = s.windBase - 40 * eased;
      } else if (phaseNow === "idle" && !o.paused && !o.reduced && o.speed > 0 && s.visible && !document.hidden) {
        s.rotation += 5 * o.speed * dt;
      }
      s.velocity = dt > 0 ? (s.rotation - prevRotation) / dt : 0;
      stepPointer(dt);
      paint();
    };
    s.raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(s.raf);
  }, [finishSpin, paint, stepPointer]);

  const beginWind = useCallback(() => {
    const s = st.current;
    if (phaseRef.current === "spin" || phaseRef.current === "wind") return;
    if (optsRef.current.once && s.hasSpun) return;
    s.windStart = performance.now();
    s.windBase = s.rotation;
    s.charge = 0;
    setPhase("wind");
  }, []);

  const endWind = useCallback(() => {
    const s = st.current;
    if (phaseRef.current !== "wind") return;
    const held = performance.now() - s.windStart;
    const omega = held < 200 ? 1250 : 640 + s.charge * 1650;
    s.charge = 0;
    startSpin(omega);
  }, [startSpin]);

  const cancelWind = useCallback(() => {
    const s = st.current;
    if (phaseRef.current !== "wind") return;
    s.charge = 0;
    s.rotation = s.windBase;
    setPhase(s.hasSpun ? "done" : "idle");
    paint();
  }, [paint]);

  return {
    phase,
    setPhase,
    winner,
    weak,
    setWeak,
    spinCount,
    rotorRef,
    flapRef,
    ringRef,
    state: st,
    paint,
    startSpin,
    beginWind,
    endWind,
    cancelWind,
    phaseRef,
  };
}
