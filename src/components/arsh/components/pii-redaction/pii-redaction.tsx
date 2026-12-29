import { Check, LoaderCircle, RotateCcw, ScanSearch, SendHorizontal, Shield, Square } from "lucide-react";
import { motion } from "motion/react";
import { ClaudeLogo } from "../../lib/brand-icons";
import { piiSampleReply, restorePii } from "./detect";
import { Flow, MarkedText, OriginalSwitch, TokenText, TypeCells } from "./parts";
import { DEFAULT_LABELS, type PiiRedactionProps } from "./types";
import { usePii } from "./use-pii";

const accentBg =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.08, 0.63)) c h))";
const btn =
  "flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-[13px] px-[14px] text-[13px] font-medium outline-none transition-colors focus-visible:outline-2 focus-visible:outline-accent @max-[400px]:h-11 @max-[400px]:px-3";

export function PiiRedaction(props: PiiRedactionProps) {
  const labels = { ...DEFAULT_LABELS, ...props.labels, types: { ...DEFAULT_LABELS.types, ...props.labels?.types } };
  const model = props.model ?? { name: "Claude Sonnet 5.5" };
  const s = usePii(props);
  const { phase } = s;
  const busy = ["scanning", "sending", "thinking", "streaming", "restoring"].includes(phase);
  const hasPrompt = s.prompt.length > 0 && phase !== "scanning";
  const showSafe = hasPrompt && !s.showOriginal;
  const heading = phase === "idle" || phase === "scanning" ? labels.message
    : s.showOriginal ? labels.original : labels.safePrompt;
  const simulated = !props.send;
  const status = phase === "idle" ? labels.ready
    : phase === "scanning" ? labels.scanning
    : phase === "redacted" ? `${s.entities.length} item${s.entities.length === 1 ? "" : "s"} redacted`
    : phase === "sending" ? labels.sending
    : phase === "thinking" ? labels.waiting.replace("{model}", model.name.split(" ")[0] ?? model.name)
    : phase === "streaming" ? labels.receiving
    : phase === "restoring" ? labels.restoring
    : phase === "done" ? labels.replyRestored
    : s.error;
  const announce = `${status}.${simulated && ["streaming", "restoring", "done"].includes(phase) ? " Simulated, nothing was sent." : ""}`;
  const replyWords = s.replyRaw.split(/\s+/).filter(Boolean);
  const streamedText = replyWords.slice(0, s.streamed).join(" ");
  const restoredText = restorePii(s.replyRaw, s.entities);
  const reserve = restorePii(piiSampleReply, s.entities.length ? s.entities : [
    { type: "name", start: 0, end: 0, value: "Sofia Ramirez", token: "[NAME_1]" },
    { type: "card", start: 0, end: 0, value: "4539 1488 0343 6467", token: "[CARD_1]" },
    { type: "email", start: 0, end: 0, value: "sofia.ramirez@fastmail.com", token: "[EMAIL_1]" },
    { type: "phone", start: 0, end: 0, value: "+1 415 555 0132", token: "[PHONE_1]" },
  ]);
  const layer = "col-start-1 row-start-1 text-[13px] leading-[19px] text-foreground transition-opacity duration-200";

  const primary = () => {
    s.interact();
    if (busy) s.stop();
    else if (phase === "idle") void s.run("scan");
    else if (phase === "redacted") void s.run("send");
    else if (phase === "error") void s.run(s.prompt ? "send" : "scan");
    else if (phase === "done") { s.reset(false); setTimeout(() => void s.run("all"), 60); }
  };
  const primaryLabel = busy ? labels.stop
    : phase === "idle" ? labels.scan
    : phase === "redacted" ? labels.send
    : phase === "error" ? labels.retry : labels.runAgain;
  const PrimaryIcon = busy ? Square : phase === "idle" ? ScanSearch
    : phase === "redacted" ? SendHorizontal : RotateCcw;
  const primaryStyle = phase === "idle" || phase === "redacted"
    ? { background: accentBg, color: "var(--control-thumb)" } : undefined;

  return (
    <div ref={s.rootRef} className="@container w-full max-w-[640px]">
    <div
      className={`w-full rounded-[20px] border border-border bg-surface p-4 text-foreground shadow-resting @max-[400px]:border-0 @max-[400px]:bg-transparent @max-[400px]:p-2 @max-[400px]:shadow-none ${props.className ?? ""}`}>
      <section>
        <div className="flex h-7 items-center justify-between gap-3 @max-[400px]:h-11">
          <span className="text-[13px] leading-[19px] text-secondary @max-[400px]:text-[12px]">{heading}</span>
          <OriginalSwitch checked={s.showOriginal} disabled={!hasPrompt}
            label={labels.showOriginal} onChange={s.toggleOriginal} />
        </div>
        <div className={`mt-2 rounded-[14px] px-[14px] py-3 transition-colors duration-200 ${phase === "idle" ? "bg-surface-muted focus-within:bg-surface focus-within:ring-1 focus-within:ring-accent/60" : "bg-surface-muted"}`}>
          <div className="grid">
            <p aria-hidden className={`${layer} invisible whitespace-pre-wrap`}>{s.message || " "}</p>
            {phase === "idle" && props.editable !== false ? (
              <textarea ref={s.fieldRef} value={s.message} rows={3} aria-label={labels.message}
                onChange={(e) => { s.interact(); s.setMessage(e.target.value); }}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { s.interact(); void s.run("scan"); }
                }}
                className={`${layer} w-full resize-none overflow-hidden bg-transparent outline-none`} />
            ) : (
              <>
                <p dir="ltr" aria-hidden={showSafe} className={`${layer} ${showSafe ? "pointer-events-none opacity-0" : "opacity-100"}`}>
                  <bdi dir="ltr"><MarkedText text={s.message} entities={s.entities} revealed={s.revealed} labels={labels} /></bdi>
                </p>
                <p dir="ltr" aria-hidden={!showSafe} className={`${layer} ${showSafe ? "opacity-100" : "pointer-events-none opacity-0"}`}>
                  <bdi dir="ltr"><TokenText text={s.prompt} entities={s.entities} /></bdi>
                </p>
              </>
            )}
          </div>
        </div>
        <div className="mt-3">
          <TypeCells entities={s.entities} revealed={s.revealed} phase={phase} labels={labels} />
        </div>
      </section>

      <div className="mt-4">
        <Flow phase={phase} labels={labels} model={model} />
      </div>

      <section className="mt-4">
        <div className="flex h-7 items-center gap-2 @max-[400px]:h-11">
          <span className="flex shrink-0">{model.mark ?? <ClaudeLogo size={16} />}</span>
          <span className="text-[13px] leading-[19px] text-secondary @max-[400px]:text-[12px]">
            <bdi dir="ltr">{model.name}</bdi>
          </span>
          <span className="ms-auto flex items-center gap-1 text-[12px] leading-[19px] text-secondary">
            {phase === "streaming" && labels.withPlaceholders}
            {(phase === "restoring" || phase === "done") && (
              <><Check size={14} className="text-success" aria-hidden />{labels.restored}</>
            )}
          </span>
        </div>
        <div className="mt-2 rounded-[14px] bg-surface-muted px-[14px] py-3">
          <div className="grid min-h-[80px]">
            <p aria-hidden className={`${layer} invisible`}>{reserve}</p>
            <p className={`${layer} text-muted ${s.replyRaw ? "opacity-0" : "opacity-100"}`}>{labels.restoredReply}</p>
            <p dir="ltr" aria-hidden={phase === "done"} className={`${layer} ${phase === "streaming" || phase === "restoring" ? "opacity-100" : "invisible pointer-events-none opacity-0"}`}>
              <bdi dir="ltr"><TokenText text={streamedText} entities={s.entities} /></bdi>
            </p>
            <p dir="ltr" aria-hidden={phase !== "done"} className={`${layer} ${phase === "done" ? "opacity-100" : "pointer-events-none opacity-0"}`}>
              <bdi dir="ltr"><TokenText text={s.replyRaw} entities={s.entities} restored /></bdi>
            </p>
          </div>
        </div>
      </section>

      <div className="mt-4 flex items-center gap-2 border-t border-border-subtle pt-4 @max-[400px]:flex-wrap @max-[400px]:border-0">
        <span className="flex min-w-0 items-center gap-2 text-[13px] leading-[19px] text-secondary @max-[400px]:w-full">
          {busy ? (
            <LoaderCircle size={16} aria-hidden className="shrink-0 animate-spin text-muted" />
          ) : phase === "redacted" || phase === "done" ? (
            <Check size={16} aria-hidden className="shrink-0 text-success" />
          ) : (
            <Shield size={16} aria-hidden className="shrink-0 text-muted" />
          )}
          <motion.span key={status} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ duration: s.reduced ? 0 : 0.18 }} className="truncate">
            <bdi>{status}</bdi>
          </motion.span>
          {phase === "done" && simulated && (
            <span className="text-[12px] text-muted @max-[400px]:hidden">{labels.simulated}</span>
          )}
        </span>
        <span className="ms-auto flex items-center gap-2">
          {(phase === "redacted" || phase === "done" || phase === "error") && (
            <button type="button" onClick={() => { s.interact(); s.reset(); }}
              className={`${btn} text-secondary hover:bg-surface-muted`}>
              {labels.reset}
            </button>
          )}
          <button type="button" onClick={primary} style={primaryStyle}
            className={`${btn} ${primaryStyle ? "" : "border border-border bg-surface text-foreground hover:bg-surface-muted"}`}>
            <PrimaryIcon size={16} aria-hidden />
            {primaryLabel}
          </button>
        </span>
      </div>
      <span role="status" aria-live="polite" className="sr-only">{announce}</span>
      <span className="sr-only">{restoredText}</span>
    </div>
    </div>
  );
}
