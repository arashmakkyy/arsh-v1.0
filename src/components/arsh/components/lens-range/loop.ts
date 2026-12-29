import { clamp, springStep } from "./engine";
import { paintFrame, type LensEls } from "./paint";

export type Spring = { x: number; v: number };
export const spring = (x: number): Spring => ({ x, v: 0 });

export interface AnimState {
  thumb: [Spring, Spring];
  bubble: [Spring, Spring];
  bubbleW: [Spring, Spring];
  fuse: Spring;
  strength: [Spring, Spring];
  pulse: Spring[];
  heldPreset: number;
  dragVisual: number | null;
  fused: boolean;
  ready: boolean;
}

export interface LoopState {
  value: [number, number];
  rootW: number;
  dragThumb: number;
  hoverThumb: number;
  focusThumb: number;
  textW: [number, number, number];
  presetWidths: number[];
}

const INSET = 14;

/**
 * The requestAnimationFrame loop: steps every spring at 240 Hz, paints,
 * and stops at rest. Returns a wake function; safe to call any time.
 */
export function createLoop(deps: {
  anim: AnimState;
  els: LensEls;
  stateRef: React.RefObject<LoopState>;
  dirSignRef: React.RefObject<1 | -1>;
  presetCentersRef: React.RefObject<number[]>;
  reducedRef: React.RefObject<boolean>;
  min: number;
  span: number;
  presetCount: number;
}) {
  const { anim, els } = deps;
  let raf = 0;
  const wake = () => {
    if (raf) return;
    let last = performance.now();
    const frame = (now: number) => {
      raf = 0;
      const s = deps.stateRef.current;
      const inner = Math.max(0, s.rootW - INSET * 2);
      const toAxis = (v: number) => (deps.span === 0 ? 0 : ((v - deps.min) / deps.span) * inner);
      const valueX: [number, number] = [toAxis(s.value[0]), toAxis(s.value[1])];
      if (!anim.ready) {
        anim.ready = true;
        anim.thumb.forEach((t, i) => (t.x = valueX[i]!));
        anim.bubble.forEach((b, i) => (b.x = INSET + valueX[i]!));
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let moving = s.dragThumb >= 0;
      const stepSpring = (sp: Spring, target: number, k: number, c: number) => {
        if (deps.reducedRef.current) { sp.x = target; sp.v = 0; return; }
        const sub = Math.max(1, Math.ceil(dt / (1 / 240)));
        for (let i = 0; i < sub; i++) if (springStep(sp, target, k, c, dt / sub)) moving = true;
      };
      for (let i = 0; i < 2; i++) {
        const dragging = s.dragThumb === i && anim.dragVisual !== null;
        stepSpring(anim.thumb[i]!, dragging ? anim.dragVisual! : valueX[i]!, dragging ? 900 : 260, dragging ? 60 : 27);
        const w = s.textW[i]! + 22;
        stepSpring(anim.bubbleW[i]!, w, 220, 24);
        const bubbleTarget = clamp(INSET + anim.thumb[i]!.x, w / 2, Math.max(w / 2, s.rootW - w / 2));
        stepSpring(anim.bubble[i]!, bubbleTarget, 180, 20);
        const strengthTarget = s.dragThumb === i ? 1 : s.hoverThumb === i || s.focusThumb === i ? 0.57 : 0;
        stepSpring(anim.strength[i]!, strengthTarget, 200, 28);
      }
      const fuseDist = Math.abs(valueX[1] - valueX[0]);
      const fuseEdge = (s.textW[0] + s.textW[1]) / 2 + 22;
      if (!anim.fused && fuseDist < fuseEdge) anim.fused = true;
      if (anim.fused && fuseDist > fuseEdge + 10) anim.fused = false;
      stepSpring(anim.fuse, anim.fused ? 1 : 0, 160, 22);
      anim.pulse.forEach((p) => stepSpring(p, 1, 300, 14));
      paintFrame(els, {
        dirSign: deps.dirSignRef.current, rootW: s.rootW, innerW: inner,
        tickCount: Math.max(2, Math.round(inner / 7) + 1),
        thumbX: [anim.thumb[0].x, anim.thumb[1].x], valueX,
        strength: [anim.strength[0].x, anim.strength[1].x],
        bubbleX: [anim.bubble[0].x, anim.bubble[1].x],
        bubbleW: [anim.bubbleW[0].x, anim.bubbleW[1].x],
        textW: s.textW, fuse: anim.fuse.x, heldPreset: anim.heldPreset,
        pulse: anim.pulse.map((p) => p.x),
        presetCenters: deps.presetCentersRef.current,
        presetWidths: Array.from({ length: deps.presetCount }, (_, i) => s.presetWidths[i] ?? 48),
      });
      if (moving && !document.hidden) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  return { wake, stop };
}
