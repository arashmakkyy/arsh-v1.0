import { GitCommitHorizontal } from "lucide-react";
import { motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { GraphRow } from "./layout";
import type { BranchGraphAuthor, BranchGraphLabels, BranchGraphStrategy } from "./types";

const ORB_PALETTES = [
  ["var(--tone-rose)", "var(--tone-orchid)"],
  ["var(--tone-green)", "var(--tone-teal)"],
  ["var(--tone-teal)", "var(--tone-sky)"],
  ["var(--tone-sky)", "var(--tone-violet)"],
  ["var(--tone-rose)", "var(--tone-amber)"],
  ["var(--tone-sky)", "var(--tone-violet)"],
] as const;

export function AuthorAvatar({ author, size = 20 }: { author: BranchGraphAuthor; size?: number }) {
  if (author.avatar) {
    return (
      <img
        src={author.avatar}
        alt=""
        width={size}
        height={size}
        className="flex-none rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  let hash = 7;
  for (let i = 0; i < author.name.length; i++) hash = (hash * 33 + author.name.charCodeAt(i)) >>> 0;
  const [a, b] = ORB_PALETTES[hash % ORB_PALETTES.length] ?? ORB_PALETTES[0];
  return (
    <span
      aria-hidden
      className="relative flex-none overflow-hidden rounded-full"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 34% 26%, color-mix(in oklab, ${a} 14%, white) 0%, color-mix(in oklab, ${a} 50%, white) 45%, color-mix(in oklab, ${b} 58%, white) 84%, color-mix(in oklab, ${b} 72%, white) 100%)`,
        boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${b} 50%, white), inset 0 -3px 5px color-mix(in oklab, ${b} 38%, transparent)`,
      }}
    >
      <span
        className="absolute inset-0 rounded-full"
        style={{
          boxShadow: `inset 1.5px 1.5px 2px color-mix(in oklab, white 72%, transparent), inset -1px -2px 3px color-mix(in oklab, ${a} 50%, white)`,
        }}
      />
      <span
        className="absolute rounded-full"
        style={{
          insetInlineStart: "21%",
          top: "7%",
          width: "27%",
          height: "72%",
          background:
            "linear-gradient(180deg, color-mix(in oklab, white 92%, transparent) 0%, color-mix(in oklab, white 42%, transparent) 55%, transparent 100%)",
          filter: "blur(0.6px)",
          transform: "rotate(7deg)",
        }}
      />
      <span
        className="absolute rounded-full"
        style={{
          insetInlineStart: "24%",
          top: "9%",
          width: "17%",
          height: "17%",
          background: "radial-gradient(circle, white 0%, transparent 72%)",
        }}
      />
    </span>
  );
}

export function BranchTag({ name, color }: { name: string; color: string }) {
  return (
    <span
      className="inline-flex h-[22px] flex-none items-center rounded-full px-2 text-xs font-medium leading-none"
      style={{
        background: `color-mix(in oklab, ${color} 13%, transparent)`,
        color: `color-mix(in oklab, ${color} 78%, var(--foreground))`,
      }}
    >
      <bdi>{name}</bdi>
    </span>
  );
}

function DiffBlocks({ additions, deletions }: { additions: number; deletions: number }) {
  const total = additions + deletions;
  const green = total === 0 ? 0 : Math.round((additions / total) * 5);
  return (
    <span aria-hidden className="flex flex-none gap-[2px]">
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className="h-2 w-2 rounded-[2px]"
          style={{
            background:
              total === 0
                ? "var(--border-strong)"
                : i < green
                  ? "var(--tone-green)"
                  : "var(--tone-rose)",
          }}
        />
      ))}
    </span>
  );
}

export function CommitCard({ row, labels }: { row: GraphRow; labels: BranchGraphLabels }) {
  const c = row.commit;
  const additions = c.additions ?? 0;
  const deletions = c.deletions ?? 0;
  const files = c.files ?? 0;
  return (
    <div className="w-[340px] max-w-full rounded-[18px] border border-border-subtle bg-surface px-4 py-3 shadow-[0_16px_36px_-10px_rgb(0_0_0/0.16),0_2px_6px_-2px_rgb(0_0_0/0.05)]">
      <p className="text-[13px] font-medium leading-[1.45] text-foreground">
        <bdi>{c.message}</bdi>
      </p>
      {c.body ? (
        <p className="mt-1 text-[13px] leading-[1.45] text-secondary">
          <bdi>{c.body}</bdi>
        </p>
      ) : null}
      <div className="mt-2 flex items-center gap-2">
        <AuthorAvatar author={c.author} />
        <span className="text-[13px] leading-none text-foreground">
          <bdi>{c.author.name}</bdi>
        </span>
        <span aria-hidden className="text-xs text-muted">·</span>
        <span className="text-[13px] leading-none text-muted">{c.date}</span>
      </div>
      <div className="mt-2.5 flex items-center gap-2.5 border-t border-border-subtle pt-2">
        <GitCommitHorizontal aria-hidden size={14} className="flex-none text-muted" />
        <span dir="ltr" className="font-mono text-xs leading-none text-secondary">
          {row.hash}
        </span>
        <span dir="ltr" className="text-xs font-medium leading-none text-[color-mix(in_oklab,var(--tone-green)_82%,var(--foreground))]">
          +{additions}
        </span>
        <span dir="ltr" className="text-xs font-medium leading-none text-[color-mix(in_oklab,var(--tone-rose)_88%,var(--foreground))]">
          −{deletions}
        </span>
        <DiffBlocks additions={additions} deletions={deletions} />
        <span className="ms-auto text-xs leading-none text-muted">
          {files} {files === 1 ? labels.file : labels.files}
        </span>
      </div>
    </div>
  );
}

export function StrategyControl(props: {
  strategies: BranchGraphStrategy[];
  value: BranchGraphStrategy;
  labels: BranchGraphLabels;
  reduced: boolean;
  onPick: (strategy: BranchGraphStrategy) => void;
}) {
  const text: Record<BranchGraphStrategy, string> = {
    open: props.labels.before,
    merge: props.labels.merge,
    rebase: props.labels.rebase,
    squash: props.labels.squash,
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const index = props.strategies.indexOf(props.value);
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = index + 1;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = props.strategies.length - 1;
    if (next === null) return;
    event.preventDefault();
    const wrapped = props.strategies[(next + props.strategies.length) % props.strategies.length];
    if (wrapped) {
      props.onPick(wrapped);
      const el = event.currentTarget.querySelector<HTMLElement>(`[data-strategy="${wrapped}"]`);
      el?.focus();
    }
  };
  return (
    <div
      role="radiogroup"
      aria-label="Merge strategy"
      onKeyDown={onKeyDown}
      className="flex flex-none rounded-full bg-surface-muted p-[3px] max-[600px]:w-full"
    >
      {props.strategies.map((strategy) => {
        const active = strategy === props.value;
        return (
          <button
            key={strategy}
            type="button"
            role="radio"
            aria-checked={active}
            data-strategy={strategy}
            tabIndex={active ? 0 : -1}
            onClick={() => props.onPick(strategy)}
            className={`relative h-8 cursor-pointer rounded-full px-3 text-[13px] leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-[600px]:flex-1 ${
              active ? "text-accent" : "text-secondary hover:text-foreground"
            }`}
          >
            {active ? (
              <motion.span
                layoutId="branch-graph-seg-thumb"
                transition={pickTransition(props.reduced, motionTokens.spring.responsive)}
                className="absolute inset-0 rounded-full bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
              />
            ) : null}
            <span className="relative">{text[strategy]}</span>
          </button>
        );
      })}
    </div>
  );
}
