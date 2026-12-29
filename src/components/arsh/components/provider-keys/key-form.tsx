import { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, LoaderCircle } from "lucide-react";
import { pickTransition } from "../../lib/motion-tokens";
import { PROVIDERS } from "./providers";
import { Crossfade } from "./parts";
import type { FormState } from "./use-provider-keys";
import type { ProviderKey, ProviderKeysLabels } from "./types";

type Phase = "idle" | "testing" | "saved" | "error";

export function KeyForm({
  form,
  existing,
  simulated,
  labels,
  onCancel,
  onSave,
}: {
  form: FormState;
  existing?: ProviderKey;
  simulated: boolean;
  labels: Required<ProviderKeysLabels>;
  onCancel: () => void;
  onSave: (
    value: string,
    onPhase: (phase: "testing" | "saved" | "error", error?: string) => void,
  ) => void;
}) {
  const meta = PROVIDERS[form.provider];
  const [value, setValue] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [attempted, setAttempted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const helperId = useId();
  const reduced = useReducedMotion();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const trimmed = value.trim();
  const formatError = trimmed ? meta.check(trimmed) : attempted ? meta.check("") : null;
  const formatOk = trimmed.length > 0 && !formatError;
  const busy = phase === "testing" || phase === "saved";

  const helper =
    phase === "testing"
      ? labels.testingConnection
      : phase === "error" && serverError
        ? serverError
        : formatError
          ? formatError
          : formatOk
            ? labels.formatOk
            : form.mode === "rotate" && existing
              ? `Replaces ${meta.maskPrefix}••••${existing.last4 ?? existing.value?.slice(-4) ?? ""} once the new key connects`
              : `Create one at ${meta.host}`;
  const helperTone =
    phase === "error" || formatError
      ? "text-danger"
      : formatOk && phase === "idle"
        ? "text-success"
        : "text-muted";

  const submit = () => {
    if (busy) return;
    if (!formatOk) {
      setAttempted(true);
      inputRef.current?.focus();
      return;
    }
    setServerError(null);
    onSave(trimmed, (next, error) => {
      setPhase(next === "error" ? "error" : next);
      if (error) setServerError(error);
    });
  };

  const saveLabel =
    phase === "testing"
      ? labels.testing
      : phase === "saved"
        ? form.mode === "rotate"
          ? labels.rotated
          : labels.saved
        : form.mode === "rotate"
          ? labels.rotate
          : labels.saveKey;

  return (
    <motion.form
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={pickTransition(reduced, {
        type: "spring",
        visualDuration: 0.24,
        bounce: 0,
      })}
      className="overflow-hidden"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onCancel();
        }
      }}
    >
      <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-2 gap-y-1.5 rounded-2xl bg-surface-muted p-2.5 [grid-template-areas:'input_input_input'_'helper_helper_helper'_'sample_cancel_save'] @[560px]:[grid-template-areas:'input_cancel_save'_'helper_helper_sample']">
        <label htmlFor={inputId} className="sr-only">
          {form.mode === "rotate" ? `New ${meta.name} key` : `${meta.name} API key`}
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          dir="ltr"
          value={value}
          disabled={busy}
          placeholder={meta.placeholder}
          aria-describedby={helperId}
          aria-invalid={Boolean(formatError || phase === "error")}
          onChange={(event) => {
            setValue(event.target.value);
            if (phase === "error") setPhase("idle");
          }}
          className="h-11 w-full min-w-0 rounded-[6px] [grid-area:input] border border-border bg-surface px-3.5 font-mono text-base text-foreground @[560px]:text-xs outline-none placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60 @[560px]:h-8"
        />
        <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="h-11 cursor-pointer rounded-[6px] px-3 [grid-area:cancel] text-[13px] font-medium text-secondary transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50 @[560px]:h-8"
          >
            {labels.cancel}
          </button>
          <button
            type="submit"
            disabled={busy}
            className="h-11 cursor-pointer rounded-[6px] [grid-area:save] @[560px]:min-w-[118px] bg-accent px-3 text-[13px] font-medium text-[oklch(100%_0_0)] transition outline-none hover:brightness-110 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-70 @[560px]:h-8 dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
          >
            <span className="flex items-center justify-center gap-1.5">
              {phase === "testing" && (
                <LoaderCircle size={14} strokeWidth={1.5} aria-hidden className="animate-spin" />
              )}
              {phase === "saved" && <Check size={14} strokeWidth={2} aria-hidden />}
              <Crossfade value={saveLabel}>{saveLabel}</Crossfade>
            </span>
        </button>
        <p
          id={helperId}
          className={`flex min-h-[18px] items-center gap-1 ps-1 text-xs leading-[18px] [grid-area:helper] ${helperTone}`}
        >
          {formatOk && phase === "idle" && <Check size={12} strokeWidth={2} aria-hidden />}
          <Crossfade value={helper}>
            <bdi>{helper}</bdi>
          </Crossfade>
        </p>
        {simulated && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setValue(meta.sample);
              inputRef.current?.focus();
            }}
            className="h-11 cursor-pointer justify-self-start pe-1 text-xs leading-[18px] text-secondary transition-colors outline-none [grid-area:sample] hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50 @[560px]:h-auto @[560px]:justify-self-end"
          >
            {labels.useSampleKey}
          </button>
        )}
      </div>
    </motion.form>
  );
}
