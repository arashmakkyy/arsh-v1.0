import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CircleAlert, CircleCheck, Info, PencilLine, RotateCcw, Square } from "lucide-react";
import { ClaudeLogo } from "../../lib/brand-icons";
import { CONTACT_FIELDS, SAMPLES } from "./extract";
import {
  FormField, SourceView, Swap, accentFill, ghostButton, primaryButton, softButton,
  type SourceSpan,
} from "./parts";
import { DEFAULT_LABELS, type SmartFormFillProps } from "./types";
import { useSmartFill } from "./use-fill";

export function SmartFormFill(props: SmartFormFillProps) {
  const fields = props.fields ?? CONTACT_FIELDS;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const samples = props.samples ?? SAMPLES;
  const model = props.model ?? { name: "Claude Haiku 5.5" };
  const reduced = useReducedMotion() ?? false;
  const fill = useSmartFill({ ...props, samples }, fields, labels, reduced);
  const { phase, text, meta } = fill;
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const interacted = useRef(false);
  const [visible, setVisible] = useState(true);
  const autoPlay = props.autoPlay ?? !props.extract;

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry!.isIntersecting), { threshold: 0.2 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const visibleRef = useRef(visible);
  visibleRef.current = visible;
  const fillRef = useRef(fill);
  fillRef.current = fill;

  useEffect(() => {
    if (!autoPlay || reduced || samples.length === 0) return;
    let cancelled = false;
    const wait = async (ms: number) => {
      let left = ms;
      while (left > 0 && !cancelled && !interacted.current) {
        const step = Math.min(200, left);
        await new Promise((r) => setTimeout(r, step));
        if (visibleRef.current) left -= step;
      }
      return !cancelled && !interacted.current;
    };
    (async () => {
      if (!(await wait(900))) return;
      while (!cancelled && !interacted.current) {
        const ok = await fillRef.current.trySample();
        if (!ok || !(await wait(1900))) return;
        const review = fillRef.current.reviewFields[0];
        if (review) fillRef.current.check(review);
        if (!(await wait(1700))) return;
        fillRef.current.undo();
        if (!(await wait(1000))) return;
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, reduced, samples.length]);

  const spans: SourceSpan[] = useMemo(() => {
    const out: SourceSpan[] = [];
    for (const field of fields) {
      const entry = meta[field.id];
      if (!entry?.source) continue;
      const start = text.indexOf(entry.source);
      if (start >= 0) out.push({ fieldId: field.id, start, end: start + entry.source.length, review: entry.state === "review" });
    }
    return out;
  }, [fields, meta, text]);

  const lineCount = text.trim() ? text.trim().split("\n").filter((l) => l.trim()).length : 0;
  const activeMeta = fill.activeId ? meta[fill.activeId] : undefined;
  const activeField = fields.find((f) => f.id === fill.activeId);
  const hoverNote = activeField && activeMeta?.state === "review" && activeMeta.note
    ? `${activeField.label}: ${activeMeta.note}.` : null;
  const statusText = hoverNote ?? fill.status.text;
  const statusIcon = hoverNote ? "info" : fill.status.icon;

  const barLeft = phase === "reading" ? labels.reading
    : phase === "filling" ? `${labels.filling} ${fill.filling} ${labels.of} ${fields.length}`
    : phase === "filled" ? model.name
    : text.trim() ? null : labels.pasteText;

  return (
    <div ref={rootRef} className="@container w-full">
      <div
        onPointerDownCapture={() => { interacted.current = true; }}
        onKeyDownCapture={(event) => {
          interacted.current = true;
          if (event.key === "Escape" && phase === "reading") fill.stop();
        }}
        className={`flex w-full flex-col gap-4 rounded-[20px] border border-border bg-surface p-5 @max-[440px]:border-transparent @max-[440px]:bg-transparent @max-[440px]:p-2 ${props.className ?? ""}`}
      >
        <header className="flex flex-col gap-1">
          <h3 className="font-display text-[14px] leading-[15.4px] font-medium text-foreground">
            <bdi>{props.title ?? "New contact"}</bdi>
          </h3>
          {props.description !== "" && (
            <p className="text-[13px] leading-5 text-secondary">
              <bdi>{props.description ?? "Paste contact details or try a sample."}</bdi>
            </p>
          )}
        </header>

        <div className="flex flex-col gap-4 @min-[760px]:flex-row">
          <section className="flex min-w-0 flex-col overflow-hidden rounded-[14px] border border-border bg-[color-mix(in_oklab,var(--surface-muted)_45%,var(--surface))] @min-[760px]:flex-[1.05]">
            {phase === "edit" ? (
              <textarea
                value={text}
                onChange={(e) => fill.setText(e.target.value)}
                onPaste={(e) => {
                  const pasted = e.clipboardData.getData("text");
                  if (pasted.trim()) {
                    e.preventDefault();
                    fill.setText(pasted);
                    void fill.runFill(pasted);
                  }
                }}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") void fill.runFill(text);
                }}
                placeholder={labels.placeholder}
                aria-label={labels.pasteText}
                className="h-[182px] w-full resize-none bg-transparent px-4 py-3 text-[13px] leading-[22px] text-foreground outline-none placeholder:text-muted @max-[440px]:h-[118px] @min-[760px]:h-auto @min-[760px]:min-h-[182px] @min-[760px]:flex-1"
              />
            ) : (
              <div
                ref={(el) => {
                  const mark = el?.querySelector("mark");
                  if (el && mark) el.scrollTop = Math.max(0, (mark as HTMLElement).offsetTop - 12);
                }}
                tabIndex={0}
                role="region"
                aria-label={labels.sourceLabel}
                className="h-[182px] overflow-auto px-4 py-3 text-[13px] leading-[22px] whitespace-pre-wrap text-secondary outline-none focus-visible:outline-2 focus-visible:outline-accent @max-[440px]:h-[118px] @min-[760px]:h-auto @min-[760px]:min-h-[182px] @min-[760px]:flex-1"
              >
                <bdi dir="ltr"><SourceView text={text} spans={spans} activeId={fill.activeId} onHover={fill.setActiveId} /></bdi>
              </div>
            )}
            <div className="flex items-center justify-between gap-3 border-t border-border-subtle py-1.5 ps-4 pe-1.5">
              <span className="flex min-w-0 items-center gap-2 text-[12px] leading-[18px] text-secondary">
                <span aria-hidden className="flex size-3.5 shrink-0 items-center justify-center">
                  {model.mark ?? <ClaudeLogo size={14} />}
                </span>
                {barLeft ? (
                  <Swap id={barLeft} reduced={reduced}>
                    <bdi dir="ltr" className={phase === "reading" || phase === "filling" ? "animate-pulse" : ""}>{barLeft}</bdi>
                  </Swap>
                ) : (
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <kbd className="rounded-[6px] border border-border bg-surface px-1.5 text-[11px] leading-[18px] text-secondary shadow-[0_1px_0_var(--border)]">Ctrl</kbd>
                    <kbd className="rounded-[6px] border border-border bg-surface px-1.5 text-[11px] leading-[18px] text-secondary shadow-[0_1px_0_var(--border)]">Enter</kbd>
                    <bdi>{labels.toRead} {lineCount} {lineCount === 1 ? labels.line : labels.lines}</bdi>
                  </span>
                )}
              </span>
              <span className="flex shrink-0 items-center gap-1">
                {phase === "edit" && (
                  <>
                    {samples.length > 0 && (
                      <button type="button" onClick={() => void fill.trySample()} className={text.trim() ? softButton : ghostButton}>
                        {labels.trySample}
                      </button>
                    )}
                    <button type="button" disabled={!text.trim()} onClick={() => void fill.runFill(text)} style={accentFill} className={primaryButton}>
                      {labels.fill}
                    </button>
                  </>
                )}
                {phase === "reading" && (
                  <button type="button" onClick={fill.stop} className={ghostButton}>
                    <Square size={10} fill="currentColor" aria-hidden /> {labels.stop}
                  </button>
                )}
                {(phase === "filling" || phase === "filled") && (
                  <button type="button" onClick={() => fill.setPhase("edit")} className={softButton}>
                    <PencilLine size={14} aria-hidden /> {labels.editText}
                  </button>
                )}
              </span>
            </div>
          </section>

          <form
            className="grid flex-1 grid-cols-2 content-start gap-x-3 gap-y-3 @max-[440px]:grid-cols-1"
            onSubmit={(e) => { e.preventDefault(); void fill.save(() => inputRefs.current[fill.reviewFields[0]?.id ?? ""]?.focus()); }}
          >
            {fields.map((field) => (
              <FormField
                key={field.id}
                field={field}
                value={fill.values[field.id] ?? ""}
                entry={meta[field.id]}
                labels={labels}
                reduced={reduced}
                resolveLogo={props.resolveLogo}
                inputRef={(el) => { inputRefs.current[field.id] = el; }}
                onEdit={(value) => fill.editField(field, value)}
                onCheck={() => fill.check(field)}
                onActive={fill.setActiveId}
              />
            ))}
          </form>
        </div>

        <footer className="flex items-center gap-3 border-t border-border-subtle pt-4 @max-[440px]:flex-wrap">
          <p className="flex min-w-0 flex-1 items-center gap-1.5 text-[12px] leading-[18px] text-secondary @max-[440px]:w-full @max-[440px]:flex-none">
            {statusIcon === "info" && <Info size={14} aria-hidden className="shrink-0 text-tone-amber" />}
            {statusIcon === "check" && <CircleCheck size={14} aria-hidden className="shrink-0 text-tone-green" />}
            {statusIcon === "alert" && <CircleAlert size={14} aria-hidden className="shrink-0 text-danger" />}
            <Swap id={statusText} reduced={reduced}><bdi className="truncate">{statusText}</bdi></Swap>
          </p>
          <span aria-live="polite" className="sr-only">{fill.announce}</span>
          <button
            type="button"
            disabled={!fill.canUndo}
            onClick={fill.undo}
            className="ms-auto inline-flex h-9 items-center gap-1.5 rounded-[13px] px-3 text-[13px] leading-[18.85px] font-medium text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent disabled:pointer-events-none disabled:text-muted"
          >
            <RotateCcw size={13} aria-hidden /> {labels.undo}
          </button>
          <button
            type="button"
            disabled={fill.saving || phase === "reading" || phase === "filling"}
            onClick={() => void fill.save(() => inputRefs.current[fill.reviewFields[0]?.id ?? ""]?.focus())}
            style={accentFill}
            className="inline-flex h-9 items-center gap-1.5 rounded-[13px] px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-white transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-52"
          >
            <Swap id={fill.saving ? "saving" : "save"} reduced={reduced}>
              {fill.saving && (
                <motion.span aria-hidden animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} className="block size-3.5 rounded-full border-2 border-white/40 border-t-white" />
              )}
              {props.submitLabel ?? "Save contact"}
            </Swap>
          </button>
        </footer>
      </div>
    </div>
  );
}
