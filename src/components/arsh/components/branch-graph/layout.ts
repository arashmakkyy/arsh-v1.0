import type {
  BranchGraphBranch,
  BranchGraphCommit,
  BranchGraphLabels,
  BranchGraphPullRequest,
  BranchGraphStrategy,
} from "./types";

export interface GraphRow {
  commit: BranchGraphCommit;
  lane: number;
  /** Branch whose color the dot and its outgoing line carry. */
  colorBranch: string;
  hash: string;
  tags: string[];
  merge: boolean;
  parents: Array<{ id: string; mergeEdge: boolean }>;
}

export interface GraphState {
  rows: GraphRow[];
  summary: string;
}

/** Deterministic preview hashes for the bundled sample history. */
const PREVIEW_HASHES: Record<string, string> = {
  "merge:482": "0e46550",
  "squash:482": "86cedd8",
  "rebase:9f2c1ab": "2068772",
  "rebase:c7a3e52": "4e2a008",
  "rebase:6b04d8e": "94c2bdf",
};

function previewHash(key: string): string {
  const known = PREVIEW_HASHES[key];
  if (known) return known;
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(7, "0").slice(0, 7);
}

const sum = (rows: BranchGraphCommit[], key: "additions" | "deletions" | "files") =>
  rows.reduce((total, c) => total + (c[key] ?? 0), 0);

export function buildStates(
  commits: BranchGraphCommit[],
  branches: BranchGraphBranch[],
  pullRequest: BranchGraphPullRequest,
  labels: BranchGraphLabels,
): Record<BranchGraphStrategy, GraphState> {
  const base = branches[0]?.name ?? "main";
  const laneOf = (name: string) => Math.max(0, branches.findIndex((b) => b.name === name));
  const prCommits = commits.filter((c) => c.branch === pullRequest.branch);
  const rest = commits.filter((c) => c.branch !== pullRequest.branch);
  const prTip = prCommits[0];
  const baseTip = commits.find((c) => c.branch === base);
  const stats = {
    additions: sum(prCommits, "additions"),
    deletions: sum(prCommits, "deletions"),
    files: sum(prCommits, "files"),
  };
  const plural = (n: number) => (n === 1 ? "commit" : "commits");

  const row = (
    commit: BranchGraphCommit,
    lane: number,
    extra?: Partial<GraphRow>,
  ): GraphRow => ({
    commit,
    lane,
    colorBranch: commit.branch,
    hash: commit.hash,
    tags: [],
    merge: (commit.parents?.length ?? 0) > 1,
    parents: (commit.parents ?? []).map((id, i) => ({ id, mergeEdge: i > 0 })),
    ...extra,
  });

  /** Tag the newest visible row of each branch. */
  const tagTips = (rows: GraphRow[], tips: Record<string, string>) => {
    for (const [branch, id] of Object.entries(tips)) {
      const target = rows.find((r) => r.commit.id === id);
      if (target && !target.tags.includes(branch)) target.tags.push(branch);
    }
    for (const r of rows) r.tags.sort((a, b) => laneOf(a) - laneOf(b));
    return rows;
  };

  // Before: history as given.
  const openRows = tagTips(
    commits.map((c) => row(c, laneOf(c.branch))),
    { [base]: baseTip?.id ?? "", [pullRequest.branch]: prTip?.id ?? "" },
  );
  const branchPoint = prCommits[prCommits.length - 1]?.parents?.[0];
  const behind = commits.filter(
    (c) => c.branch !== pullRequest.branch && c.id !== branchPoint &&
      commits.findIndex((x) => x.id === c.id) <
        commits.findIndex((x) => x.id === branchPoint),
  ).length;

  // Merge: a new merge commit on the base lane joins both lines.
  const mergeCommit: BranchGraphCommit = {
    id: "__merge",
    hash: previewHash(`merge:${pullRequest.number}`),
    message: `Merge pull request #${pullRequest.number} from ${pullRequest.branch}`,
    branch: base,
    parents: [baseTip?.id ?? "", prTip?.id ?? ""].filter(Boolean),
    author: prTip?.author ?? { name: "" },
    date: labels.justNow,
    ...stats,
  };
  const mergeRows = tagTips(
    [row(mergeCommit, 0), ...commits.map((c) => row(c, laneOf(c.branch)))],
    { [base]: mergeCommit.id, [pullRequest.branch]: prTip?.id ?? "" },
  );

  // Rebase: pull request commits replay on top of the base tip, new hashes.
  const rebased = prCommits.map((c, i) =>
    row(c, 0, {
      hash: previewHash(`rebase:${c.hash}`),
      parents: [
        { id: prCommits[i + 1]?.id ?? baseTip?.id ?? "", mergeEdge: false },
      ].filter((p) => p.id),
    }),
  );
  const rebaseRows = tagTips(
    [...rebased, ...rest.map((c) => row(c, laneOf(c.branch)))],
    { [base]: prTip?.id ?? "", [pullRequest.branch]: prTip?.id ?? "" },
  );

  // Squash: pull request commits fold into one commit on the base lane.
  const squashCommit: BranchGraphCommit = {
    id: "__squash",
    hash: previewHash(`squash:${pullRequest.number}`),
    message: `${pullRequest.title} (#${pullRequest.number})`,
    branch: pullRequest.branch,
    parents: [baseTip?.id ?? ""].filter(Boolean),
    author: prTip?.author ?? { name: "" },
    date: labels.justNow,
    ...stats,
  };
  const squashRows = tagTips(
    [row(squashCommit, 0), ...rest.map((c) => row(c, laneOf(c.branch)))],
    { [base]: squashCommit.id },
  );

  return {
    open: {
      rows: openRows,
      summary: `${pullRequest.branch} is ${prCommits.length} ${plural(prCommits.length)} ahead of ${base} and ${behind} behind.`,
    },
    merge: {
      rows: mergeRows,
      summary: `A merge commit brings ${prCommits.length} ${plural(prCommits.length)} into ${base} and keeps both lines of history.`,
    },
    rebase: {
      rows: rebaseRows,
      summary: `${prCommits.length} ${plural(prCommits.length)} replayed on top of ${base} with new hashes. History stays in one line.`,
    },
    squash: {
      rows: squashRows,
      summary: `${prCommits.length} ${plural(prCommits.length)} squashed into one commit on ${base}.`,
    },
  };
}

export const LANE_COLORS = [
  "var(--accent)",
  "oklch(from var(--tone-orchid) calc(l * 0.84) calc(c * 1.02) calc(h - 14))",
  "oklch(from var(--tone-teal) calc(l * 1.08) calc(c * 1.25) calc(h + 14))",
  "var(--series-4)",
  "var(--tone-rose)",
  "var(--tone-green)",
];

export function branchColor(
  branches: BranchGraphBranch[],
  name: string,
  accent?: string,
): string {
  const index = branches.findIndex((b) => b.name === name);
  const custom = index >= 0 ? branches[index]?.color : undefined;
  if (custom) return custom;
  if (index <= 0 && accent) return accent;
  return LANE_COLORS[Math.max(0, index) % LANE_COLORS.length] ?? "var(--accent)";
}
