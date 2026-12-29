import { forwardRef, useState } from "react";
import { ComposerListbox, type ListOption } from "./listbox";
import { TokenPill } from "./marks";
import { segments, type Trigger } from "./tokens";
import type { AiComposerLabels, ComposerToken } from "./types";

export interface FieldProps {
  value: string;
  tokens: ComposerToken[];
  placeholder: string;
  labels: AiComposerLabels;
  hintId: string;
  listId: string;
  trigger: Trigger | null;
  options: ListOption[];
  activeIndex: number;
  onChange: (value: string, caret: number) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onPaste: (event: React.ClipboardEvent<HTMLTextAreaElement>) => void;
  onPick: (option: ListOption) => void;
  onHoverOption: (index: number) => void;
}

/** Autosizing textarea with a token mirror drawn underneath transparent text. */
export const ComposerField = forwardRef<HTMLTextAreaElement, FieldProps>(function ComposerField(
  props,
  ref,
) {
  const { value, tokens, labels, trigger, options, activeIndex } = props;
  const [scrollTop, setScrollTop] = useState(0);
  const open = trigger !== null && options.length > 0;
  return (
    <div className="relative">
      {open && (
        <ComposerListbox
          id={props.listId}
          kind={trigger.kind}
          options={options}
          activeIndex={activeIndex}
          labels={labels}
          onPick={props.onPick}
          onHover={props.onHoverOption}
        />
      )}
      <div className="relative">
        <div
          aria-hidden="true"
          className="max-h-[176px] min-h-10 overflow-hidden whitespace-pre-wrap break-words px-[10px] py-2 text-[13px] leading-5 text-foreground @max-[560px]:text-[16px]"
        >
          <div style={{ transform: `translateY(${-scrollTop}px)` }}>
            {value
              ? segments(value, tokens).map((seg, i) =>
                  seg.token ? <TokenPill key={i} text={seg.text} /> : <span key={i}>{seg.text}</span>,
                )
              : "\u00a0"}
            {value.endsWith("\n") ? "\u00a0" : null}
          </div>
        </div>
        <textarea
          ref={ref}
          rows={1}
          value={value}
          placeholder={props.placeholder}
          aria-label={labels.message}
          aria-describedby={props.hintId}
          aria-autocomplete="list"
          aria-controls={open ? props.listId : undefined}
          aria-activedescendant={open ? `${props.listId}-${options[activeIndex]?.id}` : undefined}
          spellCheck
          onChange={event => props.onChange(event.target.value, event.target.selectionStart ?? 0)}
          onKeyDown={props.onKeyDown}
          onPaste={props.onPaste}
          onScroll={event => setScrollTop(event.currentTarget.scrollTop)}
          className="absolute inset-0 h-full w-full resize-none overflow-y-auto bg-transparent px-[10px] py-2 text-[13px] leading-5 text-transparent @max-[560px]:text-[16px] caret-[var(--foreground)] outline-none placeholder:text-muted selection:bg-[color-mix(in_oklab,var(--accent)_28%,transparent)]"
        />
      </div>
      <p id={props.hintId} className="sr-only">
        {labels.hint}
      </p>
    </div>
  );
});
