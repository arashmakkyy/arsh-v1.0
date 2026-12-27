import { useCallback, useEffect, useRef, useState } from "react";
import { chunkText, splitSentences } from "./languages";
import type { AiTranslateLanguageCode, AiTranslateProps } from "./types";

export interface StreamState {
  to: AiTranslateLanguageCode;
  chunks: string[];
  oldSentences: string[];
  oldLang: AiTranslateLanguageCode;
  retired: number;
}

interface EngineOptions {
  text: string;
  source: AiTranslateLanguageCode;
  translate: AiTranslateProps["translate"];
  translations: AiTranslateProps["translations"];
  sampleTranslations: Partial<Record<AiTranslateLanguageCode, string>> | null;
  onTranslate: AiTranslateProps["onTranslate"];
  onError: AiTranslateProps["onError"];
  reduced: boolean;
}

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { clearTimeout(t); reject(new DOMException("Aborted", "AbortError")); }, { once: true });
  });

export function useTranslateEngine(opts: EngineOptions) {
  const [displayLang, setDisplayLang] = useState<AiTranslateLanguageCode>(opts.source);
  const [displayText, setDisplayText] = useState(opts.text);
  const [stream, setStream] = useState<StreamState | null>(null);
  const [error, setError] = useState<{ to: AiTranslateLanguageCode; message: string } | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const cache = useRef(new Map<AiTranslateLanguageCode, string>());
  const abort = useRef<AbortController | null>(null);
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const stateRef = useRef({ displayLang, displayText });
  stateRef.current = { displayLang, displayText };

  // New text clears cache and shows the new original.
  const prevText = useRef(opts.text);
  useEffect(() => {
    if (prevText.current !== opts.text) {
      prevText.current = opts.text;
      abort.current?.abort();
      cache.current.clear();
      setStream(null); setError(null);
      setDisplayLang(optsRef.current.source);
      setDisplayText(opts.text);
    }
  }, [opts.text]);

  useEffect(() => () => abort.current?.abort(), []);

  const settle = useCallback((lang: AiTranslateLanguageCode, text: string) => {
    setStream(null); setError(null);
    setDisplayLang(lang); setDisplayText(text);
  }, []);

  const run = useCallback(async (to: AiTranslateLanguageCode): Promise<boolean> => {
    const o = optsRef.current;
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    const { signal } = ctrl;
    if (to === o.source) { settle(to, o.text); return true; }
    const cached = cache.current.get(to) ?? o.translations?.[to];
    const old = stateRef.current;
    setError(null);
    setStream({ to, chunks: [], oldSentences: splitSentences(old.displayText), oldLang: old.displayLang, retired: 0 });
    try {
      let full = "";
      const push = async (chunk: string) => {
        full += chunk;
        const retired = Math.min(splitSentences(full).length - (/[.!?。！？]\s*$/.test(full) ? 0 : 1), splitSentences(old.displayText).length);
        setStream(s => (s && s.to === to ? { ...s, chunks: [...s.chunks, chunk], retired: Math.max(s.retired, retired) } : s));
        if (!o.reduced) await sleep(34, signal);
      };
      if (cached != null && !o.translate) {
        for (const c of chunkText(cached, to)) await push(c);
      } else if (o.translate) {
        const result = o.translate({ text: o.text, from: o.source, to, signal });
        if (result && typeof (result as AsyncIterable<string>)[Symbol.asyncIterator] === "function") {
          for await (const delta of result as AsyncIterable<string>) { if (signal.aborted) throw new DOMException("Aborted", "AbortError"); await push(delta); }
        } else {
          const whole = await (result as Promise<string>);
          for (const c of chunkText(whole, to)) await push(c);
        }
      } else {
        const simulated = o.sampleTranslations?.[to];
        if (simulated == null) throw new Error("The translation service is unavailable.");
        for (const c of chunkText(simulated, to)) await push(c);
      }
      if (signal.aborted) return false;
      cache.current.set(to, full);
      o.onTranslate?.({ from: o.source, to, text: full });
      settle(to, full);
      return true;
    } catch (e) {
      if (signal.aborted || (e instanceof DOMException && e.name === "AbortError")) return false;
      const err = e instanceof Error ? e : new Error(String(e));
      setStream(null);
      setError({ to, message: err.message });
      o.onError?.(err, { from: o.source, to });
      return false;
    }
  }, [settle]);

  const showCached = useCallback((lang: AiTranslateLanguageCode): boolean => {
    const o = optsRef.current;
    abort.current?.abort();
    if (lang === o.source) { settle(lang, o.text); return true; }
    const cached = cache.current.get(lang);
    if (cached != null) { settle(lang, cached); return true; }
    return false;
  }, [settle]);

  return { displayLang, displayText, stream, error, announcement, setAnnouncement, run, showCached, settle };
}
