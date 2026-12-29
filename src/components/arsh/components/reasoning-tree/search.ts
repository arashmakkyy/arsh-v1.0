import type { ReasoningThought } from "./types";

export interface TreeNode {
  id: string;
  thought: ReasoningThought;
  label: string;
  text: string;
  score: number;
  depth: number; // 1..3
  parentId: string | null;
  childIds: string[];
  indexInParent: number;
  siblingCount: number;
}

export interface SearchResult {
  nodes: TreeNode[];
  byId: Map<string, TreeNode>;
  /** Proposed node ids per depth (index 0 = depth 1), in tree order. */
  proposed: string[][];
  /** Kept node ids per depth after pruning (depth 3 keeps only the answer). */
  kept: string[][];
  answerId: string | null;
  pathIds: string[]; // depth1..answer
}

function seededScore(seed: number, id: string): number {
  let hash = seed * 2654435761;
  for (let i = 0; i < id.length; i++) hash = (hash ^ id.charCodeAt(i)) * 16777619;
  const unit = ((hash >>> 0) % 1000) / 1000;
  return Math.round((0.08 + unit * 0.86) * 100) / 100;
}

export function buildSearch(thoughts: ReasoningThought[], beamWidth: number, seed: number): SearchResult {
  const nodes: TreeNode[] = [];
  const byId = new Map<string, TreeNode>();
  const walk = (list: ReasoningThought[], depth: number, parentId: string | null, prefix: string) => {
    if (depth > 3) return;
    list.forEach((thought, index) => {
      const id = thought.id ?? `${prefix}${index}`;
      const node: TreeNode = {
        id,
        thought,
        label: thought.label,
        text: thought.text ?? thought.label,
        score: Math.min(0.99, Math.max(0, thought.score ?? seededScore(seed, id))),
        depth,
        parentId,
        childIds: [],
        indexInParent: index,
        siblingCount: list.length,
      };
      nodes.push(node);
      byId.set(id, node);
      if (parentId) byId.get(parentId)?.childIds.push(id);
      walk(thought.children ?? [], depth + 1, id, `${id}.`);
    });
  };
  walk(thoughts, 1, null, "");

  const proposed: string[][] = [[], [], []];
  const kept: string[][] = [[], [], []];
  let frontier = nodes.filter((n) => n.depth === 1).map((n) => n.id);
  for (let depth = 0; depth < 3; depth++) {
    proposed[depth] = frontier;
    const sorted = [...frontier].sort((a, b) => (byId.get(b)?.score ?? 0) - (byId.get(a)?.score ?? 0));
    const keepCount = depth === 2 ? Math.min(1, sorted.length) : Math.min(beamWidth, sorted.length);
    kept[depth] = sorted.slice(0, keepCount);
    const keptSet = new Set(kept[depth]);
    frontier = nodes
      .filter((n) => n.depth === depth + 2 && n.parentId !== null && keptSet.has(n.parentId))
      .map((n) => n.id);
  }
  const answerId = kept[2]?.[0] ?? kept[1]?.[0] ?? kept[0]?.[0] ?? null;
  const pathIds: string[] = [];
  let cursor = answerId;
  while (cursor) {
    pathIds.unshift(cursor);
    cursor = byId.get(cursor)?.parentId ?? null;
  }
  return { nodes, byId, proposed, kept, answerId, pathIds };
}

/** Node fate at a given step (0..9). */
export type Fate = "hidden" | "proposed" | "scored" | "kept" | "pruned" | "path" | "answer";

export function fateAt(result: SearchResult, node: TreeNode, step: number): Fate {
  const depthIndex = node.depth - 1;
  const proposeStep = 1 + depthIndex * 3;
  if (step < proposeStep || !result.proposed[depthIndex]?.includes(node.id)) return "hidden";
  if (step === proposeStep) return "proposed";
  if (step === proposeStep + 1) return "scored";
  if (step >= 9) {
    if (node.id === result.answerId) return "answer";
    if (result.pathIds.includes(node.id)) return "path";
  }
  return result.kept[depthIndex]?.includes(node.id) ? "kept" : "pruned";
}

/**
 * Wide-layout row centers (px, relative to stage top) for proposed nodes.
 * Children center under their parent; a depth that would overlap is laid
 * out sequentially, centered on the stage, and depth 1 then re-centers
 * over its proposed children.
 */
export function wideRows(result: SearchResult, centerY: number, pitch = 62): Map<string, number> {
  const rows = new Map<string, number>();
  const sequential = (ids: string[]) =>
    ids.map((_, i) => centerY + (i - (ids.length - 1) / 2) * pitch);
  const place = (ids: string[], centers: number[]) => {
    const sorted = [...centers].sort((a, b) => a - b);
    const collides = sorted.some((v, i) => i > 0 && v - (sorted[i - 1] as number) < pitch - 0.5);
    const final = collides ? sequential(ids) : centers;
    ids.forEach((id, i) => rows.set(id, final[i] as number));
  };
  const depth1 = result.proposed[0] ?? [];
  place(depth1, sequential(depth1));
  for (let depth = 2; depth <= 3; depth++) {
    const ids = result.proposed[depth - 1] ?? [];
    const centers = ids.map((id) => {
      const node = result.byId.get(id);
      const parentRow = node?.parentId ? rows.get(node.parentId) : undefined;
      if (!node || parentRow === undefined) return centerY;
      const siblings = (result.byId.get(node.parentId as string)?.childIds ?? []).filter((c) =>
        ids.includes(c),
      );
      const index = siblings.indexOf(id);
      return parentRow + (index - (siblings.length - 1) / 2) * pitch;
    });
    place(ids, centers);
    if (depth === 2) {
      for (const id of depth1) {
        const childRows = (result.byId.get(id)?.childIds ?? [])
          .filter((c) => rows.has(c))
          .map((c) => rows.get(c) as number);
        if (childRows.length > 0)
          rows.set(id, childRows.reduce((a, b) => a + b, 0) / childRows.length);
      }
    }
  }
  return rows;
}

/** Depth-first order of proposed nodes for the narrow outline. */
export function outlineOrder(result: SearchResult): TreeNode[] {
  const proposedSet = new Set(result.proposed.flat());
  return result.nodes.filter((node) => proposedSet.has(node.id));
}
