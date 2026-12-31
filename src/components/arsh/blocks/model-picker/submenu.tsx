import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ChevronLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { ACCENT_INK, ROW } from "./classes";
import { cn } from "./cn";
import { EFFORT_META } from "./data";
import { ModelMark } from "./marks";
import { CheckMark, useHighlightSetter, useRowHighlight } from "./menu";
import type { Effort, PickerModel, PickerProvider } from "./types";

export function EffortRows({
  levels, value, defaultLevel, onSelect, autoHighlight = false,
}: {
  levels: Effort[]; value: Effort; defaultLevel?: Effort;
  onSelect: (effort: Effort) => void;
  /** Highlight the selected row on mount (mobile effort page). */
  autoHighlight?: boolean;
}) {
  return (
    <DropdownMenu.RadioGroup value={value}>
      {levels.map((level) => (
        <EffortRow
          key={level}
          level={level}
          selected={level === value}
          isDefault={level === defaultLevel}
          onSelect={onSelect}
          autoHighlight={autoHighlight}
        />
      ))}
    </DropdownMenu.RadioGroup>
  );
}

function EffortRow({
  level, selected, isDefault, onSelect, autoHighlight,
}: {
  level: Effort; selected: boolean; isDefault: boolean;
  onSelect: (effort: Effort) => void;
  autoHighlight: boolean;
}) {
  const hl = useRowHighlight();
  const setHighlight = useHighlightSetter();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!autoHighlight || !selected) return;
    // Page-open highlight lands on the selected row; re-assert once after
    // the stationary pointer's enter event on the swapped-in rows.
    setHighlight(ref.current);
    const t = setTimeout(() => setHighlight(ref.current), 150);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const meta = EFFORT_META[level];
  return (
    <DropdownMenu.RadioItem
      ref={ref}
      value={level}
      onSelect={() => onSelect(level)}
      className={cn(ROW, "h-[50px] gap-3 py-1.5 ps-3 pe-2.5")}
      {...hl}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-px">
        <span className="flex items-baseline gap-2">
          <span className={cn("text-[13px] leading-[16.9px] font-medium tracking-[-0.13px]", selected && ACCENT_INK)}>
            {meta.label}
          </span>
          {isDefault ? (
            <span className="text-[12px] leading-[15.6px] tracking-[-0.13px] text-muted">Default</span>
          ) : null}
        </span>
        <span className="truncate text-[12px] leading-[16.2px] tracking-[-0.13px] text-secondary" dir="auto">
          {meta.note}
        </span>
      </span>
      <CheckMark show={selected} />
    </DropdownMenu.RadioItem>
  );
}

export function MoreRows({
  models, providers, selectedId, onSelect,
}: {
  models: PickerModel[]; providers: PickerProvider[]; selectedId: string;
  onSelect: (model: PickerModel) => void;
}) {
  return (
    <DropdownMenu.RadioGroup value={selectedId}>
      {providers
        .map((provider) => ({ provider, group: models.filter((m) => m.provider === provider.id) }))
        .filter(({ group }) => group.length > 0)
        .map(({ provider, group }, gi) => (
          <div key={provider.id}>
            <div
              className={cn(
                "px-2.5 pb-1 text-[12px] leading-[15.6px] tracking-[-0.13px] text-muted",
                gi === 0 ? "pt-1.5" : "pt-2.5",
              )}
            >
              {provider.name}
            </div>
            {group.map((model) => (
              <MoreRow
                key={model.id}
                model={model}
                providers={providers}
                selected={model.id === selectedId}
                onSelect={onSelect}
              />
            ))}
          </div>
        ))}
    </DropdownMenu.RadioGroup>
  );
}

function MoreRow({
  model, providers, selected, onSelect,
}: {
  model: PickerModel; providers: PickerProvider[]; selected: boolean;
  onSelect: (model: PickerModel) => void;
}) {
  const hl = useRowHighlight();
  return (
    <DropdownMenu.RadioItem
      value={model.id}
      onSelect={() => onSelect(model)}
      className={cn(ROW, "min-h-[38px] gap-1.5 px-2.5 py-1.5")}
      {...hl}
    >
      <ModelMark model={model} providers={providers} size={16} />
      <span className={cn("min-w-0 flex-1 text-[13px] leading-[18.85px] font-medium tracking-[-0.13px]", selected && ACCENT_INK)}>
        <bdi dir="ltr">{model.name}</bdi>
      </span>
      {model.tag ? (
        <span className={cn(
          "shrink-0 rounded-full border border-[color-mix(in_oklab,var(--series-1)_18%,var(--surface))] bg-[color-mix(in_oklab,var(--series-1)_7%,var(--surface))] px-2 py-0.5 text-[12px] leading-4 font-medium tracking-[-0.13px]",
          ACCENT_INK,
        )}>
          {model.tag}
        </span>
      ) : null}
      {selected ? <CheckMark show /> : null}
    </DropdownMenu.RadioItem>
  );
}

export function BackRow({ label, onSelect }: { label: string; onSelect: (e: Event) => void }) {
  const hl = useRowHighlight();
  return (
    <DropdownMenu.Item onSelect={onSelect} className={cn(ROW, "h-10 gap-1 px-2.5")} {...hl}>
      <ChevronLeft size={15} strokeWidth={1.5} className="shrink-0 text-muted rtl:-scale-x-100" aria-hidden="true" />
      <span className="text-[13px] leading-[18.85px] font-medium tracking-[-0.13px]">{label}</span>
    </DropdownMenu.Item>
  );
}

