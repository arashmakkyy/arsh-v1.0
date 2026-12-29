import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatPercent, formatTokens } from "./format";
import type { ContextModel, ContextPart } from "./types";

export const PART_ORDER: ContextPart[] = ["system", "tools", "files", "summary", "messages", "free", "reserved"];

/** Category colors derived from the shared Arsh tone tokens (legend swatches). */
export const PART_COLOR: Record<ContextPart, string> = {
  system: "oklch(from var(--tone-orchid) calc(0.45 - max(l - 0.52, 0) * 0.45) calc(c * 1.12) calc(h - 6))",
  tools: "oklch(from var(--tone-amber) calc(0.68 - max(l - 0.55, 0) * 0.9) calc(c * 1.5) calc(h + 15))",
  files: "oklch(from var(--tone-teal) calc(0.54 - max(l - 0.5, 0) * 0.65) calc(c * 2.1) calc(h + 9))",
  summary: "oklch(from var(--tone-sky) calc(0.81 - max(l - 0.51, 0) * 2.12) calc(c * (0.64 - max(l - 0.51, 0) * 0.9)) calc(h + 19))",
  messages: "oklch(from var(--tone-sky) calc(0.54 + max(l - 0.51, 0) * 0.35) calc(c * 1.8) calc(h + 19))",
  free: "oklch(from var(--surface-muted) calc(l - max(0.5 - l, 0) * 0.11) c h)",
  reserved: "transparent",
};

/**
 * Grid cell colors: identical to the swatches in light mode, but heavily
 * muted in dark mode (tone tokens lighten there, so the correction terms
 * only engage when the token lightness rises above its light value).
 * Messages stay bright in both themes.
 */
export const CELL_COLOR: Record<ContextPart, string> = {
  system: "oklch(from var(--tone-orchid) calc(0.45 - max(l - 0.52, 0) * 0.65) calc(c * (1.12 - max(l - 0.52, 0) * 2.9)) calc(h - 6))",
  tools: "oklch(from var(--tone-amber) calc(0.68 - max(l - 0.55, 0) * 1.28) calc(c * (1.5 - max(l - 0.55, 0) * 3.8)) calc(h + 15 - max(l - 0.55, 0) * 90))",
  files: "oklch(from var(--tone-teal) calc(0.54 - max(l - 0.5, 0) * 0.92) calc(c * (2.1 - max(l - 0.5, 0) * 6)) calc(h + 9 - max(l - 0.5, 0) * 110))",
  summary: PART_COLOR.summary,
  messages: PART_COLOR.messages,
  free: PART_COLOR.free,
  reserved: "transparent",
};

/** Legend ink for non-messages rows: near-foreground in light, muted grey in dark. */
const LEGEND_INK = "oklch(from var(--foreground) calc(l + max(0.5 - l, 0) * 0.15 - max(l - 0.5, 0) * 1.02) c h)";
/** Dimmer ink for percent / none-yet column on non-messages rows. */
const LEGEND_DIM = "oklch(from var(--foreground) calc(l + max(0.5 - l, 0) * 1.2 - max(l - 0.5, 0) * 1.33) c h)";

/** Largest-remainder allocation of the fixed 200 cells across parts. */
export function allocateCells(parts: Record<ContextPart, number>, window: number): ContextPart[] {
  const total = 200;
  const exact = PART_ORDER.map(part => ({ part, cells: window > 0 ? (parts[part] / window) * total : 0 }));
  const counts = new Map(exact.map(e => [e.part, Math.floor(e.cells)]));
  let left = total - [...counts.values()].reduce((a, b) => a + b, 0);
  const byRemainder = [...exact].sort((a, b) => b.cells - Math.floor(b.cells) - (a.cells - Math.floor(a.cells)));
  for (const e of byRemainder) {
    if (left <= 0) break;
    if (parts[e.part] <= 0) continue;
    counts.set(e.part, (counts.get(e.part) ?? 0) + 1);
    left -= 1;
  }
  // Any shortfall (empty parts skipped) lands in free space.
  if (left > 0) counts.set("free", (counts.get("free") ?? 0) + left);
  const cells: ContextPart[] = [];
  for (const part of PART_ORDER) for (let i = 0; i < (counts.get(part) ?? 0); i++) cells.push(part);
  return cells.slice(0, total);
}

/** Token readout that rolls to its new value. */
export function RollingTokens({ value, reduced }: { value: number; reduced: boolean }) {
  const [shown, setShown] = useState(value);
  const fromRef = useRef(value);
  useEffect(() => {
    if (reduced || fromRef.current === value) {
      fromRef.current = value;
      setShown(value);
      return;
    }
    const from = fromRef.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 450);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = from + (value - from) * eased;
      setShown(current);
      fromRef.current = current;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduced]);
  return <span className="tabular-nums">{formatTokens(shown)}</span>;
}

interface GridProps {
  cells: ContextPart[];
  threshold: number;
  highlight: ContextPart | null;
  waveFrom: number;
  waveKey: number;
  reduced: boolean;
  label: string;
  messagesColor?: string;
}

export function CellGrid({ cells, threshold, highlight, waveFrom, waveKey, reduced, label, messagesColor }: GridProps) {
  return (
    <div role="img" aria-label={label} className="relative">
      <div className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px]" aria-hidden="true">
        {cells.map((part, i) => {
          const delay = reduced ? 0 : Math.min(360, Math.abs(i - waveFrom) * 5);
          const dimmed = highlight !== null && highlight !== part;
          return (
            <span
              key={`${waveKey}-${i}`}
              className="aspect-square rounded-[4px] transition-[background-color,opacity,box-shadow] duration-300"
              style={{
                backgroundColor: part === "messages" && messagesColor ? messagesColor : CELL_COLOR[part],
                boxShadow: part === "reserved" ? "inset 0 0 0 1px var(--border-strong)" : undefined,
                opacity: dimmed ? 0.22 : 1,
                transitionDelay: `${delay}ms`,
              }}
            />
          );
        })}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 border-t border-dashed border-border-strong"
        style={{ top: `calc(${(threshold * 100).toFixed(1)}% + 2px)` }}
      />
    </div>
  );
}

interface LegendProps {
  parts: Record<ContextPart, number>;
  window: number;
  labels: Record<ContextPart, string>;
  noneYet: string;
  highlight: ContextPart | null;
  onHighlight: (part: ContextPart | null) => void;
  messagesColor?: string;
}

export function Legend({ parts, window, labels, noneYet, highlight, onHighlight, messagesColor }: LegendProps) {
  return (
    <ul className="min-w-0" onMouseLeave={() => onHighlight(null)}>
      {PART_ORDER.map(part => {
        const tokens = parts[part];
        const active = highlight === part;
        return (
          <li
            key={part}
            onMouseEnter={() => onHighlight(part)}
            className={`flex h-[35px] items-center gap-2.5 border-b border-border-subtle text-[13px] leading-5 transition-opacity last:border-b-0 ${
              highlight !== null && !active ? "opacity-45" : ""
            }`}
          >
            <span
              aria-hidden="true"
              className="size-2.5 flex-none rounded-[3px]"
              style={{
                backgroundColor: part === "messages" && messagesColor ? messagesColor : PART_COLOR[part],
                boxShadow: part === "reserved" ? "inset 0 0 0 1px var(--border-strong)" : undefined,
              }}
            />
            <span
              className={`min-w-0 flex-1 truncate ${active || part === "messages" ? "font-medium text-foreground" : ""}`}
              style={active || part === "messages" ? undefined : { color: LEGEND_INK }}
            >
              {labels[part]}
            </span>
            {part === "summary" && tokens === 0 ? (
              <span className="flex-none" style={{ color: LEGEND_DIM }}>{noneYet}</span>
            ) : (
              <>
                <span
                  className={`flex-none tabular-nums ${part === "messages" ? "font-medium text-foreground" : ""}`}
                  style={part === "messages" ? undefined : { color: LEGEND_INK }}
                >
                  {formatTokens(tokens)}
                </span>
                <span
                  className={`w-9 flex-none text-end tabular-nums ${part === "messages" ? "text-muted" : ""}`}
                  style={part === "messages" ? undefined : { color: LEGEND_DIM }}
                >
                  {formatPercent(tokens, window)}
                </span>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}

interface ModelMenuProps {
  models: ContextModel[];
  model: ContextModel;
  ariaLabel: string;
  onPick: (model: ContextModel) => void;
}

export function ModelMenu({ models, model, ariaLabel, onPick }: ModelMenuProps) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={ariaLabel}
          className="inline-flex h-8 flex-none items-center gap-2 rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] font-medium leading-none text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent data-[state=open]:bg-surface-muted"
        >
          {model.mark}
          <span className="whitespace-nowrap">{model.name}</span>
          <span className="tabular-nums text-muted">{formatTokens(model.window)}</span>
          <ChevronDown className="size-3.5 flex-none text-muted" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          className="z-50 w-[228px] rounded-2xl border border-border-subtle bg-surface-raised p-[5px] text-foreground shadow-floating"
        >
          <DropdownMenu.RadioGroup
            value={model.id}
            onValueChange={id => {
              const next = models.find(m => m.id === id);
              if (next) onPick(next);
            }}
          >
            {models.map(m => (
              <DropdownMenu.RadioItem
                key={m.id}
                value={m.id}
                className="flex h-9 cursor-pointer items-center gap-2.5 rounded-xl pe-2.5 ps-2.5 text-[13px] leading-5 outline-none data-[highlighted]:bg-surface-muted"
              >
                {m.mark}
                <span className="min-w-0 flex-1 truncate">{m.name}</span>
                <span className="flex-none tabular-nums text-muted">{formatTokens(m.window)}</span>
                <span className="grid size-4 flex-none place-items-center">
                  {m.id === model.id && <Check className="size-4" style={{ color: PART_COLOR.messages }} strokeWidth={1.5} aria-hidden="true" />}
                </span>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
