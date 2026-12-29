import type { Layout } from "./layout";

export type Focus =
  | { type: "node"; id: string }
  | { type: "link"; source: string; target: string };

export interface Trace {
  nodeAmount: Map<string, number>;
  linkAmount: Map<string, number>;
  hueIndex: number;
}

/** Pour the focused share through the whole journey (mixing assumption). */
export function traceFlow(layout: Layout, focus: Focus): Trace {
  const nodeAmount = new Map<string, number>();
  const linkAmount = new Map<string, number>();
  const add = (map: Map<string, number>, k: string, v: number) =>
    map.set(k, (map.get(k) ?? 0) + v);
  let focusColumn: number;
  let seedId: string;
  if (focus.type === "node") {
    const node = layout.byId.get(focus.id)!;
    nodeAmount.set(focus.id, node.value);
    focusColumn = node.column;
    seedId = focus.id;
  } else {
    const link = layout.links.find(
      (l) => l.source === focus.source && l.target === focus.target,
    )!;
    linkAmount.set(link.key, link.value);
    add(nodeAmount, focus.source, link.value);
    add(nodeAmount, focus.target, link.value);
    focusColumn = layout.byId.get(focus.source)!.column;
    seedId = focus.source;
  }
  const byColAsc = [...layout.nodes].sort((a, b) => a.column - b.column);
  // Forward from the focus column onward.
  for (const node of byColAsc) {
    if (node.column < focusColumn) continue;
    const amount = nodeAmount.get(node.id) ?? 0;
    if (!amount || !node.outflow) continue;
    if (focus.type === "link" && node.id === focus.source) continue;
    for (const l of layout.links.filter((x) => x.source === node.id)) {
      const share = (amount * l.value) / node.outflow;
      add(linkAmount, l.key, share);
      add(nodeAmount, l.target, share);
    }
  }
  // Backward from the focus column to the sources.
  const backColumn =
    focus.type === "link"
      ? layout.byId.get(focus.target)!.column
      : focusColumn;
  for (const node of [...byColAsc].reverse()) {
    if (node.column > backColumn) continue;
    const amount = nodeAmount.get(node.id) ?? 0;
    if (!amount || !node.inflow) continue;
    if (focus.type === "link" && node.id === focus.target) continue;
    for (const l of layout.links.filter((x) => x.target === node.id)) {
      const share = (amount * l.value) / node.inflow;
      add(linkAmount, l.key, share);
      add(nodeAmount, l.source, share);
    }
  }
  // Hue: dominant first-column ancestor of the seed.
  let hueIndex = 0;
  const seed = layout.byId.get(seedId)!;
  if (seed.column === 0) {
    hueIndex = seed.index;
  } else {
    const amounts = new Map<string, number>([[seedId, 1]]);
    for (const node of [...byColAsc].reverse()) {
      const amount = amounts.get(node.id) ?? 0;
      if (!amount || !node.inflow) continue;
      for (const l of layout.links.filter((x) => x.target === node.id)) {
        add(amounts, l.source, (amount * l.value) / node.inflow);
      }
    }
    let best = -1;
    for (const node of layout.nodes.filter((n) => n.column === 0)) {
      const v = amounts.get(node.id) ?? 0;
      if (v > best) {
        best = v;
        hueIndex = node.index;
      }
    }
  }
  return { nodeAmount, linkAmount, hueIndex };
}
