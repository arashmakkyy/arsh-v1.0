import { Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";
import { EnterIcon, Kbd, actionIcon } from "./parts";
import type { AiInlineEditLabels, QuickAction } from "./types";

export function Prompt({
  labels,
  actions,
  onRun,
  onClose,
}: {
  labels: AiInlineEditLabels;
  actions: QuickAction[];
  onRun: (instruction: string, action?: QuickAction) => void;
  onClose: () => void;
}) {
  const [value, setValue] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  const typed = value.trim();
  const options = typed
    ? [{ id: "__ask", label: `${labels.askAi.replace("Ask AI", "Ask")} ${typed}` }]
    : actions.map((action) => ({ id: action.id, label: action.label, action }));
  const run = (index: number) => {
    const option = options[index];
    if (!option) return;
    if ("action" in option && option.action) onRun(option.action.instruction, option.action);
    else onRun(typed);
  };
  return (
    <div className="w-[322px] max-w-[calc(100vw-16px)] overflow-hidden rounded-[18px] border border-border-subtle bg-surface shadow-[var(--shadow-floating)]">
      <div className="flex h-[46px] items-center gap-2 border-b border-border-subtle ps-3.5 pe-3">
        <Sparkles size={15} aria-hidden className="shrink-0 text-accent" />
        <input
          ref={inputRef}
          role="combobox"
          aria-expanded="true"
          aria-controls="ai-inline-edit-actions"
          aria-activedescendant={`ai-inline-edit-option-${active}`}
          aria-label={labels.promptLabel}
          value={value}
          placeholder={labels.promptPlaceholder}
          onChange={(event) => {
            setValue(event.target.value);
            setActive(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActive((index) => Math.min(index + 1, options.length - 1));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActive((index) => Math.max(index - 1, 0));
            } else if (event.key === "Enter") {
              event.preventDefault();
              run(active);
            } else if (event.key === "Escape") {
              event.preventDefault();
              onClose();
            }
          }}
          className="min-w-0 flex-1 bg-transparent text-[13px] leading-5 text-foreground outline-none placeholder:text-muted"
        />
        <Kbd>esc</Kbd>
      </div>
      <ul id="ai-inline-edit-actions" role="listbox" aria-label={labels.quickEdits} className="p-[5px]">
        {options.map((option, index) => (
          <li
            key={option.id}
            id={`ai-inline-edit-option-${index}`}
            role="option"
            aria-selected={index === active}
            onMouseEnter={() => setActive(index)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => run(index)}
            className={cn(
              "flex h-[34px] cursor-pointer items-center gap-2.5 rounded-[13px] px-[9px] text-[13px] leading-5",
              index === active
                ? "bg-[color-mix(in_oklab,var(--accent)_10%,var(--surface))] text-foreground"
                : "text-secondary",
            )}
          >
            <span className={cn("inline-flex shrink-0", index === active ? "text-accent" : "text-muted")}>
              {"action" in option && option.action ? actionIcon(option.action) : <EnterIcon />}
            </span>
            <span className="min-w-0 flex-1 truncate">
              <bdi dir="auto">{option.label}</bdi>
            </span>
            {index === active ? <EnterIcon /> : null}
          </li>
        ))}
      </ul>
      <div className="flex h-[38px] items-center gap-1.5 border-t border-border-subtle px-3 text-[12px] leading-4 text-muted">
        <Kbd>↑</Kbd>
        <Kbd>↓</Kbd>
        <span className="me-1.5">{labels.choose}</span>
        <Kbd>↵</Kbd>
        <span>{labels.run}</span>
      </div>
    </div>
  );
}
