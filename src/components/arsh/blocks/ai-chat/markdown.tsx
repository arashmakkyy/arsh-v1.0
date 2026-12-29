import { memo, useState, type ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Check, Copy } from "lucide-react";
import type { AiChatLabels, ChatSource } from "./types";

const KEYWORDS = /\b(ALTER|TABLE|ADD|COLUMN|CONSTRAINT|CHECK|IS|NOT|NULL|VALID|VALIDATE|SET|DROP|UPDATE|FROM|WHERE|AND|OR|SELECT|INSERT|INTO|VALUES|DELETE|CREATE|INDEX|ON|JOIN|LEFT|RIGHT|GROUP|BY|ORDER|LIMIT|AS|IN|EXISTS|BEGIN|COMMIT|const|let|var|function|return|await|async|import|export|new|if|else|for|while|true|false|null)\b/g;

function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of code.matchAll(KEYWORDS)) {
    if (m.index > last) out.push(code.slice(last, m.index));
    out.push(<span key={m.index} className="text-tone-sky">{m[0]}</span>);
    last = m.index + m[0].length;
  }
  out.push(code.slice(last));
  return out;
}

function Citation({ index, source, labels }: { index: number; source?: ChatSource; labels: AiChatLabels }) {
  if (!source) return <span className="mx-0.5 text-muted">{index}</span>;
  const Mark = source.mark;
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          aria-label={labels.source(index, source.title, source.domain)}
          className="mx-0.5 inline-flex size-[18px] translate-y-[3px] items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--accent)_12%,transparent)] text-[11px] font-medium text-accent outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          {index}
        </a>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          sideOffset={6}
          className="z-50 w-[280px] rounded-2xl border border-border-subtle bg-surface-raised p-3 shadow-raised outline-none"
        >
          <span className="flex items-center gap-2 text-[13px] font-normal text-foreground">
            {Mark ? <Mark size={16} /> : null}
            <bdi dir="ltr" className="min-w-0 truncate">{source.title}</bdi>
          </span>
          <span className="mt-0.5 block text-xs text-muted"><bdi dir="ltr">{source.domain}</bdi></span>
          {source.snippet ? <span className="mt-2 block text-[13px] leading-5 text-secondary">{source.snippet}</span> : null}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function inline(text: string, sources: ChatSource[], labels: AiChatLabels, keyBase: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[\d+\])/g).filter(Boolean);
  return parts.map((part, i) => {
    const key = `${keyBase}-${i}`;
    if (part.startsWith("**")) return <strong key={key} className="font-semibold">{inline(part.slice(2, -2), sources, labels, key)}</strong>;
    if (part.startsWith("`"))
      return (
        <code key={key} dir="ltr" className="rounded-[5px] bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] px-1 py-px font-mono text-[12.5px] text-foreground">
          {part.slice(1, -1)}
        </code>
      );
    const cite = part.match(/^\[(\d+)\]$/);
    if (cite) return <Citation key={key} index={Number(cite[1])} source={sources[Number(cite[1]) - 1]} labels={labels} />;
    return <span key={key}>{part}</span>;
  });
}

function CodeBlock({ lang, code, labels }: { lang: string; code: string; labels: AiChatLabels }) {
  const [copied, setCopied] = useState(false);
  return (
    <div dir="ltr" className="my-3.5 overflow-hidden rounded-2xl border border-border-subtle bg-[color-mix(in_oklab,var(--surface-muted)_55%,transparent)] text-start">
      <div className="flex h-9 items-center justify-between border-b border-border-subtle px-3.5">
        <span className="font-mono text-xs text-muted">{lang || "code"}</span>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(code).catch(() => undefined);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
          className="flex items-center gap-1.5 text-[13px] text-muted outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus"
        >
          {copied ? <Check aria-hidden className="size-3.5" /> : <Copy aria-hidden className="size-3.5" />}
          {copied ? labels.copied : labels.copy}
        </button>
      </div>
      <pre className="overflow-x-auto whitespace-pre-wrap break-words px-3.5 py-3 font-mono text-xs leading-[19.8px] text-foreground">{highlight(code)}</pre>
    </div>
  );
}

export const Markdown = memo(function Markdown({
  text,
  sources = [],
  labels,
}: {
  text: string;
  sources?: ChatSource[];
  labels: AiChatLabels;
}) {
  const blocks: ReactNode[] = [];
  const lines = text.split("\n");
  let i = 0;
  let key = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.trim()) { i++; continue; }
    const fence = line.match(/^```(\w*)/);
    if (fence) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i]!.startsWith("```")) body.push(lines[i++]!);
      i++;
      blocks.push(<CodeBlock key={key++} lang={fence[1] ?? ""} code={body.join("\n")} labels={labels} />);
      continue;
    }
    if (/^#{1,3}\s/.test(line)) {
      blocks.push(
        <h3 key={key++} className="mb-2 mt-4 text-sm font-semibold text-foreground first:mt-0">
          {inline(line.replace(/^#{1,3}\s/, ""), sources, labels, `h${key}`)}
        </h3>,
      );
      i++;
      continue;
    }
    if (/^\d+\.\s/.test(line) || /^[-*]\s/.test(line)) {
      const ordered = /^\d+\.\s/.test(line);
      const items: string[] = [];
      while (i < lines.length && (ordered ? /^\d+\.\s/ : /^[-*]\s/).test(lines[i]!)) {
        items.push(lines[i]!.replace(/^\d+\.\s|^[-*]\s/, ""));
        i++;
      }
      const List = ordered ? "ol" : "ul";
      blocks.push(
        <List key={key++} className={`my-2.5 space-y-1 ps-5 ${ordered ? "list-decimal" : "list-disc"} marker:text-muted`}>
          {items.map((item, j) => (
            <li key={j} className="ps-0.5">{inline(item, sources, labels, `li${key}-${j}`)}</li>
          ))}
        </List>,
      );
      continue;
    }
    const para: string[] = [line];
    i++;
    while (i < lines.length && lines[i]!.trim() && !/^```|^#{1,3}\s|^\d+\.\s|^[-*]\s/.test(lines[i]!)) para.push(lines[i++]!);
    blocks.push(
      <p key={key++} className="my-2.5 first:mt-0 last:mb-0">
        {inline(para.join(" "), sources, labels, `p${key}`)}
      </p>,
    );
  }
  return <div dir="auto" className="text-start text-sm leading-[23px] text-foreground">{blocks}</div>;
});
