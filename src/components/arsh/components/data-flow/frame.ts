import {
  clamp01,
  destIncluded,
  easeLeg,
  edgeFade,
  processedCount,
  recordStates,
  type RecordState,
} from "./engine";
import { pointAt, type Layout, type SampledPath } from "./geometry";
import type { DataFlowDestination, HoverTarget } from "./types";

export interface FrameRefs {
  ring: SVGGElement | null;
  pulse: SVGRectElement | null;
  portHits: (SVGCircleElement | null)[];
  inTrails: (SVGPathElement | null)[];
  morphGroups: (SVGGElement | null)[];
  rawRects: (SVGRectElement | null)[];
  morphDone: (SVGRectElement | null)[];
  outTrails: (SVGPathElement | null)[][];
  outGroups: (SVGGElement | null)[][];
  chips: (HTMLDivElement | null)[];
  count: HTMLSpanElement | null;
}

const TRAIL_PX = 42;

function setAttr(el: Element | null, name: string, value: string, cache: Map<string, string>, key: string) {
  if (!el || cache.get(key) === value) return;
  cache.set(key, value);
  el.setAttribute(name, value);
}

function trail(
  el: SVGPathElement | null,
  path: SampledPath,
  head: number,
  opacity: number,
  cache: Map<string, string>,
  key: string,
) {
  const len = (TRAIL_PX / path.total) * 1000;
  const start = Math.max(0, head * 1000 - len);
  const visible = head * 1000 - start;
  setAttr(el, "stroke-dasharray", `${visible.toFixed(1)} 2000`, cache, `${key}d`);
  setAttr(el, "stroke-dashoffset", `${(-start).toFixed(1)}`, cache, `${key}o`);
  setAttr(el, "opacity", opacity.toFixed(3), cache, `${key}p`);
}

export interface FrameContext {
  layout: Layout;
  inSampled: SampledPath[];
  inPathDs: string[];
  outSampled: SampledPath[];
  destinations: DataFlowDestination[];
  sourceCount: number;
  countStart: number;
  hover: HoverTarget;
  accent: string;
  cache: Map<string, string>;
  ringAngle: { value: number };
}

function dimFor(ctx: FrameContext, rec: RecordState, destIndex?: number): number {
  const { hover } = ctx;
  if (!hover || hover.kind === "core") return 1;
  if (hover.kind === "source") return rec.source === hover.index ? 1 : 0.25;
  if (destIndex !== undefined) return destIndex === hover.index ? 1 : 0.25;
  return destIncluded(rec.spawn, ctx.destinations[hover.index]?.share) ? 1 : 0.25;
}

/** Writes one frame of the flow straight to the DOM; no React rendering. */
export function drawFrame(refs: FrameRefs, ctx: FrameContext, time: number, dt: number) {
  const { layout, cache } = ctx;
  const records = recordStates(time, ctx.sourceCount);
  const morphing = records.some((r) => r.phase === "morph");
  ctx.ringAngle.value = (ctx.ringAngle.value + dt * (morphing ? 95 : 24)) % 360;
  const c = layout.core.center;
  setAttr(refs.ring, "transform", `translate(${c.x} ${c.y}) rotate(${ctx.ringAngle.value.toFixed(1)})`, cache, "ring");

  // Core pulse: widens and fades as each record morphs.
  const morph = records.find((r) => r.phase === "morph" || (r.phase === "out" && r.t < 0.35));
  const pulseT = morph ? (morph.phase === "morph" ? morph.t * 0.55 : 0.55 + morph.t * 0.45) : 1;
  setAttr(refs.pulse, "transform", `translate(${c.x} ${c.y}) scale(${(1 + pulseT * 0.09).toFixed(3)})`, cache, "pulseT");
  setAttr(refs.pulse, "opacity", (morph ? 0.45 * (1 - pulseT) : 0).toFixed(3), cache, "pulseO");

  const portGlow = new Array(ctx.sourceCount + ctx.destinations.length).fill(0) as number[];

  for (const rec of records) {
    const dim = dimFor(ctx, rec);
    const inPath = ctx.inSampled[rec.source] as SampledPath;
    // In leg: hollow dot with a short trail that stops at the core outline.
    if (rec.phase === "in") {
      setAttr(refs.inTrails[rec.slot] ?? null, "d", ctx.inPathDs[rec.source] ?? "", cache, `itd${rec.slot}`);
      const f = easeLeg(rec.t) * inPath.coreFraction;
      const p = pointAt(inPath, f);
      const op = edgeFade(rec.t) * dim;
      setAttr(refs.morphGroups[rec.slot] ?? null, "transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`, cache, `g${rec.slot}`);
      setAttr(refs.morphGroups[rec.slot] ?? null, "opacity", op.toFixed(3), cache, `gp${rec.slot}`);
      setAttr(refs.rawRects[rec.slot] ?? null, "opacity", "1", cache, `r${rec.slot}`);
      setAttr(refs.morphDone[rec.slot] ?? null, "opacity", "0", cache, `m${rec.slot}`);
      trail(refs.inTrails[rec.slot] ?? null, inPath, f, op * 0.8, cache, `it${rec.slot}`);
      if (rec.t < 0.3) portGlow[rec.source] = Math.max(portGlow[rec.source] ?? 0, 1 - rec.t / 0.3);
    } else {
      trail(refs.inTrails[rec.slot] ?? null, inPath, 0, 0, cache, `it${rec.slot}`);
    }
    // Morph: swell slightly at the center, hollow dot becomes accent square.
    if (rec.phase === "morph") {
      const scale = 1 + Math.sin(rec.t * Math.PI) * 0.18;
      setAttr(refs.morphGroups[rec.slot] ?? null, "transform", `translate(${c.x} ${c.y}) scale(${scale.toFixed(3)})`, cache, `g${rec.slot}`);
      setAttr(refs.morphGroups[rec.slot] ?? null, "opacity", dim.toFixed(3), cache, `gp${rec.slot}`);
      setAttr(refs.rawRects[rec.slot] ?? null, "opacity", (1 - rec.t).toFixed(3), cache, `r${rec.slot}`);
      setAttr(refs.morphDone[rec.slot] ?? null, "opacity", rec.t.toFixed(3), cache, `m${rec.slot}`);
    } else if (rec.phase !== "in") {
      setAttr(refs.morphGroups[rec.slot] ?? null, "opacity", "0", cache, `gp${rec.slot}`);
    }
    // Out leg: one copy per included destination, splitting from the core.
    ctx.destinations.forEach((dest, j) => {
      const group = refs.outGroups[rec.slot]?.[j] ?? null;
      const trailEl = refs.outTrails[rec.slot]?.[j] ?? null;
      const outPath = ctx.outSampled[j] as SampledPath;
      if (rec.phase === "out" && destIncluded(rec.spawn, dest.share)) {
        const f = outPath.coreFraction + easeLeg(rec.t) * (1 - outPath.coreFraction);
        const p = pointAt(outPath, f);
        const split = clamp01(rec.t / 0.18);
        const land = rec.t > 0.92 ? 1 - (rec.t - 0.92) / 0.08 : 1;
        const op = split * land * dimFor(ctx, rec, j);
        const scale = rec.t > 0.92 ? 1 - ((rec.t - 0.92) / 0.08) * 0.58 : 1;
        setAttr(group, "transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${scale.toFixed(3)})`, cache, `og${rec.slot}-${j}`);
        setAttr(group, "opacity", op.toFixed(3), cache, `ogp${rec.slot}-${j}`);
        const head = Math.max(outPath.coreFraction, f);
        const trailStart = Math.max(outPath.coreFraction, head - TRAIL_PX / outPath.total);
        trail(trailEl, outPath, head, op * 0.9, cache, `ot${rec.slot}-${j}`);
        if (trailStart > head) trail(trailEl, outPath, head, 0, cache, `ot${rec.slot}-${j}`);
        if (rec.t > 0.8) {
          const idx = ctx.sourceCount + j;
          portGlow[idx] = Math.max(portGlow[idx] ?? 0, (rec.t - 0.8) / 0.2);
        }
      } else {
        setAttr(group, "opacity", "0", cache, `ogp${rec.slot}-${j}`);
        trail(trailEl, outPath, 0, 0, cache, `ot${rec.slot}-${j}`);
      }
    });
  }

  portGlow.forEach((glow, i) => {
    setAttr(refs.portHits[i] ?? null, "fill-opacity", (glow * 0.97).toFixed(3), cache, `port${i}`);
    const chip = refs.chips[i];
    const hovered =
      ctx.hover &&
      ((ctx.hover.kind === "source" && ctx.hover.index === i) ||
        (ctx.hover.kind === "destination" && ctx.sourceCount + ctx.hover.index === i));
    if (chip && glow > 0.02 && !hovered) {
      chip.style.borderColor = `color-mix(in oklab, ${ctx.accent} ${Math.round(glow * 55)}%, var(--border))`;
    } else if (chip && chip.style.borderColor) {
      chip.style.borderColor = "";
    }
  });

  if (refs.count) {
    const text = processedCount(time, ctx.countStart).toLocaleString("en-US");
    if (refs.count.textContent !== text) refs.count.textContent = text;
  }
}

/** Reduced-motion still frame: a raw record on each in path, a processed one on each out path. */
export function drawStill(refs: FrameRefs, ctx: FrameContext) {
  const { layout, cache } = ctx;
  const c = layout.core.center;
  setAttr(refs.ring, "transform", `translate(${c.x} ${c.y}) rotate(40)`, cache, "ring");
  setAttr(refs.pulse, "opacity", "0", cache, "pulseO");
  ctx.inSampled.forEach((path, i) => {
    const slot = i % (refs.morphGroups.length || 1);
    const f = path.coreFraction * 0.55;
    const p = pointAt(path, f);
    setAttr(refs.morphGroups[slot] ?? null, "transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`, cache, `g${slot}`);
    setAttr(refs.morphGroups[slot] ?? null, "opacity", "1", cache, `gp${slot}`);
    setAttr(refs.rawRects[slot] ?? null, "opacity", "1", cache, `r${slot}`);
    setAttr(refs.morphDone[slot] ?? null, "opacity", "0", cache, `m${slot}`);
    trail(refs.inTrails[slot] ?? null, path, f, 0.8, cache, `it${slot}`);
  });
  ctx.outSampled.forEach((path, j) => {
    const f = path.coreFraction + (1 - path.coreFraction) * 0.55;
    const p = pointAt(path, f);
    setAttr(refs.outGroups[0]?.[j] ?? null, "transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`, cache, `og0-${j}`);
    setAttr(refs.outGroups[0]?.[j] ?? null, "opacity", "1", cache, `ogp0-${j}`);
    trail(refs.outTrails[0]?.[j] ?? null, path, f, 0.9, cache, `ot0-${j}`);
  });
  if (refs.count) refs.count.textContent = ctx.countStart.toLocaleString("en-US");
}
