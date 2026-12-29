import {
  CYCLE, SWEEP, clamp01, easeOut, ramp, traceTime,
  type Edge, type Layout, type ServiceNode, type SpanNode,
} from "./geometry";

export type RefMap = Map<string, Element>;

export interface PaintCtx {
  layout: Layout;
  spans: SpanNode[];
  nodes: ServiceNode[];
  edges: Edge[];
  slow?: SpanNode;
  slowPath: Set<string>;
  hover: string | null;
  rtl: boolean;
}

const set = (refs: RefMap, key: string, attr: string, value: string) => {
  const el = refs.get(key);
  if (el && el.getAttribute(attr) !== value) el.setAttribute(attr, value);
};
const style = (refs: RefMap, key: string, prop: string, value: string) => {
  const el = refs.get(key) as HTMLElement | undefined;
  if (el && el.style.getPropertyValue(prop) !== value) el.style.setProperty(prop, value);
};
const num = (v: number) => v.toFixed(2);

/** Paints one frame of the loop. Pure function of cycle time `t` (seconds). */
export function paint(refs: RefMap, ctx: PaintCtx, t: number) {
  const { layout, spans, nodes, edges, slow, slowPath, hover, rtl } = ctx;
  const tt = traceTime(t, layout.total);
  const settle = ramp(t, SWEEP, 0.55);
  const dir = rtl ? -1 : 1;

  const count = refs.get("count");
  if (count) {
    const text = `\u2066${Math.round(tt)} ms\u2069`;
    if (count.textContent !== text) count.textContent = text;
  }
  const phOpacity = t < SWEEP ? ramp(t, 0, 0.25) * (1 - ramp(t, SWEEP - 0.15, 0.3)) : 0;
  style(refs, "playhead", "opacity", num(phOpacity));
  style(refs, "playhead", "transform", `translateX(${num(dir * tt * layout.scale)}px)`);

  for (const span of spans) {
    const i = span.row;
    const appear = easeOut((tt - span.start) / 45);
    const exit = ramp(t, 8.2 + i * 0.07, 0.45);
    const highlighted = span === slow || Boolean(span.error);
    let opacity = appear * (1 - exit);
    if (!highlighted) opacity *= 1 - 0.32 * settle;
    if (hover) opacity *= span.service === hover ? 1 : 0.85;
    const slide = dir * -7 * (1 - appear);
    style(refs, `row-${i}`, "opacity", num(opacity));
    style(refs, `row-${i}`, "transform", `translateX(${num(slide)}px)`);
    style(refs, `name-${i}`, "opacity", num(opacity));
    style(refs, `name-${i}`, "transform", `translateX(${num(slide)}px)`);
    style(refs, `hoverrect-${i}`, "opacity", hover && span.service === hover ? "1" : "0");

    const grown = Math.max(0, Math.min(span.duration, tt - span.start)) * layout.scale;
    const w = num(Math.max(grown, appear > 0 ? 3 : 0));
    set(refs, `bar-${i}`, "width", w);
    set(refs, `accent-${i}`, "width", w);
    const end = span.start + span.duration;
    const endT = (SWEEP * end) / layout.total;
    const decay = t >= endT ? Math.exp(-(t - endT) / 0.35) : 1;
    let accentOpacity = tt >= span.start ? decay : 0;
    if (span === slow) accentOpacity = Math.max(accentOpacity, settle);
    if (hover && span.service === hover) accentOpacity = Math.max(accentOpacity, 0.85);
    style(refs, `accent-${i}`, "opacity", num(accentOpacity));
    if (span.error) {
      set(refs, `errorbar-${i}`, "width", w);
      style(refs, `errorbar-${i}`, "opacity", num(settle));
    }
    const labelOpacity = highlighted ? 0 : clamp01((t - endT) / 0.2) * (1 - exit);
    style(refs, `label-${i}`, "opacity", num(labelOpacity));
  }

  for (const key of ["chip", "badge"]) {
    const pop = easeOut(settle);
    style(refs, key, "opacity", num(settle * (1 - ramp(t, 8.2, 0.4))));
    style(refs, key, "transform", `scale(${num(0.82 + 0.18 * pop)})`);
  }

  edges.forEach((edge, i) => {
    const startT = (SWEEP * edge.span.start) / layout.total;
    const endT = (SWEEP * (edge.span.start + edge.span.duration)) / layout.total;
    const running = t >= startT && t <= Math.max(endT, startT + 0.75);
    const progress = running ? ((t - startT) % 1.8) / 1.8 : t > endT ? 1 : 0;
    const travelling = running;
    const onSlowPath = slowPath.has(`${edge.from}->${edge.to}`);
    let drawOpacity = travelling ? 0.95 : Math.max(0, 0.95 - (t - endT) * 1.4);
    if (onSlowPath) drawOpacity = Math.max(drawOpacity, settle);
    if (hover && (edge.to === hover || edge.from === hover)) drawOpacity = Math.max(drawOpacity, 0.9);
    drawOpacity *= 1 - ramp(t, 8.35, 0.45);
    set(refs, `edge-draw-${i}`, "stroke-dasharray", num(edge.length));
    set(refs, `edge-draw-${i}`, "stroke-dashoffset", num(edge.length * (1 - easeOut(progress))));
    style(refs, `edge-draw-${i}`, "opacity", num(drawOpacity));
    style(refs, `edge-base-${i}`, "opacity", num((progress > 0 ? 1 : 0.55) * (1 - ramp(t, 8.35, 0.45))));
    set(refs, `edge-base-${i}`, "stroke-dasharray", progress > 0 ? "none" : "2 3");
    const packet = refs.get(`packet-${i}`);
    if (packet) {
      const at = easeOut(progress) * (edge.points.length - 1);
      const lo = Math.floor(at);
      const p = edge.points[lo]!;
      const q = edge.points[Math.min(lo + 1, edge.points.length - 1)]!;
      const frac = at - lo;
      const x = p.x + (q.x - p.x) * frac;
      const y = p.y + (q.y - p.y) * frac;
      set(refs, `packet-${i}`, "cx", num(rtl ? layout.width - x : x));
      set(refs, `packet-${i}`, "cy", num(y));
      style(refs, `packet-${i}`, "opacity", travelling ? "1" : "0");
    }
  });

  for (const node of nodes) {
    const firstStart = Math.min(...node.spans.map((s) => s.start));
    const running = node.spans.some((s) => tt >= s.start && tt <= s.start + s.duration);
    const lastEnd = Math.max(...node.spans.map((s) => s.start + s.duration));
    const lastEndT = (SWEEP * lastEnd) / layout.total;
    let active = running ? 1 : t > lastEndT ? Math.exp(-(t - lastEndT) / 0.5) : 0;
    if (slow && node.id === slow.service) active = Math.max(active, settle);
    if (slowPath.has(`node:${node.id}`)) active = Math.max(active, settle);
    if (hover === node.id) active = 1;
    const appeared = tt >= firstStart - 30;
    const exit = ramp(t, 8.3 + node.col * 0.08, 0.45);
    style(refs, `node-${node.id}`, "opacity", num((appeared ? 1 : 0.42) * (1 - exit) * (hover && hover !== node.id ? 0.8 : 1)));
    style(refs, `node-ring-${node.id}`, "opacity", num(active));
    if (node.error) {
      const pop = easeOut(settle);
      style(refs, `errdot-${node.id}`, "opacity", num(settle * (1 - exit)));
      style(refs, `errdot-${node.id}`, "transform", `scale(${num(0.4 + 0.6 * pop)})`);
    }
  }
}

export { CYCLE };
