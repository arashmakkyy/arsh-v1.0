import { Plus, TriangleAlert } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { McpMark } from "./marks";
import { motionTokens, pickTransition } from "./motion";
import { SecondaryButton } from "./parts";
import type { McpServer } from "./types";
import { formatTokens, serverTokens } from "./types";

interface HeaderProps {
  title: string;
  totalTools: number;
  totalTokens: number;
  budget: number;
  connected: McpServer[];
  highlight: string | null;
  onAdd: (trigger: HTMLElement) => void;
}

export function McpHeader({
  title, totalTools, totalTokens, budget, connected, highlight, onAdd,
}: HeaderProps) {
  const reduced = useReducedMotion();
  const over = totalTokens - budget;
  const scale = Math.max(budget, totalTokens);
  return (
    <header className="border-b border-border-subtle px-5 pt-[18px] pb-[18px]">
      <div className="flex h-8 items-center gap-3">
        <h2 className="flex flex-1 items-center gap-2.5 font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.45px]">
          <McpMark size={18} /> {title}
        </h2>
        <SecondaryButton
          className="ps-3 pe-3.5"
          onClick={(e) => onAdd(e.currentTarget)}
        >
          <Plus size={16} strokeWidth={1.5} /> Add server
        </SecondaryButton>
      </div>
      <div className="mt-4">
        <div className="flex items-baseline gap-4">
          <p className="flex flex-1 items-baseline gap-[3.9px] text-secondary">
            <bdi dir="ltr" className="contents">
              <span className="font-medium text-foreground tabular-nums">{totalTools}</span>
              <span>{totalTools === 1 ? "tool" : "tools"}</span>
              <span aria-hidden="true" className="px-[1.3px] text-muted">·</span>
              <span className="font-medium text-foreground tabular-nums">
                {formatTokens(totalTokens)}
              </span>
              <span>tokens of context</span>
            </bdi>
          </p>
          {over > 0 ? (
            <span className="flex items-center gap-1.5 text-[12px] leading-[17.4px] text-[var(--tone-amber)]">
              <TriangleAlert size={13} strokeWidth={1.5} />
              <bdi dir="ltr">{formatTokens(over)} over the {budget >= 1000 && budget % 1000 === 0 ? `${budget / 1000}k` : formatTokens(budget)} budget</bdi>
            </span>
          ) : (
            <span className="text-[12px] leading-[17.4px] text-muted">
              <bdi dir="ltr">{budget >= 1000 && budget % 1000 === 0 ? `${budget / 1000}k` : formatTokens(budget)} budget</bdi>
            </span>
          )}
        </div>
        <div
          role="meter" aria-label="Context used by tool definitions"
          aria-valuemin={0} aria-valuemax={budget} aria-valuenow={totalTokens}
          aria-valuetext={`${totalTokens.toLocaleString()} of ${budget.toLocaleString()} budgeted tokens${over > 0 ? `, ${over.toLocaleString()} over` : ""}`}
          className="mt-2.5 flex h-2 overflow-hidden rounded-full bg-surface-muted"
        >
          {connected.map((s) => {
            const w = (serverTokens(s) / scale) * 100;
            if (w <= 0) return null;
            const dim = highlight && highlight !== s.id;
            return (
              <motion.span
                key={s.id} aria-hidden="true"
                animate={{ width: `${w}%` }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
                className="h-full shrink-0 pe-[2px]"
              >
                <span className={cn(
                  "block h-full rounded-[1.5px] bg-accent transition-opacity duration-200",
                  dim && "opacity-40",
                )} />
              </motion.span>
            );
          })}
          {over > 0 && (
            <span aria-hidden="true" className="h-full shrink-0 bg-[var(--tone-amber)]"
              style={{ width: `${(over / scale) * 100}%` }} />
          )}
        </div>
      </div>
    </header>
  );
}
