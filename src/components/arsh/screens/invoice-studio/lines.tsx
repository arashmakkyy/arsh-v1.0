import { useState } from "react";
import { GripVertical, Plus, X } from "lucide-react";
import { AnimatePresence, Reorder, useDragControls, useReducedMotion } from "motion/react";
import { focusRing } from "./classes";
import { money } from "./format";
import { motionTokens, pickTransition } from "./motion";
import type { InvoiceModel } from "./state";
import type { InvoiceLine } from "./types";
import { RollingAmount } from "./ui";

interface RowLine extends InvoiceLine { key: string }

const inputClass =
  "h-8 rounded-[14px] border border-transparent bg-transparent px-2 text-sm text-foreground outline-none transition-colors hover:border-border focus:border-accent";

function LineRow({
  line, index, count, model, onChange, onRemove, onMove,
}: {
  line: RowLine;
  index: number;
  count: number;
  model: InvoiceModel;
  onChange: (change: Partial<InvoiceLine>) => void;
  onRemove: () => void;
  onMove: (delta: number) => void;
}) {
  const controls = useDragControls();
  const reduced = useReducedMotion();
  const [rateText, setRateText] = useState<string | null>(null);
  const altMove = (event: React.KeyboardEvent) => {
    if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      onMove(event.key === "ArrowUp" ? -1 : 1);
    }
  };
  return (
    <Reorder.Item
      value={line.key}
      dragListener={false}
      dragControls={controls}
      initial={reduced ? false : { height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={reduced ? undefined : { height: 0, opacity: 0 }}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className="group relative list-none overflow-visible bg-surface dark:bg-surface-raised"
    >
      <div className="flex items-center gap-1 border-b border-border-subtle py-[4px] max-[680px]:flex-wrap max-[680px]:pb-[11px] max-[680px]:pt-[10px]">
        <button
          type="button"
          aria-label={`Move line ${index + 1} of ${count}. Use the up and down arrows.`}
          onPointerDown={(event) => controls.start(event)}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault();
              onMove(event.key === "ArrowUp" ? -1 : 1);
            }
          }}
          className={`absolute -start-7 top-1/2 inline-flex h-7 w-5 -translate-y-1/2 cursor-grab items-center justify-center rounded-[6px] text-muted opacity-0 transition-opacity hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100 max-[680px]:static max-[680px]:translate-y-0 max-[680px]:opacity-60 max-[359px]:absolute max-[359px]:-start-4 max-[359px]:top-[6px] ${focusRing}`}
        >
          <GripVertical className="size-4" strokeWidth={1.6} aria-hidden />
        </button>
        <input
          aria-label={`Line ${index + 1} description`}
          value={line.description}
          placeholder="Description"
          onChange={(event) => onChange({ description: event.target.value })}
          onKeyDown={altMove}
          className={`${inputClass} min-w-0 flex-1 max-[680px]:order-1 max-[680px]:basis-[calc(100%-64px)]`}
        />
        <button
          type="button"
          aria-label={`Remove line ${index + 1}`}
          onClick={onRemove}
          className={`absolute -end-9 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-[8px] text-muted opacity-0 transition-opacity hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100 max-[680px]:static max-[680px]:order-2 max-[680px]:translate-y-0 max-[680px]:opacity-60 ${focusRing}`}
        >
          <X className="size-4" strokeWidth={1.6} aria-hidden />
        </button>
        <span className="flex items-center gap-1 max-[680px]:order-3 max-[680px]:mt-[9px] max-[680px]:w-full">
          <span className="hidden text-xs text-muted max-[680px]:inline">{model.labels.quantity}</span>
          <input
            aria-label={`Line ${index + 1} quantity`}
            inputMode="numeric"
            value={String(line.quantity)}
            onChange={(event) => onChange({ quantity: Math.max(0, Math.min(999, Number(event.target.value.replace(/\D/g, "")) || 0)) })}
            onKeyDown={altMove}
            className={`${inputClass} w-[60px] shrink-0 text-end tabular-nums max-[680px]:w-7 max-[680px]:px-1 max-[680px]:text-start`}
          />
          <span className="hidden text-xs text-muted max-[680px]:inline">{"\u00d7"}</span>
          <input
            aria-label={`Line ${index + 1} rate in dollars`}
            inputMode="decimal"
            value={rateText ?? money(line.rate)}
            onFocus={() => setRateText(String(line.rate))}
            onBlur={() => setRateText(null)}
            onChange={(event) => {
              setRateText(event.target.value);
              const parsed = Number(event.target.value.replace(/[^0-9.]/g, ""));
              if (Number.isFinite(parsed)) onChange({ rate: parsed });
            }}
            onKeyDown={altMove}
            className={`${inputClass} w-[104px] shrink-0 text-end tabular-nums max-[359px]:w-[56px] max-[680px]:px-1 max-[680px]:text-start`}
          />
          <span className="w-[112px] shrink-0 pe-2 text-end text-sm tabular-nums text-foreground max-[680px]:ms-auto max-[359px]:w-[78px] max-[680px]:pe-0">
            <RollingAmount text={money(line.quantity * line.rate)} />
          </span>
        </span>
      </div>
    </Reorder.Item>
  );
}

export function InvoiceLines({ model }: { model: InvoiceModel }) {
  const invoice = model.selected;
  const editable = invoice.status === "draft";
  const rows: RowLine[] = invoice.lines.map((line, index) => ({ ...line, key: `${invoice.id}-line-${index}` }));
  const commit = (next: InvoiceLine[]) => model.editDraft({ lines: next });
  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= invoice.lines.length) return;
    const next = [...invoice.lines];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item!);
    commit(next);
    model.showToast(`Line moved to position ${target + 1} of ${next.length}`);
  };

  if (!editable) {
    return (
      <div>
        {invoice.lines.map((line, index) => (
          <div key={index} className="flex items-center gap-1 border-b border-border-subtle py-[10px] text-sm max-[680px]:flex-wrap max-[680px]:pb-[11px] max-[680px]:pt-[10px]">
            <span className="min-w-0 flex-1 px-2 text-foreground max-[680px]:basis-full"><bdi dir="auto">{line.description}</bdi></span>
            <span className="w-[60px] shrink-0 px-2 text-end tabular-nums text-foreground max-[680px]:w-10 max-[680px]:text-start">{line.quantity}</span>
            <span className="w-[104px] shrink-0 truncate px-2 text-end tabular-nums text-foreground max-[680px]:w-[68px] max-[680px]:text-start"><bdi dir="ltr">{money(line.rate)}</bdi></span>
            <span className="w-[112px] shrink-0 px-2 text-end tabular-nums text-foreground max-[680px]:w-[82px] max-[680px]:pe-0"><bdi dir="ltr">{money(line.quantity * line.rate)}</bdi></span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <Reorder.Group
        axis="y"
        values={rows.map((row) => row.key)}
        onReorder={(keys) => {
          const next = keys.map((key) => invoice.lines[rows.findIndex((row) => row.key === key)]!);
          if (next.every(Boolean)) commit(next);
        }}
        className="m-0 list-none p-0"
      >
        <AnimatePresence initial={false}>
          {rows.map((line, index) => (
            <LineRow
              key={line.key}
              line={line}
              index={index}
              count={rows.length}
              model={model}
              onChange={(change) => commit(invoice.lines.map((item, i) => (i === index ? { ...item, ...change } : item)))}
              onRemove={() => commit(invoice.lines.filter((_, i) => i !== index))}
              onMove={(delta) => move(index, delta)}
            />
          ))}
        </AnimatePresence>
      </Reorder.Group>
      <button
        type="button"
        onClick={() => commit([...invoice.lines, { description: "", quantity: 1, rate: 0 }])}
        className={`mt-3 inline-flex h-8 items-center gap-1.5 rounded-[14px] border border-border bg-surface px-3 text-sm text-foreground shadow-resting transition-colors hover:bg-surface-muted ${focusRing}`}
      >
        <Plus className="size-4" strokeWidth={1.6} aria-hidden />
        {model.labels.addLine}
      </button>
      <span aria-live="polite" className="sr-only">{model.toast?.text ?? ""}</span>
    </div>
  );
}

