import { Pipette, Trash2 } from "lucide-react";
import { useRef } from "react";
import type { MeshSwatch } from "./types";

export const ACCENT_FILL =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.08), 0.63)) c h))";

interface Props {
  palette: MeshSwatch[];
  base: string;
  baseSelected: boolean;
  currentColor: string;
  targetLabel: string;
  removeLabel: string;
  canRemove: boolean;
  accent?: string;
  onSelectBase: () => void;
  onPick: (swatch: MeshSwatch) => void;
  onCustom: (color: string) => void;
  onRemove: () => void;
}

export function Inspector(p: Props) {
  const groupRef = useRef<HTMLDivElement>(null);
  const ring = p.accent ?? ACCENT_FILL;
  const onKey = (e: React.KeyboardEvent) => {
    const keys = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const rtl = getComputedStyle(groupRef.current!).direction === "rtl";
    const idx = p.palette.findIndex(
      (s) => s.color.toLowerCase() === p.currentColor.toLowerCase(),
    );
    let next = idx < 0 ? 0 : idx;
    if (e.key === "Home") next = 0;
    else if (e.key === "End") next = p.palette.length - 1;
    else {
      const fwd = e.key === "ArrowDown" || (e.key === "ArrowRight") !== rtl;
      next = (next + (fwd ? 1 : -1) + p.palette.length) % p.palette.length;
    }
    p.onPick(p.palette[next]!);
    groupRef.current
      ?.querySelectorAll<HTMLButtonElement>('[role="radio"]')
      [next]?.focus();
  };
  return (
    <div className="flex flex-wrap items-center gap-1 max-[640px]:gap-y-2">
      <button
        type="button"
        aria-pressed={p.baseSelected}
        onClick={p.onSelectBase}
        className={`flex h-[34px] items-center gap-2 rounded-full ps-2 pe-3 text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] ${
          p.baseSelected
            ? "bg-foreground/8 text-foreground"
            : "text-text-secondary hover:bg-foreground/5"
        }`}
      >
        <span
          className="size-[18px] rounded-full shadow-[inset_0_0_0_1px_oklch(0_0_0/0.12)]"
          style={{ background: p.base }}
        />
        <bdi>Base</bdi>
      </button>
      <span aria-hidden className="mx-1 h-5 w-px bg-foreground/10 max-[640px]:hidden" />
      <div
        ref={groupRef}
        role="radiogroup"
        aria-label={p.targetLabel}
        onKeyDown={onKey}
        className="flex items-center gap-0.5 max-[640px]:order-3 max-[640px]:w-full max-[640px]:justify-between"
      >
        {p.palette.map((s) => {
          const checked =
            s.color.toLowerCase() === p.currentColor.toLowerCase();
          return (
            <button
              key={s.name}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={s.name}
              tabIndex={checked ? 0 : -1}
              onClick={() => p.onPick(s)}
              className="grid h-[34px] w-8 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] max-[640px]:h-10 max-[640px]:flex-1"
            >
              <span
                className="grid size-7 place-items-center rounded-full"
                style={
                  checked
                    ? { boxShadow: `inset 0 0 0 2px ${ring}` }
                    : undefined
                }
              >
                <span
                  className="size-5 rounded-full shadow-[inset_0_0_0_1px_oklch(0_0_0/0.12)]"
                  style={{ background: s.color }}
                />
              </span>
            </button>
          );
        })}
      </div>
      <span className="ms-auto flex items-center gap-1 min-[641px]:ms-0">
        <label className="relative grid size-[34px] cursor-pointer place-items-center rounded-full text-text-secondary transition-colors hover:bg-foreground/5 max-[640px]:size-10">
          <Pipette size={16} aria-hidden />
          <input
            type="color"
            aria-label={
              p.baseSelected
                ? "Custom color for the base"
                : "Custom color for the point"
            }
            value={/^#[0-9a-f]{6}$/i.test(p.currentColor) ? p.currentColor : "#888888"}
            onChange={(e) => p.onCustom(e.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
        <button
          type="button"
          aria-label={p.removeLabel}
          disabled={!p.canRemove}
          onClick={p.onRemove}
          className="grid size-[34px] place-items-center rounded-full text-text-secondary outline-none transition-colors hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] disabled:opacity-60 disabled:hover:bg-transparent"
        >
          <Trash2 size={16} aria-hidden />
        </button>
      </span>
    </div>
  );
}
