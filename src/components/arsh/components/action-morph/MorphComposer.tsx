import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { ArrowLeft, CircleAlert, CornerDownLeft, LoaderCircle, X } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { ActionMorphAction, ActionMorphDraft, ActionMorphLabels } from "./types";
import type { LogicalDirection } from "./direction";
import { IconButton } from "./IconButton";
import { MorphChoices } from "./MorphChoices";

export interface MorphComposerProps {
  action: ActionMorphAction;
  draft: ActionMorphDraft;
  labels: ActionMorphLabels;
  reduced: boolean;
  direction: LogicalDirection;
  pending: boolean;
  titleId: string;
  onDraftChange: (patch: Partial<ActionMorphDraft>) => void;
  onBack: () => void;
  onClose: () => void;
  onSubmit: (draft: ActionMorphDraft) => Promise<void>;
}

const FIELD_CLASS = [
  "block w-full box-border rounded-[18px] border-0 bg-[color-mix(in_oklab,var(--surface-muted)_80%,transparent)] px-3 py-2.5",
  "font-sans text-[13px] leading-body tracking-body text-foreground shadow-[inset_0_0_0_1px_var(--border-subtle)] outline-none",
  "transition-shadow duration-[var(--duration-fast)] ease-standard placeholder:text-muted",
  "focus:shadow-[inset_0_0_0_1px_var(--border-strong)]",
  "aria-invalid:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--danger)_60%,transparent)]",
].join(" ");

const SUBMIT_FACE_CLASS = [
  "col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5",
  "translate-y-1 opacity-0 transition-[opacity,transform] duration-[var(--duration-fast)] ease-standard",
  "data-[on=true]:translate-y-0 data-[on=true]:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none",
].join(" ");

/** Inline composer face: validation, draft editing, choices, pending and error states. */
export function MorphComposer({
  action,
  draft,
  labels,
  reduced,
  direction,
  pending,
  titleId,
  onDraftChange,
  onBack,
  onClose,
  onSubmit,
}: MorphComposerProps) {
  const composer = action.composer;
  const multiline = composer.multiline === true;
  const errorId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const fieldRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const controls = useAnimationControls();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fieldRef.current?.focus();
  }, []);

  const emptyMessage =
    composer.emptyHint ??
    (multiline ? labels.emptyMultiline(composer.title) : labels.emptySingle(composer.title));

  const shake = () => {
    if (reduced) return;
    void controls.start({
      x: [0, -5, 5, -3, 3, 0],
      transition: { duration: 0.32, ease: [...motionTokens.ease.standard] },
    });
  };

  const submit = async () => {
    if (pending) return;
    const text = draft.text.trim();
    if (!text) {
      setError(emptyMessage);
      shake();
      fieldRef.current?.focus();
      return;
    }
    setError(null);
    try {
      await onSubmit({ ...draft, text });
    } catch {
      setError(labels.saveError);
      shake();
    }
  };

  const updateText = (text: string) => {
    if (error) setError(null);
    onDraftChange({ text });
  };

  const handleFieldKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!multiline) return;
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && !event.nativeEvent.isComposing) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  const setField = (node: HTMLInputElement | HTMLTextAreaElement | null) => {
    fieldRef.current = node;
  };

  const fieldAria = {
    "aria-labelledby": titleId,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
  } as const;

  const submitText = `${composer.submitLabel} ${action.label.toLowerCase()}`;
  const hasChoices = Boolean(composer.choices && composer.choices.options.length > 0);

  return (
    <motion.form
      ref={formRef}
      noValidate
      aria-busy={pending || undefined}
      animate={controls}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      className="grid gap-3"
    >
      <header className="flex min-h-9 items-center gap-1">
        <IconButton label={labels.back} onClick={onBack} disabled={pending}>
          <ArrowLeft
            size={16}
            strokeWidth={1.75}
            aria-hidden="true"
            className={direction === "rtl" ? "rotate-180" : undefined}
          />
        </IconButton>
        <h2 id={titleId} className="min-w-0 flex-1 truncate ps-0.5 text-sm font-medium text-foreground">
          {composer.title}
        </h2>
        <IconButton label={labels.close} onClick={onClose} disabled={pending}>
          <X size={16} strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
      </header>

      {multiline ? (
        <textarea
          ref={setField}
          rows={3}
          value={draft.text}
          placeholder={composer.placeholder}
          readOnly={pending}
          onChange={(event) => updateText(event.target.value)}
          onKeyDown={handleFieldKeyDown}
          {...fieldAria}
          className={`${FIELD_CLASS} min-h-[5.5rem] resize-none leading-body [scrollbar-width:thin]`}
        />
      ) : (
        <input
          ref={setField}
          type="text"
          autoComplete="off"
          value={draft.text}
          placeholder={composer.placeholder}
          readOnly={pending}
          onChange={(event) => updateText(event.target.value)}
          onKeyDown={handleFieldKeyDown}
          {...fieldAria}
          className={FIELD_CLASS}
        />
      )}

      {hasChoices && composer.choices ? (
        <MorphChoices
          choices={composer.choices}
          value={draft.choice ?? composer.choices.options[0]}
          disabled={pending}
          reduced={reduced}
          direction={direction}
          onChange={(choice) => {
            if (error) setError(null);
            onDraftChange({ choice });
          }}
        />
      ) : null}

      <footer className="flex min-h-9 items-center justify-between gap-3 ps-1">
        <div className="relative flex min-w-0 flex-1" aria-live="polite">
          <AnimatePresence initial={false} mode="wait">
            {error ? (
              <motion.span
                key={error}
                id={errorId}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={pickTransition(
                  reduced,
                  { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.standard] },
                  motionTokens.reduced.fade,
                )}
                className="inline-flex items-center gap-1.5 text-xs text-danger"
              >
                <CircleAlert size={14} strokeWidth={1.6} aria-hidden="true" className="flex-none" />
                {error}
              </motion.span>
            ) : null}
          </AnimatePresence>
        </div>

        <button
          type="submit"
          aria-disabled={pending || undefined}
          aria-label={pending ? labels.saving : submitText}
          className="grid h-8 min-h-8 flex-none cursor-pointer touch-manipulation place-items-center rounded-[calc(var(--radius-control)-1px)] border border-accent bg-accent px-3 font-sans text-sm font-medium text-accent-foreground outline-none transition-[background-color,opacity] duration-[var(--duration-fast)] ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] active:opacity-[.84] aria-disabled:cursor-progress [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent-strong [@media(hover:hover)_and_(pointer:fine)]:hover:border-accent-strong"
        >
          <span aria-hidden="true" data-on={pending ? undefined : "true"} className={SUBMIT_FACE_CLASS}>
            {submitText}
            <CornerDownLeft size={14} strokeWidth={1.6} aria-hidden="true" />
          </span>
          <span aria-hidden="true" data-on={pending ? "true" : undefined} className={SUBMIT_FACE_CLASS}>
            <LoaderCircle
              size={16}
              strokeWidth={1.6}
              aria-hidden="true"
              className="animate-spin [animation-duration:0.8s] motion-reduce:[animation-duration:2.4s]"
            />
            {labels.saving}
          </span>
        </button>
      </footer>
    </motion.form>
  );
}
