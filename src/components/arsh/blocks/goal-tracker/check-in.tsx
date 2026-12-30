import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { cn } from "./cn";
import { CONFIDENCE_LABEL, formatGoalValue, keyResultProgress } from "./lib";
import { GhostButton, PrimaryButton } from "./parts";
import type { GoalConfidence, GoalKeyResult } from "./types";

const CONFIDENCES: GoalConfidence[] = ["on-track", "at-risk", "off-track"];

export interface CheckInDraft {
  value: number;
  confidence: GoalConfidence;
  note: string;
}

export function CheckInForm({
  kr,
  active,
  preset,
  onCancel,
  onSave,
}: {
  kr: GoalKeyResult;
  active: boolean;
  preset?: { value: number; confidence: GoalConfidence };
  onCancel: () => void;
  onSave: (draft: CheckInDraft) => Promise<void>;
}) {
  const [value, setValue] = useState("");
  const [confidence, setConfidence] = useState<GoalConfidence>(kr.confidence);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const pickerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!active) return;
    setValue((preset?.value ?? kr.current).toFixed(kr.decimals ?? 0));
    setConfidence(preset?.confidence ?? kr.confidence);
    setNote("");
    setError(false);
    setSaving(false);
    const raf = requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, kr.id]);

  const parsed = value.trim() === "" ? NaN : Number(value);
  const valid = Number.isFinite(parsed);
  const oldPct = Math.round(keyResultProgress(kr) * 100);
  const newPct = valid ? Math.round(keyResultProgress(kr, parsed) * 100) : null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!valid || saving) return;
    setSaving(true);
    setError(false);
    try {
      await onSave({ value: parsed, confidence, note: note.trim() });
    } catch {
      setError(true);
      setSaving(false);
    }
  }

  function pickerKeyDown(event: KeyboardEvent, index: number) {
    const dir = document.dir === "rtl" ? -1 : 1;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (index + dir + CONFIDENCES.length) % CONFIDENCES.length;
    if (event.key === "ArrowLeft") next = (index - dir + CONFIDENCES.length) % CONFIDENCES.length;
    if (event.key === "ArrowDown") next = (index + 1) % CONFIDENCES.length;
    if (event.key === "ArrowUp") next = (index - 1 + CONFIDENCES.length) % CONFIDENCES.length;
    if (next === null) return;
    event.preventDefault();
    const key = CONFIDENCES[next];
    if (key) setConfidence(key);
    pickerRefs.current[next]?.focus();
  }

  const fieldClass =
    "flex h-11 items-center gap-1 rounded-[14px] border border-border bg-background px-3.5 transition-colors focus-within:border-accent";

  return (
    <form
      aria-label={`Check in on ${kr.title}`}
      onSubmit={submit}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onCancel();
        }
      }}
      className="grid gap-2 px-3 py-2 ps-9 @max-[480px]:px-2.5 @max-[480px]:ps-3"
    >
      <fieldset disabled={!active} className="contents">
      <div className="flex items-center justify-between gap-4 pb-1">
        <span className="min-w-0 truncate font-medium">
          <bdi dir="auto">{kr.title}</bdi>
        </span>
        <span className="shrink-0 text-xs leading-5 text-muted">
          <bdi dir="ltr">Target {formatGoalValue(kr, kr.target)}</bdi>
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        <label className={cn(fieldClass, "w-40 @max-[480px]:w-full")}>
          <span className="sr-only">New value</span>
          {kr.prefix ? <span className="text-muted">{kr.prefix}</span> : null}
          <input
            ref={inputRef}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            inputMode="decimal"
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent tabular-nums outline-none"
          />
          {kr.unit ? <span className="shrink-0 text-muted">{kr.unit.trim()}</span> : null}
        </label>
        <div
          role="radiogroup"
          aria-label="Confidence"
          className="flex h-10 items-center self-center rounded-[14px] border border-border bg-surface-muted"
        >
          <div className="flex gap-0.5 p-[3px]">
            {CONFIDENCES.map((key, index) => {
              const selected = confidence === key;
              return (
                <button
                  key={key}
                  ref={(el) => {
                    pickerRefs.current[index] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setConfidence(key)}
                  onKeyDown={(event) => pickerKeyDown(event, index)}
                  className={cn(
                    "relative h-8 rounded-[10px] px-3 font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    selected
                      ? "border border-border bg-surface text-foreground"
                      : "border border-transparent text-muted hover:text-foreground",
                  )}
                >
                  {CONFIDENCE_LABEL[key]}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <label className={fieldClass}>
        <span className="sr-only">Note</span>
        <input
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="What changed this week?"
          autoComplete="off"
          className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
        />
      </label>
      <div className="flex flex-wrap items-center gap-1 pt-1">
        <span className="flex min-w-0 flex-1 items-center text-xs leading-5 text-muted @max-[480px]:w-full @max-[480px]:flex-none">
          {error ? (
            <span className="text-tone-rose">Not saved</span>
          ) : valid ? (
            <bdi dir="ltr">
              {oldPct}% <span aria-hidden="true">→</span> {newPct}%
            </bdi>
          ) : (
            "Enter a number"
          )}
        </span>
        <span className="ms-auto flex items-center gap-1">
          <GhostButton onClick={onCancel} disabled={saving}>
            Cancel
          </GhostButton>
          <PrimaryButton type="submit" disabled={!valid || saving}>
            {saving ? "Saving…" : error ? "Retry" : "Save check-in"}
          </PrimaryButton>
        </span>
      </div>
      </fieldset>
    </form>
  );
}
