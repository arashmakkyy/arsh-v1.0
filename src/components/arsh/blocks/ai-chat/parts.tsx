import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, ChevronRight, Database, FileText, Globe, Search } from "lucide-react";
import { motionTokens, pickTransition } from "./motion";
import type { AiChatLabels, ChatMark, ChatTool } from "./types";

export function Shimmer({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  if (reduced) return <span className="text-muted">{children}</span>;
  return (
    <motion.span
      className="bg-[linear-gradient(100deg,var(--text-muted)_35%,var(--foreground)_50%,var(--text-muted)_65%)] bg-[length:220%_100%] bg-clip-text text-transparent"
      animate={{ backgroundPosition: ["110% 0", "-110% 0"] }}
      transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
    >
      {children}
    </motion.span>
  );
}

export function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={pickTransition(reduced, motionTokens.spring.smooth)}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function IconButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick?: () => void;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={`flex size-7 items-center justify-center rounded-lg outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus ${
        pressed ? "bg-[color-mix(in_oklab,var(--accent)_12%,transparent)] text-accent" : "text-muted"
      }`}
    >
      {children}
    </button>
  );
}

export function Reasoning({
  mark: Mark,
  reasoning,
  thoughtFor,
  thinking,
  labels,
}: {
  mark: ChatMark;
  reasoning?: string;
  thoughtFor?: number;
  thinking?: boolean;
  labels: AiChatLabels;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div>
      <button
        type="button"
        aria-expanded={reasoning ? open : undefined}
        aria-controls={reasoning ? id : undefined}
        onClick={() => reasoning && setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-lg py-0.5 text-[13px] text-secondary outline-none focus-visible:ring-2 focus-visible:ring-focus"
      >
        <Mark size={16} />
        {thinking ? <Shimmer>{labels.thinking}</Shimmer> : <span>{labels.thoughtFor(thoughtFor ?? 0)}</span>}
        {reasoning ? (
          <ChevronRight aria-hidden className={`size-3.5 text-muted transition-transform rtl:-scale-x-100 ${open ? "rotate-90 rtl:-rotate-90" : ""}`} />
        ) : null}
      </button>
      {reasoning ? (
        <Fold open={open}>
          <p id={id} className="max-w-[640px] pb-1 ps-6 pt-2 text-[13px] leading-[21px] text-muted">
            {reasoning}
          </p>
        </Fold>
      ) : null}
    </div>
  );
}

const TOOL_ICONS = { search: Search, database: Database, globe: Globe, file: FileText };

export function ToolChip({ tool }: { tool: ChatTool }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const Icon = TOOL_ICONS[tool.icon ?? "search"];
  const marks = (tool.sources ?? []).map((s) => s.mark).filter(Boolean) as ChatMark[];
  const uniqueMarks = [...new Map(marks.map((m) => [m.name, m])).values()].slice(0, 3);
  const expandable = Boolean(tool.queries?.length || tool.sources?.length || tool.input || tool.output);
  return (
    <div>
      <button
        type="button"
        aria-expanded={expandable ? open : undefined}
        aria-controls={expandable ? id : undefined}
        onClick={() => expandable && setOpen((v) => !v)}
        className="flex h-[30px] items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-3 text-[13px] text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus"
      >
        {tool.status === "error" ? (
          <AlertCircle aria-hidden className="size-3.5 text-danger" />
        ) : tool.mark ? (
          <tool.mark size={14} />
        ) : (
          <Icon aria-hidden className="size-3.5 text-muted" />
        )}
        {tool.status === "running" ? <Shimmer>{tool.label}</Shimmer> : <span>{tool.label}</span>}
        {uniqueMarks.length ? (
          <span className="ms-0.5 flex items-center gap-1">
            {uniqueMarks.map((M, i) => (
              <M key={i} size={13} />
            ))}
          </span>
        ) : null}
        {tool.summary ? <span className="text-muted"><bdi dir="ltr">{tool.summary}</bdi></span> : null}
      </button>
      {expandable ? (
        <Fold open={open}>
          <div id={id} className="mt-2 rounded-2xl border border-border-subtle bg-surface px-3.5 py-2.5">
            {tool.queries?.map((q) => (
              <p key={q} className="flex items-center gap-2 py-1 text-[13px] text-muted">
                <Search aria-hidden className="size-3.5 shrink-0" />
                <bdi dir="ltr" className="truncate">{q}</bdi>
              </p>
            ))}
            {tool.sources?.length ? <div className="my-1.5 border-t border-border-subtle" /> : null}
            {tool.sources?.map((s) => {
              const M = s.mark;
              return (
                <p key={s.id} className="flex items-center gap-2 py-1.5 text-[13px] font-normal text-foreground">
                  {M ? <M size={15} /> : <Globe aria-hidden className="size-3.5 text-muted" />}
                  <bdi dir="ltr" className="min-w-0 flex-1 truncate">{s.title}</bdi>
                  <span className="shrink-0 text-xs text-muted"><bdi dir="ltr">{s.domain}</bdi></span>
                </p>
              );
            })}
            {tool.input ? (
              <pre dir="ltr" className="overflow-x-auto py-1 font-mono text-xs leading-5 text-secondary">{tool.input}</pre>
            ) : null}
            {tool.output ? <p className="py-1 text-[13px] text-muted"><bdi dir="ltr">{tool.output}</bdi></p> : null}
          </div>
        </Fold>
      ) : null}
    </div>
  );
}
