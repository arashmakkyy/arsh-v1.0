import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, CircleAlert, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { highlightJson, isJson } from "./highlight";
import { ACCENT_FILL, ACCENT_TEXT, CopyButton, IconButton, Kbd } from "./parts";
import type { WebhookEvent, WebhookTesterLabels } from "./types";

const FIELD =
  "grid grid-cols-[72px_1fr] items-center border-t border-border-subtle ps-3 pe-1 first:border-t-0 @max-[480px]:h-12 @max-[480px]:grid-cols-[64px_1fr]";
const LABEL = "text-xs leading-5 text-secondary";
const MONO = "font-mono text-xs leading-5 text-foreground";
const MONO_INPUT = `${MONO} @max-[480px]:text-base`;

export interface EditorProps {
  endpoint: string;
  onEndpoint: (value: string) => void;
  events: WebhookEvent[];
  eventType: string;
  onEvent: (type: string) => void;
  secret: string;
  payload: string;
  onPayload: (value: string) => void;
  sending: boolean;
  canSend: boolean;
  hint: "keys" | "payload" | "endpoint";
  onSend: () => void;
  onInteract: () => void;
  labels: WebhookTesterLabels;
}

export function RequestEditor(props: EditorProps) {
  const { labels } = props;
  const [revealed, setRevealed] = useState(false);
  const [focused, setFocused] = useState(false);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const valid = isJson(props.payload);
  const bytes = new TextEncoder().encode(props.payload).length;
  const lines = props.payload.split("\n").length;
  const masked = props.secret.slice(0, 6) + "•".repeat(Math.max(0, props.secret.length - 6));

  useEffect(() => {
    const area = areaRef.current;
    if (area && gutterRef.current) gutterRef.current.scrollTop = area.scrollTop;
  }, [props.payload]);

  const sendKey = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (props.canSend) props.onSend();
    }
  };
  return (
    <div className="flex min-w-0 flex-col gap-3 p-4" onPointerDown={props.onInteract}>
      <div className="overflow-hidden rounded-[10px] border border-border">
        <label className={`${FIELD} h-10`}>
          <span className={LABEL}>{labels.endpoint}</span>
          <span className="flex min-w-0 items-center gap-1">
            <span
              className="inline-flex h-[22px] shrink-0 items-center rounded-full border px-1.5 font-mono text-xs leading-5 font-medium"
              style={{
                color: ACCENT_TEXT,
                borderColor: "color-mix(in oklab, var(--accent) 24%, transparent)",
                background: "color-mix(in oklab, var(--accent) 8%, var(--surface))",
              }}
            >
              POST
            </span>
            <input
              dir="ltr"
              value={props.endpoint}
              onChange={(e) => props.onEndpoint(e.target.value)}
              onKeyDown={(e) => {
                sendKey(e);
                if (e.key === "Enter" && props.canSend) props.onSend();
              }}
              spellCheck={false}
              className={`${MONO_INPUT} h-8 min-w-0 flex-1 rounded-lg bg-transparent ps-1.5 pe-[14px] text-ellipsis outline-none focus-visible:outline-2 focus-visible:outline-accent @max-[480px]:pe-[11px]`}
            />
          </span>
        </label>
        <label className={`${FIELD} h-10`}>
          <span className={LABEL}>{labels.event}</span>
          <span className="relative flex min-w-0 items-center">
            <select
              dir="ltr"
              value={props.eventType}
              onChange={(e) => props.onEvent(e.target.value)}
              className={`${MONO_INPUT} h-8 w-full cursor-pointer appearance-none rounded-lg bg-transparent ps-1.5 pe-7 outline-none focus-visible:outline-2 focus-visible:outline-accent`}
            >
              {props.events.map((event) => (
                <option key={event.type} value={event.type}>
                  {event.type}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              strokeWidth={1.5}
              className="pointer-events-none absolute end-2 size-4 text-muted"
            />
          </span>
        </label>
        <div className={`${FIELD} h-10`}>
          <span className={LABEL}>{labels.secret}</span>
          <span className="flex min-w-0 items-center gap-1">
            <span dir="ltr" className={`${MONO} min-w-0 flex-1 truncate px-1.5`}>
              <span aria-hidden="true">{revealed ? props.secret : masked}</span>
              <span className="sr-only">{revealed ? props.secret : labels.hidden}</span>
            </span>
            <IconButton
              label={revealed ? labels.hideSecret : labels.revealSecret}
              pressed={revealed}
              onClick={() => setRevealed((v) => !v)}
            >
              {revealed ? (
                <EyeOff aria-hidden="true" strokeWidth={1.5} className="size-4" />
              ) : (
                <Eye aria-hidden="true" strokeWidth={1.5} className="size-4" />
              )}
            </IconButton>
            <CopyButton label={labels.copySecret} value={props.secret} />
          </span>
        </div>
      </div>
      <div
        className={`flex h-[246px] min-h-0 flex-col overflow-hidden rounded-[10px] border @min-[680px]:h-[288px] bg-[color-mix(in_oklab,var(--foreground)_2.5%,var(--surface))] ${
          focused ? "border-accent" : "border-border"
        }`}
      >
        <div className="grid min-h-0 flex-1 grid-cols-[36px_1fr]">
          <div aria-hidden="true" className="min-h-0 overflow-hidden">
            <div
              ref={gutterRef}
              className="h-full overflow-hidden py-3 pe-2 text-end font-mono text-xs leading-5 text-muted"
            >
              {Array.from({ length: lines }, (_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
          </div>
          <div className="relative min-h-0 min-w-0" dir="ltr">
            <pre
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden py-3 ps-1 pe-3 font-mono text-xs leading-5 whitespace-pre text-foreground @max-[480px]:text-base"
            >
              {highlightJson(props.payload)}
              {"\n"}
            </pre>
            <textarea
              ref={areaRef}
              aria-label={labels.payloadFor.replace("{event}", props.eventType)}
              aria-invalid={!valid}
              value={props.payload}
              spellCheck={false}
              onChange={(e) => props.onPayload(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onScroll={(e) => {
                if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
                const pre = e.currentTarget.previousElementSibling as HTMLElement | null;
                if (pre) {
                  pre.scrollTop = e.currentTarget.scrollTop;
                  pre.scrollLeft = e.currentTarget.scrollLeft;
                }
              }}
              onKeyDown={(e) => {
                sendKey(e);
                if (e.key === "Enter" && !e.metaKey && !e.ctrlKey) {
                  const area = e.currentTarget;
                  const before = props.payload.slice(0, area.selectionStart);
                  const line = before.split("\n").pop() ?? "";
                  const indent = line.match(/^\s*/)?.[0] ?? "";
                  const extra = /[{[]\s*$/.test(line) ? "  " : "";
                  if (indent || extra) {
                    e.preventDefault();
                    const next =
                      before + "\n" + indent + extra + props.payload.slice(area.selectionEnd);
                    props.onPayload(next);
                    requestAnimationFrame(() => {
                      const pos = before.length + 1 + indent.length + extra.length;
                      area.setSelectionRange(pos, pos);
                    });
                  }
                }
              }}
              className="relative h-full min-h-0 w-full resize-none overflow-auto bg-transparent py-3 ps-1 pe-3 font-mono text-xs leading-5 whitespace-pre text-transparent @max-[480px]:text-base caret-[var(--foreground)] outline-none selection:bg-[color-mix(in_oklab,var(--accent)_28%,transparent)]"
            />
          </div>
        </div>
        <div className="flex h-9 items-center gap-2 border-t border-border-subtle ps-3 pe-1 text-xs leading-4">
          {valid ? (
            <Check aria-hidden="true" strokeWidth={1.5} className="size-3.5 shrink-0 text-secondary" />
          ) : (
            <CircleAlert
              aria-hidden="true"
              strokeWidth={1.5}
              className="size-3.5 shrink-0 text-[oklch(from_var(--danger)_calc(l*1.02)_calc(c*1.17)_h)]"
            />
          )}
          <span className="text-secondary">{valid ? labels.validJson : labels.invalidJson}</span>
          {valid ? (
            <>
              <span aria-hidden="true" className="text-muted">
                ·
              </span>
              <span className="text-secondary tabular-nums">
                <bdi dir="ltr">{labels.bytes.replace("{count}", String(bytes))}</bdi>
              </span>
            </>
          ) : null}
          <button
            type="button"
            disabled={!valid}
            onClick={() => props.onPayload(JSON.stringify(JSON.parse(props.payload), null, 2))}
            className="ms-auto h-8 cursor-pointer rounded-[13px] px-1.5 text-xs leading-4 text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-60"
          >
            {labels.format}
          </button>
        </div>
      </div>
      <div className="flex h-9 items-center gap-3 @max-[480px]:h-11">
        {props.hint === "keys" ? (
          <span className="flex items-center gap-1 text-xs leading-4 text-muted">
            <Kbd label="Control">{/Mac|iPhone/.test(navigator.platform) ? "⌘" : "Ctrl"}</Kbd>
            <Kbd>Enter</Kbd>
            <span className="ms-1">{labels.toSend}</span>
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-xs leading-4 text-[oklch(from_var(--danger)_calc(l*1.02)_calc(c*1.17)_h)]">
            <CircleAlert aria-hidden="true" strokeWidth={1.5} className="size-3.5 shrink-0" />
            {props.hint === "payload" ? labels.fixPayload : labels.fixEndpoint}
          </span>
        )}
        <button
          type="button"
          disabled={!props.canSend}
          onClick={props.onSend}
          className="ms-auto flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-[13px] border px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-white transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-50 @max-[480px]:h-11"
          style={{ background: ACCENT_FILL, borderColor: ACCENT_FILL }}
        >
          {props.sending ? (
            <LoaderCircle aria-hidden="true" strokeWidth={1.5} className="size-4 animate-spin" />
          ) : null}
          {props.sending ? labels.sending : labels.send}
        </button>
      </div>
    </div>
  );
}
