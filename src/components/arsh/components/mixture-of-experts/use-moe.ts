import { useCallback, useEffect, useRef, useState } from "react";
import type { MixtureOfExpertsRoute, Plan } from "./types";

const TOKEN_MS = 2200;
const SUMMARY_MS = 2600;

/** One clock drives the token story; hover, pin and pause stop it in place. */
export function useRoutingClock({
  plan,
  playing,
  inView,
  speed,
  loop,
  reduced,
  onRoute,
}: {
  plan: Plan;
  playing: boolean;
  inView: boolean;
  speed: number;
  loop: boolean;
  reduced: boolean | null;
  onRoute?: (route: MixtureOfExpertsRoute) => void;
}) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState(0);
  const [summary, setSummary] = useState(false);
  const stateRef = useRef({ index, phase, summary });
  stateRef.current = { index, phase, summary };
  const routedRef = useRef<Set<number>>(new Set());
  const onRouteRef = useRef(onRoute);
  onRouteRef.current = onRoute;

  const restart = useCallback(() => {
    routedRef.current.clear();
    setIndex(0);
    setPhase(0);
    setSummary(false);
  }, []);

  useEffect(() => {
    restart();
  }, [plan, restart]);

  useEffect(() => {
    if (!playing || !inView) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) * speed;
      last = now;
      const s = stateRef.current;
      if (s.summary) {
        const next = s.phase + dt / SUMMARY_MS;
        if (next >= 1) {
          if (loop && !reduced) restart();
          else setPhase(1);
        } else setPhase(next);
      } else {
        const duration = reduced ? TOKEN_MS * 1.3 : TOKEN_MS;
        const next = s.phase + dt / duration;
        const route = plan.routes[s.index];
        if (route && next >= 0.5 && !routedRef.current.has(s.index)) {
          routedRef.current.add(s.index);
          const { active: _a, loadsAfter: _l, routesAfter: _r, balanceAfter: _b, ...pub } = route;
          onRouteRef.current?.(pub);
        }
        if (next >= 1) {
          if (s.index >= plan.routes.length - 1) {
            setSummary(true);
            setPhase(0);
          } else {
            setIndex(s.index + 1);
            setPhase(0);
          }
        } else setPhase(next);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, inView, speed, plan, loop, reduced, restart]);

  return { index, phase, summary, restart };
}
