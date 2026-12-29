import { useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "./cn";
import { parseInline } from "./markdown";
import { Citation } from "./citation";
import type { AiAnswerLabels, AnswerBlock, AnswerSource } from "./types";

interface Ctx {
  sources: AnswerSource[];
  labels: AiAnswerLabels;
  lit: number | null;
  onLit: (n: number | null) => void;
}

function Inline({ text, ctx }: { text: string; ctx: Ctx }) {
  return (
    <>
      {parseInline(text).map((part, i) => {
        if (part.kind === "bold")
          return (
            <strong key={i} className="font-medium">
              {part.text}
            </strong>
          );
        if (part.kind === "code")
          return (
            <code
              key={i}
              dir="ltr"
              className="rounded-md bg-surface-muted px-1.5 py-0.5 font-mono text-[12px]"
            >
              {part.text}
            </code>
          );
        if (part.kind === "cite")
          return (
            <Citation
              key={i}
              n={part.n}
              source={ctx.sources[part.n - 1]}
              labels={ctx.labels}
              onLit={ctx.onLit}
            />
          );
        return <span key={i}>{part.text}</span>;
      })}
    </>
  );
}

/** Inline text split into sentences so a lit citation can tint its own. */
function Sentences({ text, ctx }: { text: string; ctx: Ctx }) {
  const sentences = text.split(/(?<=\.)\s+(?=[A-Z*])/);
  return (
    <bdi>
      {sentences.map((sentence, i) => {
        const lit =
          ctx.lit !== null && new RegExp(`\\[${ctx.lit}\\]`).test(sentence);
        return (
          <span
            key={i}
            className={cn(
              "rounded-[4px] transition-colors duration-200",
              lit && "bg-accent/10 shadow-[0_0_0_2px_color-mix(in_oklab,var(--accent)_10%,transparent)]",
            )}
          >
            <Inline text={sentence} ctx={ctx} />
            {i < sentences.length - 1 ? " " : ""}
          </span>
        );
      })}
    </bdi>
  );
}

function CodeBlock({ block, labels }: { block: Extract<AnswerBlock, { type: "code" }>; labels: AiAnswerLabels }) {
  const [copied, setCopied] = useState(false);
  return (
    <figure className="overflow-hidden rounded-[14px] border border-border-subtle bg-surface">
      <figcaption className="flex h-10 items-center gap-2 border-b border-border-subtle px-3.5 text-[12px] text-secondary">
        <span dir="ltr" className="font-medium text-foreground">
          {block.filename}
        </span>
        <span>{block.language}</span>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(block.code).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
          className="ms-auto flex items-center gap-1.5 rounded-lg px-2 py-1 font-medium outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? labels.copied : "Copy"}
        </button>
      </figcaption>
      <div
        tabIndex={0}
        role="region"
        aria-label={block.filename ?? "Code"}
        className="overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <pre dir="ltr" className="px-3.5 py-3 font-mono text-[12px] leading-[19px] text-foreground">
          {block.code.split("\n").map((line, i) => (
            <span key={i} className={line.trimStart().startsWith("//") ? "text-muted" : undefined}>
              {line.split(/(\/\/.*$|"[^"]*"|\btrue\b|\bfalse\b)/g).map((tok, j) =>
                tok.startsWith("//") ? (
                  <span key={j} className="text-muted">{tok}</span>
                ) : tok.startsWith('"') || tok === "true" || tok === "false" ? (
                  <span key={j} className="text-accent">{tok}</span>
                ) : (
                  tok
                ),
              )}
              {"\n"}
            </span>
          ))}
        </pre>
      </div>
    </figure>
  );
}

function TableBlock({ block, ctx }: { block: Extract<AnswerBlock, { type: "table" }>; ctx: Ctx }) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={block.columns.join(", ")}
      className="overflow-x-auto rounded-[14px] border border-border-subtle bg-surface outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
    >
      <table className="w-full min-w-[520px] border-collapse text-[13px] leading-[18px]">
        <thead>
          <tr className="border-b border-border-subtle bg-surface-muted/60">
            {block.columns.map(col => (
              <th
                key={col}
                scope="col"
                className="px-3.5 py-2.5 text-start font-medium text-secondary"
              >
                <bdi>{col}</bdi>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, i) => (
            <tr key={i} className={cn(i < block.rows.length - 1 && "border-b border-border-subtle")}>
              {row.map((cell, j) => (
                <td key={j} className="px-3.5 py-2.5 text-foreground">
                  <Sentences text={cell} ctx={ctx} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AnswerBody({
  blocks,
  sources,
  labels,
  lit,
  onLit,
}: {
  blocks: AnswerBlock[];
  sources: AnswerSource[];
  labels: AiAnswerLabels;
  lit: number | null;
  onLit: (n: number | null) => void;
}) {
  const ctx: Ctx = { sources, labels, lit, onLit };
  const out: ReactNode[] = [];
  blocks.forEach((block, i) => {
    if (block.type === "heading")
      out.push(
        <h3 key={i} className="pt-2 text-[14px] leading-5 font-semibold text-foreground">
          <bdi>{block.text}</bdi>
        </h3>,
      );
    else if (block.type === "paragraph")
      out.push(
        <p key={i} className="text-[13px] leading-[19px] text-foreground">
          <Sentences text={block.text} ctx={ctx} />
        </p>,
      );
    else if (block.type === "list") {
      const Tag = block.ordered ? "ol" : "ul";
      out.push(
        <Tag key={i} className="flex flex-col gap-2.5">
          {block.items.map((item, j) => (
            <li
              key={j}
              className="relative ps-7 text-[13px] leading-[19px] text-foreground"
            >
              <span
                aria-hidden="true"
                className="absolute start-2 top-0 flex h-[19px] items-center text-[12px] text-muted"
              >
                {block.ordered ? `${j + 1}.` : "•"}
              </span>
              <Sentences text={item} ctx={ctx} />
            </li>
          ))}
        </Tag>,
      );
    } else if (block.type === "table") out.push(<TableBlock key={i} block={block} ctx={ctx} />);
    else if (block.type === "code") out.push(<CodeBlock key={i} block={block} labels={labels} />);
  });
  return <div className="flex flex-col gap-3.5">{out}</div>;
}
