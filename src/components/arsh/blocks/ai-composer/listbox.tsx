import { Check } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "./cn";
import { CommandIcon, MentionMark } from "./marks";
import type { CommandOption, MentionOption } from "./sample-data";
import type { AiComposerLabels } from "./types";

export interface ListOption {
  id: string;
  name: string;
  note: string;
  group?: "files" | "docs";
  command?: CommandOption;
  mention?: MentionOption;
}

export function ComposerListbox({
  id,
  kind,
  options,
  activeIndex,
  labels,
  onPick,
  onHover,
}: {
  id: string;
  kind: "command" | "mention";
  options: ListOption[];
  activeIndex: number;
  labels: AiComposerLabels;
  onPick: (option: ListOption) => void;
  onHover: (index: number) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);
  if (options.length === 0) return null;
  let lastGroup: string | undefined;
  return (
    <div
      ref={listRef}
      id={id}
      role="listbox"
      aria-label={kind === "command" ? labels.commands : labels.mentionFileOrDoc}
      className="absolute bottom-full start-[9px] z-40 mb-2 max-h-[300px] w-[300px] max-w-full overflow-y-auto rounded-[16px] border border-border-subtle bg-surface p-1.5 shadow-[0_16px_40px_-12px_oklch(0%_0_0/0.18),0_2px_8px_oklch(0%_0_0/0.06)]"
    >
      {options.map((option, index) => {
        const active = index === activeIndex;
        const showGroup = kind === "mention" && option.group !== lastGroup;
        lastGroup = option.group;
        return (
          <div key={option.id}>
            {showGroup && (
              <div className="px-2.5 pb-1 pt-2 text-[12px] leading-4 text-muted" aria-hidden="true">
                {option.group === "files" ? labels.files : labels.docs}
              </div>
            )}
            <div
              id={`${id}-${option.id}`}
              role="option"
              aria-selected={active}
              data-index={index}
              onMouseDown={event => {
                event.preventDefault();
                onPick(option);
              }}
              onMouseEnter={() => onHover(index)}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-[11px] px-2.5 py-2 select-none",
                active && "bg-[color-mix(in_oklab,var(--accent)_9%,var(--surface))]",
              )}
            >
              {option.command ? (
                <CommandIcon icon={option.command.icon} active={active} />
              ) : (
                <span className={cn("inline-flex shrink-0", active ? "text-accent" : "text-secondary")}>
                  <MentionMark mark={option.mention?.mark} />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "block truncate text-[13px] font-medium leading-[18px]",
                    active ? "text-accent" : "text-foreground",
                  )}
                >
                  <bdi dir="auto">{option.name}</bdi>
                </span>
                <span className="block truncate text-[12px] leading-4 text-muted">
                  <bdi dir="auto">{option.note}</bdi>
                </span>
              </span>
              {active && <Check size={14} aria-hidden="true" className="shrink-0 text-accent" />}
            </div>
          </div>
        );
      })}
    </div>
  );
}
