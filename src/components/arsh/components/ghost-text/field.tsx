import { useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { ClaudeLogo } from "../../lib/brand-icons";
import { Chip, Hints } from "./chip";
import type { GhostTextProps } from "./types";
import { useGhost } from "./use-ghost";

const TEXT = "text-[13px] leading-[22px] max-[520px]:text-[15px]";
const PAD = "px-4 pt-3 pb-2.5 max-[520px]:px-0";

export function GhostTextField(props: GhostTextProps) {
  const {
    suggest, value, defaultValue = "", onValueChange, delay = 450, minLength = 3,
    multiline = true, variant = "field", rows = 3, maxRows = 10, placeholder,
    label, footer, model = { name: "Autocomplete" }, hint = true,
    onAccept, onDismiss, onStatusChange, disabled = false,
    name, id, autoFocus, notice, ref, className = "",
  } = props;
  const ariaLabel = props["aria-label"];
  const g = useGhost({
    suggest, value, defaultValue, onValueChange, delay, minLength, disabled,
    onAccept, onDismiss, onStatusChange,
  });
  const descId = useId();
  const labelId = useId();
  const mirrorRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | undefined>(undefined);
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    setTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  useEffect(() => {
    if (!multiline || !mirrorRef.current) return;
    const line = 22, pad = 22;
    const content = mirrorRef.current.scrollHeight;
    setHeight(Math.min(Math.max(content, pad + rows * line), pad + maxRows * line));
  }, [g.value, g.ghost, multiline, rows, maxRows]);

  useImperativeHandle(ref, () => ({
    focus: () => g.fieldRef.current?.focus(),
    acceptAll: () => g.accept("all"),
    acceptWord: () => g.accept("word"),
    dismiss: g.dismiss,
    request: g.request,
    getState: g.getState,
  }));

  const onKeyDown = (e: KeyboardEvent) => {
    const el = g.fieldRef.current;
    const atEnd = el ? el.selectionStart === el.value.length && el.selectionEnd === el.value.length : false;
    if (e.key === "Tab" && g.ghost && !e.shiftKey) { e.preventDefault(); g.accept("all"); return; }
    if (e.key === "ArrowRight" && g.ghost && (e.metaKey || e.ctrlKey || e.altKey)) {
      e.preventDefault(); g.accept("word"); return;
    }
    if (e.key === "Escape" && g.ghost) { e.preventDefault(); g.dismiss(); return; }
    if (["ArrowLeft", "ArrowUp", "ArrowDown", "Home"].includes(e.key) && g.ghost) g.clearGhost();
    void atEnd;
  };

  const mirror = (
    <div
      ref={mirrorRef}
      aria-hidden="true"
      dir="auto"
      className={`pointer-events-none absolute inset-0 overflow-hidden font-sans whitespace-pre-wrap break-words text-transparent ${TEXT} ${multiline ? PAD : "flex items-center px-4 pe-36 whitespace-nowrap"}`}
    >
      <bdi>{g.value}</bdi>
      {g.ghost && (
        <span className="text-secondary transition-opacity duration-150">{g.ghost}</span>
      )}
      {multiline && "\n"}
    </div>
  );

  const fieldProps = {
    dir: "auto" as const,
    id, name, autoFocus, disabled, placeholder,
    "aria-label": ariaLabel,
    "aria-labelledby": !ariaLabel && label ? labelId : undefined,
    "aria-describedby": hint ? descId : undefined,
    onKeyDown,
    onBlur: () => g.clearGhost(),
    onSelect: () => {
      const el = g.fieldRef.current;
      if (el && g.ghost && el.selectionStart !== el.value.length) g.clearGhost();
    },
  };

  const chip = hint && (
    <Chip
      status={g.status}
      accepted={g.accepted}
      model={{ name: model.name, mark: model.mark ?? <ClaudeLogo size={12} /> }}
      touch={touch}
      onChip={() => (g.status === "error" ? g.request() : g.accept("all"))}
    />
  );

  return (
    <div
      className={`relative w-full font-sans text-foreground [--gt-accent:var(--accent)] dark:[--gt-accent:oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] ${
        variant === "field"
          ? "rounded-2xl border border-border bg-surface transition-shadow focus-within:border-border-strong focus-visible:outline-2"
          : ""
      } ${className}`}
    >
      {multiline && label && (
        <div id={labelId} className="px-4 pt-3 text-[13px] font-medium">{label}</div>
      )}
      <div className="relative">
        {mirror}
        {multiline ? (
          <textarea
            {...fieldProps}
            ref={g.fieldRef as never}
            value={g.value}
            rows={rows}
            style={height ? { height } : undefined}
            onChange={(e) => g.handleEdit(e.target.value)}
            className={`relative block w-full resize-none bg-transparent font-sans text-foreground caret-foreground outline-none transition-[height] duration-200 placeholder:text-secondary ${TEXT} ${PAD}`}
          />
        ) : (
          <input
            {...fieldProps}
            ref={g.fieldRef as never}
            value={g.value}
            onChange={(e) => g.handleEdit(e.target.value.replace(/\n/g, " "))}
            className={`relative block h-11 w-full bg-transparent font-sans text-foreground caret-foreground outline-none placeholder:text-secondary ${TEXT} px-4 pe-36`}
          />
        )}
        {!multiline && (
          <div className="absolute inset-y-0 end-2 flex items-center">{chip}</div>
        )}
      </div>
      {multiline && (
        <div className="flex h-[30px] items-center gap-3 ps-4 pe-1.5 pb-1.5 max-[520px]:ps-0 max-[520px]:pe-0">
          <div className="min-w-0 flex-1 truncate text-xs text-secondary">{footer}</div>
          {hint && g.status === "ready" && <Hints />}
          {chip}
        </div>
      )}
      {hint && (
        <span id={descId} className="sr-only">
          Suggestions appear when you pause. Tab accepts, Command or Control Right Arrow accepts one word, Escape dismisses.
        </span>
      )}
      <span className="sr-only" role="status" aria-live="polite">
        {[g.announce, notice].filter(Boolean).join(" ")}
      </span>
    </div>
  );
}
