import type { ChordCategory, ChordGroup } from "./types";

// Category hues derived from the foundation tone tokens with relative oklch:
// bright blue, purple-magenta, amber-gold, green. Lightness/chroma caps keep
// the dark-mode variants luminous instead of neon (tone tokens lighten in dark).
const SERIES = [
  "oklch(from var(--tone-sky) calc(min(l + 0.03, 0.71)) calc(min(c * 1.82, 0.2 - max(0, l - 0.6) * 0.25)) calc(h + 19))",
  "oklch(from var(--tone-orchid) calc(min(l - 0.07, 0.51 - max(0, l - 0.6) * 0.13)) calc(min(c * 1.12, 0.2)) calc(h - 6))",
  "oklch(from var(--tone-amber) calc(min(l + 0.13, 0.68 - max(0, l - 0.6) * 0.18)) calc(min(c * 1.5, 0.18 - max(0, l - 0.6) * 0.1)) calc(h + 15 - max(0, l - 0.6) * 140))",
  "oklch(from var(--tone-green) calc(min(l + 0.02, 0.72)) calc(min(c * 1.3, 0.17)) calc(h - 6))",
];

export const seriesVar = (index: number) => SERIES[index % SERIES.length]!;

export function LegendRows(props: {
  groups: ChordGroup[];
  sent: number[];
  colorOf: (group: ChordGroup, index: number) => string;
  activeId: string | null;
  format: (value: number) => string;
  onIsolate: (id: string | null) => void;
  onToggle: (id: string) => void;
}) {
  return (
    <ul className="grid w-[280px] max-w-full grid-cols-1 @max-[600px]:w-full @max-[600px]:grid-cols-2 @max-[600px]:gap-x-4">
      {props.groups.map((group, i) => {
        const active = props.activeId === group.id;
        const dimmed = props.activeId !== null && !active;
        return (
          <li key={group.id}>
            <button
              type="button"
              aria-pressed={active}
              onMouseEnter={() => props.onIsolate(group.id)}
              onMouseLeave={() => props.onIsolate(null)}
              onFocus={() => props.onIsolate(group.id)}
              onBlur={() => props.onIsolate(null)}
              onClick={() => props.onToggle(group.id)}
              className={`flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 @max-[600px]:px-1.5 text-[13px] leading-[1.45] transition-[background-color,color,opacity] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                active
                  ? "bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))] text-accent"
                  : "text-secondary hover:bg-surface-muted"
              } ${dimmed ? "opacity-55" : ""}`}
            >
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-[3px]"
                style={{ backgroundColor: props.colorOf(group, i) }}
              />
              <span className="min-w-0 flex-1 truncate text-start">{group.label}</span>
              <span className={`tabular-nums ${active ? "font-medium" : "text-foreground"}`}>
                {props.format(props.sent[i] ?? 0)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function CategoryLegend(props: { categories: ChordCategory[] }) {
  if (props.categories.length === 0) return null;
  return (
    <ul className="flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-1">
      {props.categories.slice(0, 4).map((category, i) => (
        <li key={category.id} className="flex items-center gap-2 text-xs leading-[1.45] text-secondary">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-[3px]"
            style={{ backgroundColor: seriesVar(i) }}
          />
          {category.label}
        </li>
      ))}
    </ul>
  );
}

function TipRow(props: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="truncate text-secondary">{props.label}</span>
      <span className="font-medium tabular-nums text-foreground">{props.value}</span>
    </div>
  );
}

export function GroupTip(props: {
  label: string;
  sent: string;
  received: string;
  mostWith: string | null;
}) {
  return (
    <div className="grid gap-0.5 text-[13px] leading-[1.45]">
      <p className="mb-0.5 font-medium text-foreground">{props.label}</p>
      <TipRow label="Sent" value={props.sent} />
      <TipRow label="Received" value={props.received} />
      {props.mostWith ? <p className="mt-0.5 text-xs text-muted">Most with {props.mostWith}</p> : null}
    </div>
  );
}

export function RibbonTip(props: {
  fromLabel: string;
  toLabel: string;
  forward: string;
  backward: string;
  share: string;
}) {
  return (
    <div className="grid gap-0.5 text-[13px] leading-[1.45]">
      <TipRow label={`${props.fromLabel} → ${props.toLabel}`} value={props.forward} />
      <TipRow label={`${props.toLabel} → ${props.fromLabel}`} value={props.backward} />
      <p className="mt-0.5 text-xs text-muted">{props.share} of all flows</p>
    </div>
  );
}

export function HiddenMatrix(props: {
  groups: ChordGroup[];
  matrix: number[][];
  label: string;
  format: (value: number) => string;
}) {
  return (
    <div className="sr-only">
    <table>
      <caption>{props.label}, rows send to columns</caption>
      <thead>
        <tr>
          <th scope="col">From</th>
          {props.groups.map((g) => (
            <th key={g.id} scope="col">
              {g.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {props.groups.map((row, i) => (
          <tr key={row.id}>
            <th scope="row">{row.label}</th>
            {props.groups.map((col, j) => (
              <td key={col.id}>{i === j ? "" : props.format(Math.max(0, props.matrix[i]?.[j] ?? 0))}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  );
}
