import { journeyLinks, journeyNodes, linkCount } from "./data";
import type { JourneyNodeId, JourneySegment } from "./types";

export const NODE_W = 8;
export const LABEL_H = 40;
export const NODE_GAP = 44;

export interface NodeBox { id: JourneyNodeId; x: number; y: number; h: number; stage: number; index: number }
export interface LinkBox {
  key: string; from: JourneyNodeId; to: JourneyNodeId; tone: "accent" | "success";
  count: number; x0: number; x1: number; y0: number; y1: number; h: number;
}

export function layout(seg: JourneySegment, width: number, plotH: number) {
  const scale = plotH / seg.counts.visited;
  const colX = (stage: number) => (stage * (width - NODE_W)) / 4;
  const nodes = new Map<JourneyNodeId, NodeBox>();
  const stageSeen = new Map<number, number>();
  journeyNodes.forEach((n, index) => {
    const seen = stageSeen.get(n.stage) ?? 0;
    stageSeen.set(n.stage, seen + 1);
    const first = journeyNodes.find((m) => m.stage === n.stage)!;
    const y = seen === 0 ? LABEL_H : LABEL_H + seg.counts[first.id] * scale + NODE_GAP;
    nodes.set(n.id, { id: n.id, x: colX(n.stage), y, h: seg.counts[n.id] * scale, stage: n.stage, index });
  });
  const srcUsed = new Map<string, number>();
  const dstUsed = new Map<string, number>();
  const links: LinkBox[] = journeyLinks.map((l) => {
    const count = linkCount(seg, l.from, l.to);
    const h = count * scale;
    const s = nodes.get(l.from)!;
    const t = nodes.get(l.to)!;
    const y0 = s.y + (srcUsed.get(l.from) ?? 0);
    const y1 = t.y + (dstUsed.get(l.to) ?? 0);
    srcUsed.set(l.from, (srcUsed.get(l.from) ?? 0) + h);
    dstUsed.set(l.to, (dstUsed.get(l.to) ?? 0) + h);
    return { key: `${l.from}>${l.to}`, from: l.from, to: l.to, tone: l.tone, count,
      x0: s.x + NODE_W, x1: t.x, y0, y1, h };
  });
  return { nodes, links, scale };
}

const f = (n: number) => n.toFixed(2);
export function ribbonPath(x0: number, x1: number, y0: number, y1: number, h: number) {
  const mid = (x0 + x1) / 2;
  const hh = Math.max(h, 0.75);
  return `M${f(x0)} ${f(y0)}C${f(mid)} ${f(y0)} ${f(mid)} ${f(y1)} ${f(x1)} ${f(y1)}` +
    `V${f(y1 + hh)}C${f(mid)} ${f(y1 + hh)} ${f(mid)} ${f(y0 + hh)} ${f(x0)} ${f(y0 + hh)}Z`;
}

/** Cohort amount flowing through every link when tracing a node or a link. */
export function cohortAmounts(seg: JourneySegment, seedNode: JourneyNodeId | null, seedLink: string | null) {
  const amounts = new Map<string, number>();
  const nodeAmt = new Map<JourneyNodeId, number>();
  const setLink = (key: string, v: number) => amounts.set(key, Math.max(amounts.get(key) ?? 0, v));
  if (seedLink) {
    const l = journeyLinks.find((x) => `${x.from}>${x.to}` === seedLink)!;
    const c = linkCount(seg, l.from, l.to);
    setLink(seedLink, c);
    nodeAmt.set(l.to, c);
    // upstream seed: amount arriving at source through this link
    const upAmt = new Map<JourneyNodeId, number>([[l.from, c]]);
    for (let i = journeyLinks.length - 1; i >= 0; i--) {
      const x = journeyLinks[i]!;
      const amt = upAmt.get(x.to);
      if (amt == null || `${x.from}>${x.to}` === seedLink) continue;
      const v = amt * (linkCount(seg, x.from, x.to) / seg.counts[x.to]);
      setLink(`${x.from}>${x.to}`, v);
      upAmt.set(x.from, (upAmt.get(x.from) ?? 0) + v);
    }
  } else if (seedNode) {
    nodeAmt.set(seedNode, seg.counts[seedNode]);
    const upAmt = new Map<JourneyNodeId, number>([[seedNode, seg.counts[seedNode]]]);
    for (let i = journeyLinks.length - 1; i >= 0; i--) {
      const x = journeyLinks[i]!;
      const amt = upAmt.get(x.to);
      if (amt == null) continue;
      const v = amt * (linkCount(seg, x.from, x.to) / seg.counts[x.to]);
      setLink(`${x.from}>${x.to}`, v);
      upAmt.set(x.from, (upAmt.get(x.from) ?? 0) + v);
    }
  } else return amounts;
  for (const x of journeyLinks) {
    const amt = nodeAmt.get(x.from);
    if (amt == null) continue;
    const v = amt * (linkCount(seg, x.from, x.to) / seg.counts[x.from]);
    if (v > 0) {
      setLink(`${x.from}>${x.to}`, v);
      nodeAmt.set(x.to, (nodeAmt.get(x.to) ?? 0) + v);
    }
  }
  return amounts;
}
