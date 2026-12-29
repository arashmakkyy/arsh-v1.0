import { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { pickTransition } from "../../lib/motion-tokens";
import type { EnrichColumnDefinition, EnrichColumnLabels } from "./types";

interface Props {
  column: EnrichColumnDefinition;
  labels: EnrichColumnLabels;
  onSave: (column: EnrichColumnDefinition) => void;
  onCancel: () => void;
}

const fieldClass =
  "w-full rounded-[14px] border border-border-strong/60 bg-surface px-3 text-[13px] leading-5 text-foreground outline-none transition-shadow placeholder:text-muted focus:border-(--ec-accent) focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--ec-accent)_18%,transparent)]";

export function ColumnEditor({ column, labels, onSave, onCancel }: Props) {
  const [name, setName] = useState(column.name);
  const [prompt, setPrompt] = useState(column.prompt);
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const uid = useId();
  const reduced = useReducedMotion();

  useEffect(() => {
    promptRef.current?.focus();
  }, []);

  const save = () => {
    if (name.trim() && prompt.trim()) onSave({ name: name.trim(), prompt: prompt.trim() });
  };

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={pickTransition(reduced, {
        type: "spring",
        stiffness: 420,
        damping: 42,
        mass: 1,
      })}
      className="overflow-hidden"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onCancel();
        }
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) save();
      }}
    >
      <div className="flex flex-col gap-4 px-5 pb-4 pt-1 max-[440px]:px-4">
        <div className="flex flex-col gap-2">
          <label htmlFor={`${uid}-name`} className="text-[13px] font-medium leading-5">
            {labels.columnName}
          </label>
          <input
            id={`${uid}-name`}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={`${fieldClass} h-[38px]`}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={`${uid}-prompt`} className="text-[13px] font-medium leading-5">
            {labels.prompt}
          </label>
          <textarea
            id={`${uid}-prompt`}
            ref={promptRef}
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            rows={2}
            className={`${fieldClass} h-16 resize-y py-2.5`}
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="me-auto text-xs text-muted">{labels.savingReruns}</span>
          <button
            type="button"
            onClick={onCancel}
            className="h-8 rounded-[13px] border border-border px-3.5 text-[13px] font-medium transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ec-accent)"
          >
            {labels.cancel}
          </button>
          <button
            type="button"
            onClick={save}
            disabled={!name.trim() || !prompt.trim()}
            className="h-8 rounded-[13px] bg-(--ec-accent) px-3.5 text-[13px] font-medium text-control-thumb transition hover:brightness-110 disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ec-accent)"
          >
            {labels.saveAndRun}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
