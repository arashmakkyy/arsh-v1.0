import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { SocialProofCard } from "./card";
import { sampleSocialProofEvents } from "./feed";
import type { SocialProofEvent, SocialProofToastProps } from "./types";

interface Entry {
  key: string;
  event: SocialProofEvent;
  prefilled: boolean;
}

const SPRING = { type: "spring", visualDuration: 0.24, bounce: 0 } as const;

export function SocialProofToast({
  events = sampleSocialProofEvents,
  interval = 4000,
  initialDelay = 800,
  maxVisible = 3,
  prefill = 0,
  position = "inline",
  expandOnHover = true,
  loop = true,
  limit,
  paused = false,
  onShow,
  onDismiss,
  onSelect,
  label = "Recent activity",
  className,
}: SocialProofToastProps) {
  const reduced = useReducedMotion();
  const seq = useRef(0);
  const makeEntry = useCallback((event: SocialProofEvent, prefilled: boolean): Entry => {
    seq.current += 1;
    return { key: `${event.id}-${seq.current}`, event, prefilled };
  }, []);

  const [entries, setEntries] = useState<Entry[]>(() =>
    events.slice(0, Math.max(0, prefill)).map((event) => makeEntry(event, true)),
  );
  const [announcement, setAnnouncement] = useState("");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const rootRef = useRef<HTMLElement | null>(null);
  const dismissRefs = useRef(new Map<string, HTMLButtonElement>());
  const nextIndex = useRef(Math.max(0, prefill));
  const shownCount = useRef(Math.max(0, prefill));
  const remaining = useRef<number | null>(null);
  const callbacks = useRef({ onShow });
  callbacks.current = { onShow };

  const expanded = expandOnHover && (hovered || focused);
  const cyclePaused = paused || hovered || focused || !onScreen || !tabVisible;
  const top = position.startsWith("top");
  const dirSign = top ? 1 : -1;

  const advance = useCallback(() => {
    if (events.length === 0) return;
    if (limit !== undefined && shownCount.current >= limit) return;
    if (nextIndex.current >= events.length) {
      if (!loop) return;
      nextIndex.current = 0;
    }
    const event = events[nextIndex.current];
    if (!event) return;
    nextIndex.current += 1;
    shownCount.current += 1;
    setEntries((prev) => [...prev, makeEntry(event, false)].slice(-(maxVisible + 1)));
    callbacks.current.onShow?.(event);
  }, [events, limit, loop, makeEntry, maxVisible]);

  const exhausted =
    events.length === 0 ||
    (limit !== undefined && shownCount.current >= limit) ||
    (!loop && nextIndex.current >= events.length);

  useEffect(() => {
    if (cyclePaused || exhausted) return;
    const delay = remaining.current ?? (shownCount.current === 0 ? initialDelay : interval);
    const started = Date.now();
    let fired = false;
    const timer = window.setTimeout(() => {
      fired = true;
      remaining.current = null;
      advance();
    }, delay);
    return () => {
      window.clearTimeout(timer);
      if (!fired) remaining.current = Math.max(0, delay - (Date.now() - started));
    };
  }, [advance, cyclePaused, exhausted, entries, initialDelay, interval]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry) setOnScreen(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const dismiss = useCallback(
    (entry: Entry, moveFocus = false) => {
      setEntries((prev) => {
        const next = prev.filter((e) => e.key !== entry.key);
        if (moveFocus) {
          const target = next[next.length - 1];
          requestAnimationFrame(() => {
            if (target) dismissRefs.current.get(target.key)?.focus();
          });
        }
        return next;
      });
      setAnnouncement(`Dismissed: ${entry.event.name} ${entry.event.action}`);
      onDismiss?.(entry.event);
    },
    [onDismiss],
  );

  const rootStyle = useMemo<React.CSSProperties>(() => {
    const height = 64 + Math.max(0, maxVisible - 1) * 10;
    if (position === "inline") return { height };
    const inline = position.endsWith("left") ? { insetInlineStart: 24 } : { insetInlineEnd: 24 };
    return {
      height,
      position: "fixed",
      zIndex: 50,
      width: 360,
      maxWidth: "calc(100vw - 32px)",
      ...(top ? { top: 24 } : { bottom: 24 }),
      ...inline,
    };
  }, [maxVisible, position, top]);

  return (
    <section
      ref={rootRef}
      aria-label={label}
      className={`relative w-[360px] max-w-full ${className ?? ""}`}
      style={rootStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false);
      }}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || entries.length === 0) return;
        const active = document.activeElement as HTMLElement;
        const focusedEntry = entries.find((en) => dismissRefs.current.get(en.key) === active);
        const target = focusedEntry ?? entries[entries.length - 1];
        if (target) dismiss(target, true);
      }}
    >
      <ol className="relative m-0 h-full list-none p-0">
        <AnimatePresence initial={false}>
          {entries.map((entry, index) => {
            const depth = entries.length - 1 - index;
            const beyond = depth >= maxVisible;
            const y = expanded ? dirSign * depth * 72 : dirSign * depth * 10;
            const scale = expanded ? 1 : 1 - depth * 0.05;
            return (
              <motion.li
                key={entry.key}
                className="absolute inset-x-0"
                style={{ [top ? "top" : "bottom"]: 0, zIndex: entries.length - depth }}
                initial={
                  entry.prefilled
                    ? false
                    : reduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: y - dirSign * 16, scale }
                }
                animate={{ opacity: beyond ? 0 : 1, y: reduced ? 0 : y, scale: reduced ? 1 : scale }}
                exit={{ opacity: 0, scale: reduced ? 1 : 0.97, transition: { duration: 0.16 } }}
                transition={pickTransition(reduced, SPRING, motionTokens.reduced.fade)}
                aria-hidden={beyond || undefined}
                inert={beyond || undefined}
              >
                <SocialProofCard
                  event={entry.event}
                  front={depth === 0}
                  contentVisible={expanded ? !beyond : depth === 0}
                  onDismiss={() => dismiss(entry)}
                  onSelect={onSelect ? () => onSelect(entry.event) : undefined}
                  dismissRef={(el) => {
                    if (el) dismissRefs.current.set(entry.key, el);
                    else dismissRefs.current.delete(entry.key);
                  }}
                />
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </section>
  );
}
