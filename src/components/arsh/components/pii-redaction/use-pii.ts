import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { detectPii, piiSampleMessage, piiSampleReply, redactPii, restorePii } from "./detect";
import type { PiiEntity, PiiRedactionPhase, PiiRedactionProps } from "./types";

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException("aborted", "AbortError"));
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("aborted", "AbortError"));
    }, { once: true });
  });

export function usePii(props: PiiRedactionProps) {
  const reduced = useReducedMotion();
  const [phase, setPhaseState] = useState<PiiRedactionPhase>("idle");
  const [message, setMessage] = useState(props.defaultMessage ?? piiSampleMessage);
  const [entities, setEntities] = useState<PiiEntity[]>([]);
  const [prompt, setPrompt] = useState("");
  const [revealed, setRevealed] = useState(0);
  const [replyRaw, setReplyRaw] = useState("");
  const [streamed, setStreamed] = useState(0);
  const [error, setError] = useState("");
  const [showOrig, setShowOrig] = useState(props.defaultShowOriginal ?? false);
  const abortRef = useRef<AbortController | null>(null);
  const interacted = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const propsRef = useRef(props);
  propsRef.current = props;

  const setPhase = useCallback((p: PiiRedactionPhase) => {
    setPhaseState(p);
    propsRef.current.onPhaseChange?.(p);
  }, []);

  const scan = useCallback(async (signal: AbortSignal) => {
    const p = propsRef.current;
    setPhase("scanning");
    setRevealed(0);
    const matches = p.detect
      ? await p.detect(message, signal)
      : detectPii(message, { names: p.names });
    if (signal.aborted) throw new DOMException("aborted", "AbortError");
    const result = redactPii(message, matches);
    setEntities(result.entities);
    setPrompt(result.prompt);
    if (reduced) {
      setRevealed(result.entities.length);
    } else {
      for (let i = 1; i <= result.entities.length; i++) {
        await wait(150, signal);
        setRevealed(i);
      }
      await wait(420, signal);
    }
    setPhase("redacted");
    p.onRedact?.(result);
    return result;
  }, [message, reduced, setPhase]);

  const sendFlow = useCallback(async (signal: AbortSignal, safePrompt: string, ents: PiiEntity[]) => {
    const p = propsRef.current;
    setPhase("sending");
    await wait(reduced ? 60 : 560, signal);
    setPhase("thinking");
    let raw: string;
    if (p.send) {
      raw = await p.send(safePrompt, signal);
    } else {
      await wait(reduced ? 60 : 520, signal);
      raw = message === (p.defaultMessage ?? piiSampleMessage)
        ? piiSampleReply
        : `Thanks${ents.some((e) => e.type === "name") ? ", [NAME_1]" : ""}. I have noted your message and started looking into it. A confirmation is on its way${ents.some((e) => e.type === "email") ? " to [EMAIL_1]" : ""}${ents.some((e) => e.type === "phone") ? ", and we will text [PHONE_1] if we need anything else" : ""}.`;
    }
    if (signal.aborted) throw new DOMException("aborted", "AbortError");
    setReplyRaw(raw);
    setPhase("streaming");
    const words = raw.split(/\s+/).length;
    if (reduced) setStreamed(words);
    else {
      let n = 0;
      while (n < words) {
        n = Math.min(words, n + 3 + Math.floor(Math.random() * 4));
        setStreamed(n);
        await wait(34, signal);
      }
    }
    setPhase("restoring");
    await wait(reduced ? 60 : 560, signal);
    setPhase("done");
    p.onReply?.({ raw, restored: restorePii(raw, ents) });
  }, [message, reduced, setPhase]);

  const run = useCallback(async (mode: "scan" | "send" | "all") => {
    abortRef.current?.abort();
    const ctl = new AbortController();
    abortRef.current = ctl;
    setError("");
    try {
      if (mode === "send") await sendFlow(ctl.signal, prompt, entities);
      else {
        const result = await scan(ctl.signal);
        if (mode === "all") {
          await wait(reduced ? 60 : 850, ctl.signal);
          await sendFlow(ctl.signal, result.prompt, result.entities);
        }
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setError(e instanceof Error ? e.message : String(e));
      setPhase("error");
    }
  }, [entities, prompt, reduced, scan, sendFlow, setPhase]);

  const reset = useCallback((focus = true) => {
    abortRef.current?.abort();
    setEntities([]); setPrompt(""); setRevealed(0);
    setReplyRaw(""); setStreamed(0); setError("");
    setPhase("idle");
    if (focus) requestAnimationFrame(() => fieldRef.current?.focus());
  }, [setPhase]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setPhase(prompt && phaseRef.current !== "scanning" ? "redacted" : "idle");
    if (phaseRef.current === "scanning") { setEntities([]); setPrompt(""); setRevealed(0); }
  }, [prompt, setPhase]);

  // Autoplay loop while at least a quarter on screen; stops on interaction.
  useEffect(() => {
    if (props.autoPlay === false || reduced || !rootRef.current) return;
    let visible = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(([entry]) => {
      visible = (entry?.intersectionRatio ?? 0) >= 0.25;
    }, { threshold: [0, 0.25, 0.5] });
    io.observe(rootRef.current);
    let doneSince = 0;
    const tick = () => {
      timer = setTimeout(() => {
        if (!interacted.current && visible) {
          if (phaseRef.current === "idle") { doneSince = 0; void run("all"); }
          else if (phaseRef.current === "done") {
            if (!doneSince) doneSince = Date.now();
            else if (Date.now() - doneSince > 3000) { doneSince = 0; reset(false); }
          }
        }
        tick();
      }, 700);
    };
    tick();
    return () => { io.disconnect(); clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.autoPlay, reduced]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const showOriginal = props.showOriginal ?? showOrig;
  const toggleOriginal = (v: boolean) => {
    interacted.current = true;
    setShowOrig(v);
    props.onShowOriginalChange?.(v);
  };

  return {
    phase, message, setMessage, entities, prompt, revealed, replyRaw, streamed,
    error, showOriginal, toggleOriginal, run, reset, stop, rootRef, fieldRef,
    reduced: !!reduced,
    interact: () => { interacted.current = true; },
  };
}
