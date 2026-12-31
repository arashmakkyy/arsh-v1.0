import { useState, type ReactNode } from "react";
import { Check, Copy, Flag, LoaderCircle, RotateCcw, TriangleAlert } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "./cn";
import { motionTokens } from "./motion";
import type { ArenaModel } from "./types";

export type PaneStatus = "thinking" | "writing" | "done" | "first" | "stopped" | "failed";

const STATUS: Record<PaneStatus, { label: string; cls: string; icon: ReactNode }> = {
  thinking: { label: "Thinking", cls: "border-border text-secondary", icon: <LoaderCircle size={12} strokeWidth={1.5} className="animate-spin" /> },
  writing: { label: "Writing", cls: "border-border text-secondary", icon: <LoaderCircle size={12} strokeWidth={1.5} className="animate-spin" /> },
  done: { label: "Done", cls: "border-[color:color-mix(in_oklab,var(--success)_35%,transparent)] bg-[color:color-mix(in_oklab,var(--success)_8%,var(--surface))] text-[color:var(--success)]", icon: <Check size={12} strokeWidth={1.5} /> },
  first: { label: "Finished first", cls: "border-[color:color-mix(in_oklab,var(--ma-accent)_35%,transparent)] bg-[color:color-mix(in_oklab,var(--ma-accent)_8%,var(--surface))] text-[color:var(--ma-accent)]", icon: <Flag size={12} strokeWidth={1.5} /> },
  stopped: { label: "Stopped", cls: "border-border text-secondary", icon: <TriangleAlert size={12} strokeWidth={1.5} /> },
  failed: { label: "Failed", cls: "border-[color:color-mix(in_oklab,var(--danger)_35%,transparent)] text-[color:var(--danger)]", icon: <TriangleAlert size={12} strokeWidth={1.5} /> },
};

export function StatusPill({ status, short }: { status: PaneStatus; short?: boolean }) {
  const s = STATUS[status];
  return (
    <span className={cn("inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border px-2 text-xs leading-4 whitespace-nowrap", s.cls)}>
      {s.icon}
      <span className={cn((status === "thinking" || status === "writing") && "animate-pulse")}>
        {short && status === "first" ? "First" : s.label}
      </span>
    </span>
  );
}

function inline(text: string, key: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i} className="font-medium">{part.slice(2, -2)}</strong>;
    if (part.startsWith("`")) return <code key={i} className="rounded-md border border-border-subtle bg-surface-muted px-[0.36em] py-[0.08em] font-mono text-[0.84em] leading-[1.6]">{part.slice(1, -1)}</code>;
    return <span key={`${key}-${i}`}>{part}</span>;
  });
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="group overflow-hidden rounded-[14px] bg-surface-muted" dir="ltr">
      <div className="flex items-center justify-between px-3.5 pt-2.5 text-xs text-muted">
        <span>{lang || "code"}</span>
        <button type="button" aria-label="Copy code"
          className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 opacity-0 outline-none transition group-hover:opacity-100 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[color:var(--ma-accent)]"
          onClick={() => { void navigator.clipboard?.writeText(code).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1600); }}>
          {copied ? <Check size={12} strokeWidth={1.5} /> : <Copy size={12} strokeWidth={1.5} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="px-3.5 pt-[1px] pb-[17px] font-mono text-xs leading-[19.2px] break-words whitespace-pre-wrap"><code>{code}</code></pre>
    </div>
  );
}

/** Minimal markdown: paragraphs, bullet lists, fenced code, bold, inline code. */
export function AnswerBody({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  const lines = text.split("\n");
  let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? "";
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const buf: string[] = [];
      i += 1;
      while (i < lines.length && !(lines[i] ?? "").startsWith("```")) { buf.push(lines[i] ?? ""); i += 1; }
      i += 1;
      blocks.push(<CodeBlock key={blocks.length} lang={lang} code={buf.join("\n")} />);
    } else if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && (lines[i] ?? "").startsWith("- ")) { items.push((lines[i] ?? "").slice(2)); i += 1; }
      blocks.push(
        <ul key={blocks.length} className="list-disc space-y-1.5 ps-[18px] marker:text-muted">
          {items.map((item, j) => <li key={j} className="ps-[2.6px]">{inline(item, `li${j}`)}</li>)}
        </ul>,
      );
    } else if (line.trim()) {
      const buf = [line];
      i += 1;
      while (i < lines.length && (lines[i] ?? "").trim() && !(lines[i] ?? "").startsWith("- ") && !(lines[i] ?? "").startsWith("```")) { buf.push(lines[i] ?? ""); i += 1; }
      blocks.push(<p key={blocks.length}>{inline(buf.join(" "), `p${blocks.length}`)}</p>);
    } else i += 1;
  }
  return <div className="space-y-2.5 text-[13px] leading-[20.8px]">{blocks}</div>;
}

export interface Standing { wins: number; ties: number; losses: number }

export function winRate(s: Standing): number {
  const games = s.wins + s.ties + s.losses;
  return games === 0 ? 0 : (s.wins + s.ties / 2) / games;
}

export function Leaderboard({ models, standings, votes, onReset }: {
  models: ArenaModel[];
  standings: Record<string, Standing>;
  votes: number;
  onReset: () => void;
}) {
  const rows = [...models]
    .map((m) => ({ m, s: standings[m.id] ?? { wins: 0, ties: 0, losses: 0 } }))
    .filter(({ s }) => s.wins + s.ties + s.losses > 0)
    .sort((a, b) => winRate(b.s) - winRate(a.s) || (b.s.wins - a.s.wins))
    .slice(0, 5);
  return (
    <div className="w-[320px] max-w-[calc(100vw-32px)] rounded-[20px] border border-border bg-surface px-4 pt-3.5 pb-2 shadow-[0_8px_24px_-8px_oklch(0_0_0/0.1),0_1px_3px_oklch(0_0_0/0.035)]">
      <div className="flex items-baseline justify-between">
        <h3 className="text-[13px] leading-[14.3px] font-medium">Leaderboard</h3>
        <span className="text-xs text-muted">{votes} {votes === 1 ? "vote" : "votes"}</span>
      </div>
      <ol className="mt-3.5">
        {rows.length === 0 && <li className="flex h-9 items-center text-[13px] text-muted">No votes yet</li>}
        {rows.map(({ m, s }, idx) => {
          const Mark = m.mark;
          const pct = Math.round(winRate(s) * 100);
          return (
            <motion.li key={m.id} layout transition={motionTokens.spring.smooth}
              className="flex h-9 items-center gap-2.5 text-[13px]">
              <span className="sr-only">Rank {idx + 1}, {m.name}, win rate {pct}%</span>
              {Mark ? <Mark size={16} className="shrink-0" /> : <span className="w-4 shrink-0" />}
              <bdi dir="ltr" className="w-[148px] shrink-0 truncate">{m.name}</bdi>
              <span aria-hidden className="h-1 w-14 shrink-0 overflow-hidden rounded-full bg-surface-muted">
                <motion.span className="block h-full rounded-full" style={{ background: m.color ?? "var(--series-1)" }}
                  initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.5, ease: "easeOut" }} />
              </span>
              <span aria-hidden className="ms-auto tabular-nums">{pct}%</span>
            </motion.li>
          );
        })}
      </ol>
      <div className="flex items-center justify-between border-t border-border-subtle pt-1">
        <span className="text-xs text-muted">A tie counts as half a win</span>
        <button type="button" onClick={onReset}
          className="inline-flex h-8 items-center gap-1.5 rounded-[13px] px-3 text-[13px] font-medium text-secondary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[color:var(--ma-accent)]">
          <RotateCcw size={14} strokeWidth={1.5} /> Reset
        </button>
      </div>
    </div>
  );
}
