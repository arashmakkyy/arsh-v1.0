import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown } from "lucide-react";
import {
  formatKnowledge, formatTokens, monthlyCost,
  type ModelCardBenchmark, type ModelCardLabels, type ModelCardModel,
} from "./types";

interface Row {
  label: string;
  a: string; b: string;
  better?: "a" | "b";
  margin?: string;
}

function ratioMargin(a: number, b: number): { better?: "a" | "b"; margin?: string } {
  if (a === b) return {};
  const hi = Math.max(a, b), lo = Math.min(a, b);
  const r = hi / lo;
  return { better: a > b ? "a" : "b", margin: `${r >= 1.995 ? r.toFixed(0) : r.toFixed(2).replace(/0$/, "")}x` };
}
function cheaperMargin(a: number, b: number): { better?: "a" | "b"; margin?: string } {
  if (a === b) return {};
  const pct = Math.round((1 - Math.min(a, b) / Math.max(a, b)) * 100);
  return { better: a < b ? "a" : "b", margin: `−${pct}%` };
}
function monthIndex(v?: string): number | null {
  const m = /^(\d{4})-(\d{2})$/.exec(v ?? "");
  return m ? Number(m[1]) * 12 + Number(m[2]) : null;
}

export function buildRows(
  model: ModelCardModel, rival: ModelCardModel, benchmarks: ModelCardBenchmark[],
  tokens: number, inputShare: number, labels: ModelCardLabels, money: (n: number) => string,
): Row[] {
  const rows: Row[] = [];
  const num = (
    label: string, a: number | undefined, b: number | undefined,
    fmt: (n: number) => string, judge: typeof ratioMargin,
  ) => {
    if (a == null && b == null) return;
    const verdict = a != null && b != null ? judge(a, b) : {};
    rows.push({
      label,
      a: a == null ? labels.notListed : fmt(a),
      b: b == null ? labels.notListed : fmt(b),
      ...verdict,
    });
  };
  num(labels.context, model.contextWindow, rival.contextWindow, formatTokens, ratioMargin);
  num(labels.maxOutput, model.maxOutput, rival.maxOutput, formatTokens, ratioMargin);
  const ka = monthIndex(model.knowledgeCutoff), kb = monthIndex(rival.knowledgeCutoff);
  rows.push({
    label: labels.knowledge,
    a: formatKnowledge(model.knowledgeCutoff),
    b: formatKnowledge(rival.knowledgeCutoff),
    ...(ka != null && kb != null && ka !== kb
      ? { better: (ka > kb ? "a" : "b") as "a" | "b", margin: `+${Math.abs(ka - kb)} mo` }
      : {}),
  });
  num(`${labels.input} per 1M`, model.pricing?.input, rival.pricing?.input,
    (n) => money(n), cheaperMargin);
  num(`${labels.output} per 1M`, model.pricing?.output, rival.pricing?.output,
    (n) => money(n), cheaperMargin);
  num(`${formatTokens(tokens)} ${labels.aMonth}`,
    monthlyCost(model, tokens, inputShare), monthlyCost(rival, tokens, inputShare),
    (n) => money(Math.round(n)), cheaperMargin);
  for (const bench of benchmarks) {
    const a = model.scores?.[bench.id], b = rival.scores?.[bench.id];
    if (a == null && b == null) continue;
    rows.push({
      label: bench.shortName ?? bench.name,
      a: a == null ? labels.notListed : a.toFixed(1),
      b: b == null ? labels.notListed : b.toFixed(1),
      ...(a != null && b != null && a !== b
        ? { better: (a > b ? "a" : "b") as "a" | "b", margin: `+${Math.abs(a - b).toFixed(1)}` }
        : {}),
    });
  }
  return rows;
}

interface Props {
  model: ModelCardModel;
  rival: ModelCardModel;
  rivals: ModelCardModel[];
  rows: Row[];
  sample: boolean;
  labels: ModelCardLabels;
  onPickRival: (id: string) => void;
}

export function CompareTable({ model, rival, rivals, rows, sample, labels, onPickRival }: Props) {
  const cell = (row: Row, side: "a" | "b") => (
    <span className={row.better === side ? "font-medium text-foreground" : "text-muted"}>
      <bdi dir="ltr">{side === "a" ? row.a : row.b}</bdi>
      {row.better === side && row.margin && (
        <span className="ms-2 font-normal text-secondary @max-[520px]:hidden">
          <bdi dir="ltr">{row.margin}</bdi>
          <span className="sr-only">, {labels.better}</span>
        </span>
      )}
    </span>
  );
  return (
    <div role="table" aria-label={`${model.name} compared with ${rival.name}`} className="text-[13px]">
      <div role="row" className="grid h-[52px] grid-cols-3 @max-[480px]:h-[45px] items-center gap-4 @max-[520px]:grid-cols-[102px_1fr_1fr] @max-[520px]:gap-2">
        <span className="text-muted">{sample ? labels.sampleData : ""}</span>
        <span className="flex items-center gap-2 font-medium text-foreground [&_svg]:h-[14px] [&_svg]:w-[14px]">
          <span aria-hidden="true" className="flex">{model.mark}</span>
          <bdi dir="ltr">{model.name}</bdi>
        </span>
        <span>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger className="flex h-8 items-center gap-2 rounded-full border border-border bg-surface px-3 font-medium text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus [&_svg]:h-[14px] [&_svg]:w-[14px]">
              <span aria-hidden="true" className="flex">{rival.mark}</span>
              <bdi dir="ltr">{rival.name}</bdi>
              <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true" />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end" sideOffset={6}
                className="z-50 min-w-[180px] rounded-[14px] border border-border bg-surface-raised p-1 shadow-lg"
              >
                {rivals.map((r) => (
                  <DropdownMenu.Item
                    key={r.id}
                    onSelect={() => onPickRival(r.id)}
                    className="flex cursor-pointer items-center gap-2 rounded-[10px] px-2.5 py-2 text-[13px] text-foreground outline-none data-[highlighted]:bg-surface-muted [&_svg]:h-[14px] [&_svg]:w-[14px]"
                  >
                    <span aria-hidden="true" className="flex">{r.mark}</span>
                    <bdi dir="ltr">{r.name}</bdi>
                    {r.id === rival.id && <Check size={14} strokeWidth={1.5} className="ms-auto" />}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </span>
      </div>
      {rows.map((row) => (
        <div
          key={row.label} role="row"
          className="grid h-[37px] grid-cols-3 @max-[480px]:h-[46.5px] items-center gap-4 border-t border-border-subtle @max-[520px]:grid-cols-[102px_1fr_1fr] @max-[520px]:gap-2"
        >
          <span role="rowheader" className="truncate text-secondary">
            <bdi dir="ltr">{row.label}</bdi>
          </span>
          <span role="cell">{cell(row, "a")}</span>
          <span role="cell">{cell(row, "b")}</span>
        </div>
      ))}
    </div>
  );
}
