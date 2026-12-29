import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  CircleAlert,
  CircleDashed,
  LoaderCircle,
  Play,
  RotateCcw,
} from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { EnrichColumnCell, EnrichColumnLabels, EnrichColumnRow } from "./types";

interface Props {
  row: EnrichColumnRow;
  cell: EnrichColumnCell;
  labels: EnrichColumnLabels;
  onRun: (id: string) => void;
}

function ShimmerText({ text }: { text: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      className="truncate bg-clip-text text-transparent"
      style={{
        backgroundImage:
          "linear-gradient(100deg, var(--text-muted) 35%, var(--foreground) 50%, var(--text-muted) 65%)",
        backgroundSize: "220% 100%",
      }}
      animate={reduced ? undefined : { backgroundPosition: ["110% 0%", "-110% 0%"] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
    >
      <bdi>{text}</bdi>
    </motion.span>
  );
}

export function EnrichCell({ row, cell, labels, onRun }: Props) {
  const reduced = useReducedMotion();
  const layer = pickTransition(reduced, { duration: 0.16, ease: motionTokens.ease.enter });
  const key = cell.status === "running" ? `running-${cell.activity ?? ""}` : cell.status;
  const showRun = cell.status === "idle" || cell.status === "done";

  return (
    <div className="group/cell relative flex h-full min-w-0 items-center gap-2">
      <div className="grid min-w-0 flex-1">
        <AnimatePresence initial={false}>
          <motion.div
            key={key}
            className="col-start-1 row-start-1 flex min-w-0 items-center gap-2"
            initial={{ opacity: 0, y: reduced ? 0 : 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={layer}
          >
            {cell.status === "idle" && (
              <>
                <span className="size-4 shrink-0" aria-hidden="true" />
                <span className="text-secondary">{labels.notRun}</span>
              </>
            )}
            {cell.status === "queued" && (
              <>
                <CircleDashed className="size-4 shrink-0 text-muted" aria-hidden="true" />
                <span className="text-secondary">{labels.queued}</span>
              </>
            )}
            {cell.status === "running" && (
              <>
                <LoaderCircle
                  className={`size-4 shrink-0 text-(--ec-accent) ${reduced ? "animate-[spin_2.4s_linear_infinite]" : "animate-spin"}`}
                  aria-hidden="true"
                />
                <ShimmerText text={cell.activity ?? labels.queued} />
              </>
            )}
            {cell.status === "done" && (
              <>
                <motion.span
                  className="shrink-0 text-[oklch(from_var(--tone-green)_calc(l+0.02)_calc(c*1.375)_150)]"
                  initial={reduced ? false : { scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={pickTransition(reduced, motionTokens.spring.snappy)}
                >
                  <Check className="size-4" aria-hidden="true" />
                </motion.span>
                <span className="min-w-0 truncate" title={cell.value}>
                  <bdi>{cell.value}</bdi>
                </span>
                {cell.source && (
                  <a
                    href={cell.source.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Source for ${row.name}: ${cell.source.label} (opens in a new tab)`}
                    className="ms-auto flex shrink-0 items-center gap-1 ps-3 text-xs text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ec-accent) max-[560px]:ps-1"
                  >
                    <span className="max-[560px]:hidden">
                      <bdi>{cell.source.label}</bdi>
                    </span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                )}
              </>
            )}
            {cell.status === "failed" && (
              <>
                <CircleAlert className="size-4 shrink-0 text-[oklch(from_var(--tone-rose)_calc(l+0.01)_calc(c*1.17)_25)]" aria-hidden="true" />
                <span className="shrink-0">{labels.failed}</span>
                {cell.error && (
                  <span className="min-w-0 truncate text-secondary max-[440px]:hidden">
                    <bdi>{cell.error}</bdi>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onRun(row.id)}
                  aria-label={`${labels.retry} ${row.name}`}
                  className="ms-auto me-6 flex h-7 shrink-0 items-center gap-2 rounded-[13px] px-3 text-xs font-medium text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ec-accent)"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  {labels.retry}
                </button>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      {showRun && (
        <button
          type="button"
          onClick={() => onRun(row.id)}
          aria-label={`${cell.status === "done" ? "Re-run" : "Run"} ${row.name}`}
          className="absolute end-0 top-1/2 flex h-8 w-7 -translate-y-1/2 items-center justify-center rounded-[10px] bg-surface text-muted opacity-0 shadow-[0_0_0_1px_var(--border-subtle)] transition hover:bg-surface-muted hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ec-accent) group-hover/cell:opacity-100 [@media(hover:none)]:opacity-100"
        >
          {cell.status === "done" ? (
            <RotateCcw className="size-3.5" aria-hidden="true" />
          ) : (
            <Play className="size-3.5" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
}
