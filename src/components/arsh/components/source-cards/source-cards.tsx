import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  useCallback, useEffect, useId, useRef, useState,
  type CSSProperties, type ReactNode,
} from "react";
import { Ctx } from "./context";
import { motionTokens } from "../../lib/motion-tokens";
import { Preview, SkeletonCard, SourceCard, StackCard } from "./parts";
import { ActionButton, RetryButton, StatusLine, ToggleIcon } from "./status";
import { SourceCardsSimulation } from "./simulation";
import {
  DEFAULT_LABELS, type SourceCardsLabels, type SourceCardsSource,
} from "./types";

export type { SourceCardsLabels, SourceCardsSource, SourceMarkKind } from "./types";
export { SourceCardsSimulation } from "./simulation";


export interface SourceCardsProps {
  sources?: SourceCardsSource[];
  status?: "searching" | "done" | "error";
  total?: number;
  query?: string;
  duration?: number;
  max?: number;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  highlighted?: number | null;
  onHighlightChange?: (n: number | null) => void;
  onSourceClick?: (source: SourceCardsSource, n: number) => void;
  onRetry?: () => void;
  error?: string;
  hideStatus?: boolean;
  children?: ReactNode;
  label?: string;
  labels?: Partial<SourceCardsLabels>;
  className?: string;
}

export function SourceCards(props: SourceCardsProps) {
  if (props.sources === undefined) return <SourceCardsSimulation className={props.className} />;
  return <SourceCardsInner {...props} sources={props.sources} />;
}

function SourceCardsInner(props: SourceCardsProps & { sources: SourceCardsSource[] }) {
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const status = props.status ?? "done";
  const max = props.max ?? 3;
  const sources = props.sources;
  const reduced = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [innerExpanded, setInnerExpanded] = useState(props.defaultExpanded ?? false);
  const expanded = props.expanded ?? innerExpanded;
  const [innerHighlighted, setInnerHighlighted] = useState<number | null>(null);
  const highlighted = props.highlighted === undefined ? innerHighlighted : props.highlighted;
  const [preview, setPreview] = useState<number | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const highlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [announce, setAnnounce] = useState("");

  const setExpanded = useCallback((next: boolean) => {
    setInnerExpanded(next);
    props.onExpandedChange?.(next);
  }, [props]);

  const cite = useCallback((n: number) => {
    if (n > max && !expanded) setExpanded(true);
    setInnerHighlighted(n);
    props.onHighlightChange?.(n);
    if (highlightTimer.current) clearTimeout(highlightTimer.current);
    highlightTimer.current = setTimeout(() => {
      setInnerHighlighted(null);
      props.onHighlightChange?.(null);
    }, 2600);
  }, [max, expanded, setExpanded, props]);

  useEffect(() => () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    if (highlightTimer.current) clearTimeout(highlightTimer.current);
  }, []);

  const statusKey = status === "searching" ? `searching:${props.query ?? ""}`
    : status === "error" ? `error:${props.error ?? ""}` : `done:${sources.length}`;
  const prevStatusKey = useRef("");
  useEffect(() => {
    if (prevStatusKey.current === statusKey) return;
    prevStatusKey.current = statusKey;
    setAnnounce(
      status === "searching" ? `${labels.searchingFor} ${props.query ?? ""}`.trim()
      : status === "error" ? `${labels.searchFailed}.${props.error ? ` ${props.error}` : ""}`
      : sources.length === 0 ? labels.noSources
      : `${sources.length} ${labels.sourcesFound}`,
    );
  }, [statusKey, status, props.query, props.error, sources.length, labels]);

  const overflow = sources.slice(max);
  const hasStack = !expanded && (status === "searching"
    ? (props.total ?? sources.length) > max
    : overflow.length > 0);
  const visible = expanded ? sources : sources.slice(0, max);
  const slotCount = status === "searching"
    ? Math.min(props.total ?? max + 1, max + 1)
    : visible.length + (hasStack ? 1 : 0);
  const skeletonCount = status === "searching" ? Math.max(0, slotCount - visible.length - (hasStack && sources.length > max ? 1 : 0)) : 0;
  const showStack = hasStack && (status !== "searching" || sources.length > max);
  const stackOverflow: SourceCardsSource[] = status === "searching" && props.total !== undefined && sources.length > 0
    ? [...overflow, ...Array.from({ length: Math.max(0, props.total - sources.length) }, () => overflow[overflow.length - 1] ?? sources[sources.length - 1]!)]
    : overflow;

  const hover = (n: number) => (open: boolean) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    if (!open) { setPreview((p) => (p === n ? null : p)); return; }
    if (preview !== null) { setPreview(n); return; }
    hoverTimer.current = setTimeout(() => setPreview(n), 320);
  };

  const action = status === "error" && props.onRetry ? (
    <RetryButton onClick={props.onRetry}>{labels.retry}</RetryButton>
  ) : status === "done" && sources.length === 0 && props.onRetry ? (
    <RetryButton onClick={props.onRetry}>{labels.searchAgain}</RetryButton>
  ) : overflow.length > 0 && status !== "searching" ? (
    <ActionButton expanded={expanded} onClick={() => setExpanded(!expanded)}>
      <span>{expanded ? labels.showFewer : `${labels.showAll} ${sources.length}`}</span>
      <ToggleIcon expanded={expanded} />
    </ActionButton>
  ) : undefined;

  const rootStyle = {
    "--sc-accent": "light-dark(var(--accent), oklch(from var(--accent) max(l, 0.72) c h))",
    "--sc-accent-soft": "color-mix(in oklch, var(--sc-accent) 12%, transparent)",
    "--sc-cols": max + 1,
  } as CSSProperties;

  return (
    <Ctx.Provider value={{ highlighted, sources, cite }}>
      <div
        data-source-cards
        style={rootStyle}
        className={`@container relative flex w-full flex-col gap-3 text-[13px] leading-[18.85px] text-foreground ${props.className ?? ""}`}
        onKeyDown={(e) => { if (e.key === "Escape") setPreview(null); }}
      >
        <span aria-live="polite" className="sr-only">{announce}</span>
        {!props.hideStatus && (
          <StatusLine
            status={status} count={sources.length} total={props.total} query={props.query}
            duration={props.duration} error={props.error} labels={labels} action={action}
          />
        )}
        {props.children && (
          <motion.div
            layout={!reduced}
            transition={{ type: "spring", bounce: 0, duration: 0.45 }}
            className="pb-1"
          >
            {props.children}
          </motion.div>
        )}
        {(slotCount > 0 || visible.length > 0) && (
          <ul
            aria-label={props.label ?? "Sources"}
            aria-busy={status === "searching" || undefined}
            className="grid gap-2 grid-cols-[repeat(var(--sc-cols),minmax(0,1fr))] [@container(max-width:539px)]:[--sc-cols:2]"
          >
            <AnimatePresence initial={false}>
              {visible.map((source, i) => {
                const n = i + 1;
                const previewId = `sc-preview-${uid}-${n}`;
                return (
                  <motion.li
                    key={source.id ?? source.url}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18, ease: motionTokens.ease.standard }}
                    className="relative min-w-0"
                  >
                    <SourceCard
                      source={source} n={n} highlighted={highlighted === n}
                      previewOpen={preview === n} previewId={previewId}
                      onHover={hover(n)}
                      href={props.onSourceClick ? undefined : source.url}
                      onClick={props.onSourceClick ? () => props.onSourceClick?.(source, n) : undefined}
                    />
                    <AnimatePresence>
                      {preview === n && (source.snippet || source.site || source.published) && (
                        <motion.div
                          key="preview"
                          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.16, ease: motionTokens.ease.standard }}
                          className="absolute inset-0 z-20 pointer-events-none"
                        >
                          <Preview source={source} id={previewId} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.li>
                );
              })}
              {showStack && (
                <motion.li
                  key="stack"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="relative min-w-0"
                >
                  <StackCard overflow={stackOverflow} labels={labels} onClick={() => setExpanded(true)} />
                </motion.li>
              )}
              {Array.from({ length: skeletonCount }, (_, i) => (
                <motion.li
                  key={`skeleton-${i}`}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: 0.12 }}
                  className="relative min-w-0"
                  aria-hidden
                >
                  <SkeletonCard stack={hasStack && visible.length + i === slotCount - 1} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </Ctx.Provider>
  );
}

export { SourceCitation, type SourceCitationProps } from "./citation";
