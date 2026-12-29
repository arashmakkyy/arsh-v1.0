import { Check, Info, Paperclip, SendHorizontal, Sparkles } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { fill, formatTokens } from "./format";
import { allocateCells, CellGrid, Legend, ModelMenu, PART_COLOR, RollingTokens } from "./parts";
import { sampleFiles, sampleItems, sampleModels, sampleTurns } from "./sample-data";
import { DEFAULT_LABELS } from "./types";
import type {
  ContextCategory, ContextCompaction, ContextItem, ContextModel, ContextPart, ContextTurn, ContextWindowLabels,
} from "./types";

export interface ContextWindowProps {
  models?: ContextModel[];
  defaultModelId?: string;
  onModelChange?: (model: ContextModel) => void;
  items?: ContextItem[];
  threshold?: number;
  turns?: ContextTurn[];
  files?: ContextTurn[];
  summarize?: (folded: ContextItem[]) => number;
  onCompact?: (compaction: ContextCompaction) => void;
  onItemsChange?: (items: ContextItem[]) => void;
  labels?: Partial<ContextWindowLabels>;
  className?: string;
}

interface Status {
  key: number;
  icon: "info" | "check";
  text: string;
}

const CATEGORIES: ContextCategory[] = ["system", "tools", "files", "summary", "messages"];

export function ContextWindow(props: ContextWindowProps) {
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const models = props.models ?? sampleModels;
  const threshold = props.threshold ?? 0.8;
  const turns = props.turns ?? sampleTurns;
  const files = props.files ?? sampleFiles;
  const reduced = useReducedMotion() ?? false;

  const [model, setModel] = useState<ContextModel>(
    () => models.find(m => m.id === props.defaultModelId) ?? models[0] ?? sampleModels[0]!);
  const [items, setItems] = useState<ContextItem[]>(props.items ?? sampleItems);
  const [status, setStatus] = useState<Status | null>(null);
  const [highlight, setHighlight] = useState<ContextPart | null>(null);
  const [wave, setWave] = useState({ from: 0, key: 0 });
  const turnIdx = useRef(0);
  const fileIdx = useRef(0);
  const statusKey = useRef(0);

  const parts = useMemo(() => {
    const sums: Record<ContextPart, number> = {
      system: 0, tools: 0, files: 0, summary: 0, messages: 0, free: 0, reserved: model.reserve };
    for (const item of items) sums[item.category] += item.tokens;
    const used = CATEGORIES.reduce((a, c) => a + sums[c], 0);
    sums.free = Math.max(0, model.window - used - model.reserve);
    return { sums, used };
  }, [items, model]);

  const cells = useMemo(() => allocateCells(parts.sums, model.window), [parts, model.window]);
  const messageCount = items.filter(i => i.category === "messages").length;
  const canCompact = messageCount > 2;
  const partLabels: Record<ContextPart, string> = {
    system: labels.system, tools: labels.tools, files: labels.files, summary: labels.summary,
    messages: labels.messages, free: labels.freePart, reserved: labels.reserved,
  };

  const announce = (icon: Status["icon"], text: string) => setStatus({ key: ++statusKey.current, icon, text });

  const applyItems = (next: ContextItem[], waveFrom: number) => {
    setItems(next);
    setWave(w => ({ from: waveFrom, key: w.key + 1 }));
    props.onItemsChange?.(next);
  };

  /** Fold all but the two newest message items into a summary. Returns null when nothing can fold. */
  const compactItems = (source: ContextItem[], automatic: boolean) => {
    const messages = source.filter(i => i.category === "messages");
    if (messages.length <= 2) return null;
    const foldedItems = messages.slice(0, -2);
    const folded = foldedItems.reduce((a, i) => a + i.tokens, 0);
    const summaryTokens = props.summarize
      ? props.summarize(foldedItems)
      : Math.min(24_000, Math.max(4_000, Math.round((folded * 0.06) / 1000) * 1000));
    const before = source.reduce((a, i) => a + i.tokens, 0);
    const rest = source.filter(i => i.category !== "messages" && i.category !== "summary");
    const oldSummary = source.filter(i => i.category === "summary").reduce((a, i) => a + i.tokens, 0);
    const next: ContextItem[] = [
      ...rest,
      { id: "summary", category: "summary", label: labels.summary, tokens: oldSummary + summaryTokens },
      ...messages.slice(-2),
    ];
    const after = next.reduce((a, i) => a + i.tokens, 0);
    props.onCompact?.({ folded, summary: summaryTokens, before, after, automatic });
    return { next, folded, summaryTokens };
  };

  const maybeAutoCompact = (next: ContextItem[], target: ContextModel, fallback: () => void) => {
    const used = next.reduce((a, i) => a + i.tokens, 0);
    if (used > threshold * target.window) {
      const result = compactItems(next, true);
      if (result) {
        applyItems(result.next, 0);
        announce("check", fill(labels.compacted, {
          folded: formatTokens(result.folded), summary: formatTokens(result.summaryTokens) }));
        return;
      }
      applyItems(next, 0);
      announce("info", labels.nothingToCompact);
      return;
    }
    fallback();
  };

  const addTurn = (kind: "messages" | "files") => {
    const pool = kind === "messages" ? turns : files;
    if (pool.length === 0) return;
    const idx = kind === "messages" ? turnIdx : fileIdx;
    const turn = pool[idx.current % pool.length]!;
    idx.current += 1;
    const next = [...items, { id: `${kind}-${Date.now()}-${idx.current}`, category: kind, label: turn.label, tokens: turn.tokens }];
    maybeAutoCompact(next, model, () => {
      applyItems(next, Math.round((parts.used / model.window) * 200));
      announce("info", fill(kind === "messages" ? labels.sent : labels.attached, {
        label: turn.label, tokens: formatTokens(turn.tokens) }));
    });
  };

  const compactNow = () => {
    const result = compactItems(items, false);
    if (!result) {
      announce("info", labels.nothingToCompact);
      return;
    }
    applyItems(result.next, 0);
    announce("check", fill(labels.compacted, {
      folded: formatTokens(result.folded), summary: formatTokens(result.summaryTokens) }));
  };

  const pickModel = (next: ContextModel) => {
    setModel(next);
    props.onModelChange?.(next);
    maybeAutoCompact(items, next, () => {
      setWave(w => ({ from: 0, key: w.key + 1 }));
      announce("info", fill(labels.switched, { name: next.name, window: formatTokens(next.window) }));
    });
  };

  const gridLabel =
    `${model.name} context window, ${formatTokens(parts.used)} of ${formatTokens(model.window)} tokens used. ` +
    (["system", "tools", "files", "summary", "messages", "free", "reserved"] as ContextPart[])
      .map(p => `${partLabels[p]} ${parts.sums[p] === 0 ? "0" : formatTokens(parts.sums[p])}`)
      .join(", ") +
    `. Compaction runs at ${Math.round(threshold * 100)}%.`;

  const buttonBase =
    "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-45";

  return (
    <section
      className={`@container w-full rounded-[24px] border border-border-subtle bg-surface p-5 text-foreground ${props.className ?? ""}`}
    >
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-2xl leading-[1.1] tracking-tight">
              <RollingTokens value={parts.used} reduced={reduced} />
            </span>
            <span className="text-[13px] text-secondary">
              {fill(labels.ofTokens, { window: formatTokens(model.window) })}
            </span>
          </p>
          <p className="mt-1 text-[13px] leading-5 text-secondary">
            <bdi>
              <span className="tabular-nums">{Math.round((parts.used / model.window) * 100)}%</span> {labels.used}
              {" · "}
              <span className="tabular-nums">{formatTokens(parts.sums.free)}</span> {labels.free}
            </bdi>
          </p>
        </div>
        <ModelMenu models={models} model={model} ariaLabel={`${labels.model}: ${model.name}, ${formatTokens(model.window)} context. ${labels.changeModel}`} onPick={pickModel} />
      </header>

      <div className="mt-5 grid gap-6 @min-[640px]:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-w-0">
          <CellGrid cells={cells} threshold={threshold} highlight={highlight} waveFrom={wave.from} waveKey={wave.key} reduced={reduced} label={gridLabel} messagesColor={model.color} />
          <p className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs leading-[1.45] text-muted">
            <span>{fill(labels.eachCell, { cell: formatTokens(model.window / 200) })}</span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="inline-block w-3.5 border-t border-dashed border-border-strong" />
              {fill(labels.compactsAt, { percent: String(Math.round(threshold * 100)) })}
            </span>
          </p>
        </div>
        <Legend parts={parts.sums} window={model.window} labels={partLabels} noneYet={labels.noneYet} highlight={highlight} onHighlight={setHighlight} messagesColor={model.color} />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
        <button type="button" onClick={() => addTurn("messages")} style={{ backgroundColor: PART_COLOR.messages }}
          className={`${buttonBase} text-control-thumb hover:brightness-110`}>
          <SendHorizontal className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
          {labels.send}
        </button>
        <button type="button" onClick={() => addTurn("files")}
          className={`${buttonBase} border border-border-subtle bg-surface text-foreground hover:bg-surface-muted`}>
          <Paperclip className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
          {labels.attach}
        </button>
        <button type="button" onClick={compactNow} disabled={!canCompact}
          className={`${buttonBase} ms-auto text-foreground hover:bg-surface-muted`}>
          <Sparkles className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
          {labels.compact}
        </button>
      </div>

      <div aria-live="polite" className="min-h-8">
        <AnimatePresence initial={false}>
          {status && (
            <motion.p
              key={status.key}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={pickTransition(reduced, { duration: motionTokens.duration.standard, ease: motionTokens.ease.standard })}
              className="flex items-center gap-1.5 overflow-hidden text-[13px] leading-5 text-secondary"
            >
              <span className="flex items-center gap-1.5 pt-3">
                {status.icon === "check" ? (
                  <Check className="size-3.5 flex-none text-tone-green" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Info className="size-3.5 flex-none text-muted" strokeWidth={1.5} aria-hidden="true" />
                )}
                {status.text}
              </span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

export default ContextWindow;
