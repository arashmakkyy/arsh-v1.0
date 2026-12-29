import type { MutableRefObject } from "react";
import { dist, outlinePath, type Pt } from "./geometry";
import { introLaserRest, introShapes } from "./intro";
import type { IntroShape, LaserPoint, LiveStroke, SpringAnim, WhiteboardColor, WhiteboardTool } from "./types";

export interface LoopContext {
  liveRef: MutableRefObject<LiveStroke | null>;
  laserRef: MutableRefObject<LaserPoint[]>;
  springRef: MutableRefObject<SpringAnim | null>;
  cursorRef: MutableRefObject<Pt>;
  cursorVisible: MutableRefObject<boolean>;
  keysRef: MutableRefObject<Set<string>>;
  introRef: MutableRefObject<{ t0: number; phase: number; cancelled: boolean } | null>;
  toolRef: MutableRefObject<WhiteboardTool>;
  stageRef: MutableRefObject<{ w: number; h: number }>;
  livePathRef: MutableRefObject<SVGPathElement | null>;
  laserPathRef: MutableRefObject<SVGPathElement | null>;
  animPathRef: MutableRefObject<SVGPathElement | null>;
  ringRef: MutableRefObject<SVGCircleElement | null>;
  dotRef: MutableRefObject<SVGCircleElement | null>;
  smoothing: number;
  laserFade: number;
  speed: number;
  still: boolean;
  baseWidth: number;
  vbH: number;
  colors: WhiteboardColor[];
  colorOf: (id: string) => string;
  landStroke: (pts: Pt[], widths: number[], colorId: string) => void;
  clearToast: () => void;
}

export function drawCursor(ctx: LoopContext) {
  const ring = ctx.ringRef.current;
  const dot = ctx.dotRef.current;
  if (!ring || !dot) return;
  const laser = ctx.toolRef.current === "laser" || !!ctx.introRef.current;
  const show = ctx.cursorVisible.current || !!ctx.introRef.current;
  const px = 1000 / Math.max(1, ctx.stageRef.current.w);
  ring.setAttribute("cx", String(ctx.cursorRef.current.x));
  ring.setAttribute("cy", String(ctx.cursorRef.current.y));
  ring.setAttribute("r", String((laser ? 11 : 8.5) * px));
  ring.setAttribute("stroke-width", String(1.4 * px));
  ring.setAttribute("opacity", show ? (laser ? "0.32" : "0.55") : "0");
  dot.setAttribute("cx", String(ctx.cursorRef.current.x));
  dot.setAttribute("cy", String(ctx.cursorRef.current.y));
  dot.setAttribute("r", String((laser ? 4.5 : 2.4) * px));
  dot.setAttribute("opacity", show ? (laser ? "0.92" : "0.8") : "0");
}

export function createTick(ctx: LoopContext, schedule: () => void) {
  let lastT = 0;
  return function tick(now: number) {
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
    lastT = now;
    let active = false;
    const px = 1000 / Math.max(1, ctx.stageRef.current.w);

    const keys = ctx.keysRef.current;
    if (keys.size) {
      const step = (keys.has("shift") ? 3 : 15) * px * dt * 12;
      if (keys.has("arrowleft")) ctx.cursorRef.current.x -= step;
      if (keys.has("arrowright")) ctx.cursorRef.current.x += step;
      if (keys.has("arrowup")) ctx.cursorRef.current.y -= step;
      if (keys.has("arrowdown")) ctx.cursorRef.current.y += step;
      ctx.cursorVisible.current = true;
      active = true;
      if (ctx.liveRef.current?.kb) ctx.liveRef.current.target = { ...ctx.cursorRef.current };
    }

    const live = ctx.liveRef.current;
    if (live) {
      const rate = (60 - ctx.smoothing * 46) * ctx.speed;
      const k = 1 - Math.exp(-dt * rate);
      const prev = { ...live.tip };
      live.tip.x += (live.target.x - live.tip.x) * k;
      live.tip.y += (live.target.y - live.tip.y) * k;
      const moved = dist(prev, live.tip);
      const speedFactor = Math.max(0.45, Math.min(1.25, 1.25 - moved / Math.max(dt, 0.001) / 2600));
      live.width += (ctx.baseWidth * speedFactor - live.width) * Math.min(1, dt * 14);
      if (dist(live.pts[live.pts.length - 1]!, live.tip) > 2.2) {
        live.pts.push({ ...live.tip });
        live.widths.push(live.width);
      }
      const widths = live.widths.map((w, i) => {
        const taper = Math.min(1, i / 5, (live.widths.length - i) / 4 + 0.35);
        return w * Math.max(0.25, taper);
      });
      ctx.livePathRef.current?.setAttribute("d", outlinePath(live.pts, widths));
      ctx.livePathRef.current?.setAttribute("fill", live.color);
      if (dist(live.tip, live.target) > 0.4 || live.kb || ctx.introRef.current) active = true;
    }

    if (ctx.laserRef.current.length) {
      const fade = ctx.laserFade / ctx.speed;
      ctx.laserRef.current = ctx.laserRef.current.filter((p) => now - p.t < fade);
      const pts = ctx.laserRef.current;
      if (pts.length > 1 && !ctx.still) {
        const widths = pts.map((p, i) => {
          const age = (now - p.t) / fade;
          return (1 - age) * (i / (pts.length - 1)) * 5.2 * px + 0.4 * px;
        });
        ctx.laserPathRef.current?.setAttribute("d", outlinePath(pts, widths));
        active = true;
      } else {
        ctx.laserPathRef.current?.setAttribute("d", "");
        if (pts.length) active = true;
      }
    }

    const spring = ctx.springRef.current;
    if (spring) {
      const stiffness = 190 * ctx.speed * ctx.speed;
      const damping = 2 * 0.72 * Math.sqrt(stiffness);
      let maxDisp = 0;
      spring.pts.forEach((p, i) => {
        const v = spring.vels[i]!;
        const t = spring.target[i]!;
        v.x += ((t.x - p.x) * stiffness - v.x * damping) * dt;
        v.y += ((t.y - p.y) * stiffness - v.y * damping) * dt;
        p.x += v.x * dt;
        p.y += v.y * dt;
        maxDisp = Math.max(maxDisp, dist(p, t));
      });
      ctx.animPathRef.current?.setAttribute(
        "d",
        outlinePath(spring.pts, spring.pts.map(() => spring.width)),
      );
      ctx.animPathRef.current?.setAttribute("fill", spring.color);
      if (maxDisp < 0.2) {
        ctx.springRef.current = null;
        ctx.animPathRef.current?.setAttribute("d", "");
        spring.done();
      } else active = true;
    }

    const intro = ctx.introRef.current;
    if (intro && !intro.cancelled) {
      active = true;
      const shapes: IntroShape[] = introShapes(ctx.vbH, ctx.colors);
      const gaps = [0, 420, 420, 500];
      let t = (now - intro.t0) * ctx.speed;
      let phase = 0;
      while (phase < shapes.length && t > shapes[phase]!.dur + gaps[phase]!) {
        t -= shapes[phase]!.dur + gaps[phase]!;
        phase++;
      }
      if (phase !== intro.phase) {
        const doneShape = shapes[intro.phase]!;
        ctx.liveRef.current = null;
        ctx.livePathRef.current?.setAttribute("d", "");
        ctx.landStroke(doneShape.pts, doneShape.pts.map(() => ctx.baseWidth), doneShape.colorId);
        intro.phase = phase;
      }
      if (phase >= shapes.length) {
        const { from, to } = introLaserRest(ctx.vbH);
        const p = Math.min(1, t / 650);
        const e = 1 - Math.pow(1 - p, 3);
        ctx.cursorRef.current = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e };
        if (!ctx.still) ctx.laserRef.current.push({ ...ctx.cursorRef.current, t: now });
        if (t > 1500) {
          ctx.introRef.current = null;
          ctx.clearToast();
          ctx.cursorVisible.current = false;
        }
      } else {
        const shape = shapes[phase]!;
        const p = Math.min(1, t / shape.dur);
        const count = Math.max(2, Math.floor(shape.pts.length * p));
        const pts = shape.pts.slice(0, count);
        ctx.cursorRef.current = { ...pts[pts.length - 1]! };
        ctx.liveRef.current = {
          pts,
          widths: pts.map(() => ctx.baseWidth),
          tip: { ...ctx.cursorRef.current },
          target: { ...ctx.cursorRef.current },
          width: ctx.baseWidth,
          colorId: shape.colorId,
          color: ctx.colorOf(shape.colorId),
        };
      }
    }

    drawCursor(ctx);
    if (active) schedule();
  };
}
