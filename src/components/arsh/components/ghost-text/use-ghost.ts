import { useCallback, useEffect, useRef, useState } from "react";
import type { GhostTextStatus, SuggestFn } from "./types";

interface Options {
  suggest?: SuggestFn;
  value?: string;
  defaultValue: string;
  onValueChange?: (v: string) => void;
  delay: number;
  minLength: number;
  disabled: boolean;
  onAccept?: (accepted: string, mode: "all" | "word") => void;
  onDismiss?: (suggestion: string) => void;
  onStatusChange?: (status: GhostTextStatus) => void;
}

export function useGhost(opts: Options) {
  const [inner, setInner] = useState(opts.defaultValue);
  const value = opts.value ?? inner;
  const [ghost, setGhost] = useState("");
  const [status, setStatusState] = useState<GhostTextStatus>("idle");
  const [accepted, setAccepted] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [streaming, setStreaming] = useState(false);
  const fieldRef = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const acceptTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const valueRef = useRef(value); valueRef.current = value;
  const ghostRef = useRef(ghost); ghostRef.current = ghost;
  const statusRef = useRef(status); statusRef.current = status;
  const optsRef = useRef(opts); optsRef.current = opts;

  const setStatus = useCallback((s: GhostTextStatus) => {
    if (statusRef.current !== s) { statusRef.current = s; setStatusState(s); optsRef.current.onStatusChange?.(s); }
  }, []);

  const setValue = useCallback((v: string) => {
    valueRef.current = v;
    if (optsRef.current.value === undefined) setInner(v);
    optsRef.current.onValueChange?.(v);
  }, []);

  const clearGhost = useCallback(() => {
    abortRef.current?.abort();
    if (timerRef.current) clearTimeout(timerRef.current);
    setGhost(""); ghostRef.current = ""; setStreaming(false);
    if (statusRef.current === "ready" || statusRef.current === "loading") setStatus("idle");
  }, [setStatus]);

  const request = useCallback(() => {
    const o = optsRef.current;
    if (!o.suggest || o.disabled) return;
    const text = valueRef.current;
    if (text.trim().length < o.minLength) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    let result: ReturnType<SuggestFn>;
    try { result = o.suggest(text, ctrl.signal); } catch { setStatus("error"); setAnnounce("Couldn't get a suggestion."); return; }
    if (result === null) { setStatus("idle"); return; }
    setStatus("loading");
    const strip = (s: string) => (/\s$/.test(text) ? s.replace(/^ /, "") : s);
    (async () => {
      try {
        if (typeof result === "string" || result instanceof Promise) {
          const out = await result;
          if (ctrl.signal.aborted) return;
          if (!out) { setStatus("idle"); return; }
          const clean = strip(out);
          setGhost(clean); ghostRef.current = clean; setStatus("ready");
          setAnnounce(`Suggestion: ${clean.trim()}. Press Tab to accept.`);
        } else {
          setStreaming(true);
          let acc = "";
          for await (const chunk of result) {
            if (ctrl.signal.aborted) return;
            acc += chunk;
            const clean = strip(acc);
            setGhost(clean); ghostRef.current = clean;
            if (clean) setStatus("ready");
          }
          setStreaming(false);
          if (!acc) { setStatus("idle"); return; }
          setAnnounce(`Suggestion: ${strip(acc).trim()}. Press Tab to accept.`);
        }
      } catch {
        if (ctrl.signal.aborted) return;
        setStreaming(false); setGhost(""); ghostRef.current = "";
        setStatus("error"); setAnnounce("Couldn't get a suggestion.");
      }
    })();
  }, [setStatus]);

  const schedule = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(request, optsRef.current.delay);
  }, [request]);

  const caretToEnd = useCallback(() => {
    requestAnimationFrame(() => {
      const el = fieldRef.current;
      if (el) { const n = el.value.length; el.setSelectionRange(n, n); }
    });
  }, []);

  const flashAccepted = useCallback(() => {
    setAccepted(true);
    if (acceptTimer.current) clearTimeout(acceptTimer.current);
    acceptTimer.current = setTimeout(() => setAccepted(false), 1000);
  }, []);

  const accept = useCallback((mode: "all" | "word") => {
    const g = ghostRef.current;
    if (!g) return;
    let take = g;
    if (mode === "word") {
      const m = g.match(/^\s*\S+\s?/);
      take = m ? m[0] : g;
    }
    const rest = g.slice(take.length);
    setValue(valueRef.current + take);
    setGhost(rest); ghostRef.current = rest;
    optsRef.current.onAccept?.(take, mode);
    setAnnounce("Suggestion accepted.");
    flashAccepted();
    if (!rest) setStatus("idle");
    caretToEnd();
  }, [setValue, setStatus, flashAccepted, caretToEnd]);

  const dismiss = useCallback(() => {
    if (!ghostRef.current && statusRef.current !== "ready") return;
    optsRef.current.onDismiss?.(ghostRef.current);
    clearGhost();
    setAnnounce("Suggestion dismissed.");
  }, [clearGhost]);

  /** User edit: typing through the ghost consumes it; anything else reschedules. */
  const handleEdit = useCallback((next: string) => {
    const prev = valueRef.current;
    const g = ghostRef.current;
    setAccepted(false);
    if (g && next.startsWith(prev) && next.length > prev.length) {
      const typed = next.slice(prev.length);
      if (g.startsWith(typed)) {
        const rest = g.slice(typed.length);
        setValue(next); setGhost(rest); ghostRef.current = rest;
        if (!rest) setStatus("idle");
        return;
      }
    }
    if (statusRef.current === "error") setStatus("idle");
    clearGhost();
    setValue(next);
    schedule();
  }, [setValue, setStatus, clearGhost, schedule]);

  /** Programmatic set (autoplay typing): no scheduling. */
  const setProgrammatic = useCallback((next: string) => {
    setAccepted(false);
    setValue(next); caretToEnd();
  }, [setValue, caretToEnd]);

  useEffect(() => () => {
    abortRef.current?.abort();
    if (timerRef.current) clearTimeout(timerRef.current);
    if (acceptTimer.current) clearTimeout(acceptTimer.current);
  }, []);

  return {
    value, ghost, status, accepted, announce, streaming, fieldRef,
    setValue, handleEdit, setProgrammatic, request, schedule, accept, dismiss, clearGhost,
    getState: () => ({ status: statusRef.current, suggestion: ghostRef.current, streaming }),
  };
}
