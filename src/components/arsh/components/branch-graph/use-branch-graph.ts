import { useCallback, useEffect, useRef, useState } from "react";
import type { GraphRow, GraphState } from "./layout";
import type { BranchGraphStrategy } from "./types";

export interface RowPose {
  lane: number;
  row: number;
  opacity: number;
  scale: number;
  lift: number;
  progress: number;
}

interface Tween {
  from: RowPose;
  to: RowPose;
  start: number;
  duration: number;
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * One rAF loop interpolates every commit's lane/row/opacity toward the
 * active strategy layout, so edges drawn from live poses stretch and bend
 * with the commits and mid-flight strategy picks never jump.
 */
export function useBranchGraph(
  states: Record<BranchGraphStrategy, GraphState>,
  strategy: BranchGraphStrategy,
  options: { speed: number; reduced: boolean },
) {
  const [poses, setPoses] = useState<Map<string, RowPose>>(new Map());
  const [stageRows, setStageRows] = useState(states[strategy].rows.length);
  const [display, setDisplay] = useState<GraphRow[]>(states[strategy].rows);
  const posesRef = useRef<Map<string, RowPose>>(new Map());
  const tweensRef = useRef<Map<string, Tween>>(new Map());
  const stageRef = useRef({ from: states[strategy].rows.length, to: states[strategy].rows.length, start: 0, duration: 1 });
  const rafRef = useRef(0);
  const firstRef = useRef(true);
  const prevStrategyRef = useRef(strategy);

  const runLoop = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    const tick = (now: number) => {
      let active = false;
      const next = new Map(posesRef.current);
      for (const [id, tween] of tweensRef.current) {
        const raw = Math.min(1, Math.max(0, (now - tween.start) / tween.duration));
        const t = easeInOut(raw);
        next.set(id, {
          lane: lerp(tween.from.lane, tween.to.lane, t),
          row: lerp(tween.from.row, tween.to.row, t),
          opacity: lerp(tween.from.opacity, tween.to.opacity, t),
          scale: lerp(tween.from.scale, tween.to.scale, t),
          lift: Math.sin(Math.PI * raw) * Math.max(tween.from.lift, tween.to.lift),
          progress: raw,
        });
        if (raw < 1) active = true;
        else tweensRef.current.delete(id);
      }
      const stage = stageRef.current;
      const stageRaw = Math.min(1, Math.max(0, (now - stage.start) / stage.duration));
      setStageRows(lerp(stage.from, stage.to, easeInOut(stageRaw)));
      if (stageRaw < 1) active = true;
      posesRef.current = next;
      setPoses(next);
      if (active) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const target = states[strategy];
    const prev = states[prevStrategyRef.current];
    const instant = options.reduced || options.speed === 0;
    const pace = options.speed > 0 ? options.speed : 1;
    const now = performance.now();
    const union = new Map<string, GraphRow>();
    for (const r of prev.rows) union.set(r.commit.id, r);
    for (const r of target.rows) union.set(r.commit.id, r);
    // Rows leaving in a squash fly into the squashed commit's slot.
    const squashSlot = target.rows.find((r) => r.commit.id === "__squash");
    for (const [id, rowData] of union) {
      const index = target.rows.findIndex((r) => r.commit.id === id);
      const leaving = index === -1;
      const to: RowPose = leaving
        ? {
            lane: squashSlot?.lane ?? rowData.lane,
            row: squashSlot ? 0 : prev.rows.findIndex((r) => r.commit.id === id),
            opacity: 0,
            scale: 0.92,
            lift: 1,
            progress: 1,
          }
        : { lane: rowData.lane, row: index, opacity: 1, scale: 1, lift: 0, progress: 1 };
      const current = posesRef.current.get(id);
      const from: RowPose = current ?? {
        ...to,
        opacity: 0,
        scale: id.startsWith("__") ? 0.85 : 1,
        row: firstRef.current ? to.row : to.row,
      };
      const moving = Math.abs(from.lane - to.lane) > 0.01 || Math.abs(from.row - to.row) > 0.01;
      const lift = moving || leaving ? 1 : 0;
      // Rebase carries commits oldest-first; entrance draws oldest-first.
      const staggerBase = firstRef.current
        ? (target.rows.length - (index === -1 ? 0 : index)) * 70
        : strategy === "rebase" && moving
          ? (target.rows.length - index) * 90
          : 0;
      const delay = id === "__merge" || id === "__squash" ? 260 : staggerBase;
      tweensRef.current.set(id, {
        from: { ...from, lift },
        to: { ...to, lift },
        start: instant ? now - 10000 : now + delay / pace,
        duration: instant ? 1 : (firstRef.current ? 520 : 680) / pace,
      });
    }
    stageRef.current = {
      from: stageRows,
      to: target.rows.length,
      start: instant ? now - 10000 : now,
      duration: instant ? 1 : 560 / pace,
    };
    setDisplay([...union.values()]);
    prevStrategyRef.current = strategy;
    firstRef.current = false;
    runLoop();
    return () => cancelAnimationFrame(rafRef.current);
    // stageRows is read as the animation start value only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [states, strategy, options.reduced, options.speed, runLoop]);

  return { poses, stageRows, display };
}
