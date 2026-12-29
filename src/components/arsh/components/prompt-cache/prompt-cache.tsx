"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Pause, PencilLine, Play, RotateCcw, StepForward } from "lucide-react";
import { ClaudeLogo } from "../../lib/brand-icons";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { DEFAULT_MODEL, DEFAULT_REQUESTS, DEFAULT_SEGMENTS, formatTokens, segmentColor, sqrtWidths, summarize } from "./engine";
import { CacheBox, MESSAGE_COLOR } from "./parts";
import { RequestRow } from "./rows";
import { IconButton, SummaryStats } from "./controls";
import { FLIGHT_FROM, useStory } from "./use-story";
import { DEFAULT_LABELS, type PromptCacheProps } from "./types";
const defaultFirstToken = ({ processed, cached }: { processed: number; cached: number }) => 0.42 + processed / 40000 + cached / 500000;
interface Flight { key: string; from: DOMRect; to: DOMRect; startIndex: number }
export function PromptCache(props: PromptCacheProps) {
  const segments = props.segments ?? DEFAULT_SEGMENTS;
  const requests = (props.requests ?? DEFAULT_REQUESTS).slice(0, 4);
  const model = props.model ?? DEFAULT_MODEL;
  const ttl = props.ttl ?? 300;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const title = props.title ?? "Prompt cache";
  const reduced = useReducedMotion() ?? false;
  const story = useStory({
    segments, requests, model, ttl,
    changeSegment: props.changeSegment === undefined ? "system" : props.changeSegment,
    autoPlay: props.autoPlay ?? true,
    loop: props.loop ?? true,
    speed: props.speed ?? 1,
    reduced,
    firstToken: props.firstToken ?? defaultFirstToken,
    onRequest: props.onRequest,
    onExpire: props.onExpire,
  });
  const { phase, results, pending, progress, cacheAlive, cachedCount, armed, playing } = story;
  const summary = useMemo(() => summarize(results.filter(Boolean)), [results]);
  const mainRef = useRef<HTMLDivElement>(null);
  const rowBarRefs = useRef<(HTMLDivElement | null)[]>([]);
  const boxBarRef = useRef<HTMLDivElement>(null);
  const [flight, setFlight] = useState<Flight | null>(null);
  const flightKeyRef = useRef("");
  useEffect(() => {
    if (!pending || pending.kind === "hit" || progress < FLIGHT_FROM || reduced) return;
    const key = `${pending.index}-${pending.time}-${results.length}`;
    if (flightKeyRef.current === key) return;
    const main = mainRef.current;
    const rowBar = rowBarRefs.current[pending.index];
    const boxBar = boxBarRef.current;
    if (!main || !rowBar || !boxBar) return;
    flightKeyRef.current = key;
    const mainRect = main.getBoundingClientRect();
    const rowRect = rowBar.getBoundingClientRect();
    const boxRect = boxBar.getBoundingClientRect();
    const widths = sqrtWidths([...segments.map((s) => s.tokens), requests[pending.index]!.tokens]);
    const prefixWidth = widths.slice(0, segments.length).reduce((a, b) => a + b, 0);
    const breakIndex = pending.kind === "partial"
      ? segments.findIndex((s) => s.id === pending.breakAt) : 0;
    const startPercent = widths.slice(0, breakIndex).reduce((a, b) => a + b, 0);
    const boxWidths = sqrtWidths(segments.map((s) => s.tokens));
    const boxStart = boxWidths.slice(0, breakIndex).reduce((a, b) => a + b, 0);
    const rel = (rect: DOMRect, x: number, width: number) =>
      new DOMRect(rect.x - mainRect.x + x, rect.y - mainRect.y, width, rect.height);
    setFlight({
      key,
      startIndex: breakIndex,
      from: rel(rowRect, (rowRect.width * startPercent) / 100,
        (rowRect.width * (prefixWidth - startPercent)) / 100),
      to: rel(boxRect, (boxRect.width * boxStart) / 100,
        (boxRect.width * (100 - boxStart)) / 100),
    });
  }, [pending, progress, reduced, results.length, segments, requests]);
  useEffect(() => { if (!pending) setFlight(null); }, [pending]);
  const changeSegment = props.changeSegment === undefined ? "system" : props.changeSegment;
  const changeTarget = segments.find((segment) => segment.id === changeSegment);
  const cacheStatus = pending
    ? pending.kind === "hit" ? labels.reading : labels.writing
    : cacheAlive ? labels.expiresIn
    : phase === "expired" ? labels.expired : labels.empty;
  const cachedTokens = segments.slice(0, cachedCount).reduce((sum, s) => sum + s.tokens, 0);
  const gridCols = "grid-cols-[minmax(0,1fr)_59px_56px_59px] gap-x-3";
  return (
    <div className="@container w-full">
      <section
        aria-label={title}
        style={props.style}
        className={`w-full rounded-3xl border border-border-subtle bg-surface p-5 text-foreground [--pc-accent:var(--accent)] dark:[--pc-accent:oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] @max-[480px]:rounded-none @max-[480px]:border-0 @max-[480px]:bg-transparent @max-[480px]:p-0 ${props.className ?? ""}`}
      >
        <Tooltip.Provider delayDuration={300}>
          <header className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="text-sm leading-[15.4px] font-medium">{title}</h3>
              <p className="mt-[2px] flex flex-wrap items-center gap-x-1.5 text-[13px] leading-[18.8px] text-secondary">
                <span aria-hidden="true" className="inline-flex">{model.mark ?? <ClaudeLogo size={14} />}</span>
                <bdi dir="ltr">{model.name}</bdi>
                <span aria-hidden="true">·</span>
                <bdi dir="ltr">{ttl % 60 === 0 ? `${ttl / 60} minute` : `${ttl} second`} cache</bdi>
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <IconButton label={playing ? labels.pause : labels.play} onClick={story.togglePlay}>
                {playing ? <Pause className="size-[15px]" strokeWidth={1.5} /> : <Play className="size-[15px]" strokeWidth={1.5} />}
              </IconButton>
              <IconButton label={labels.sendNext} onClick={story.step}>
                <StepForward className="size-[15px] rtl:-scale-x-100" strokeWidth={1.5} />
              </IconButton>
              <IconButton label={labels.reset} onClick={story.reset}>
                <RotateCcw className="size-[15px] rtl:-scale-x-100" strokeWidth={1.5} />
              </IconButton>
            </div>
          </header>
          <ul className="mt-[18px] flex flex-wrap gap-x-4 gap-y-1.5 text-xs leading-[17.4px] text-secondary">
            {segments.map((segment, index) => (
              <li key={segment.id} className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: segmentColor(segment, index) }} />
                <bdi dir="ltr" className="flex items-center gap-1.5">
                  <span>{segment.label}</span><span className="text-muted">{formatTokens(segment.tokens)}</span>
                </bdi>
              </li>
            ))}
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: MESSAGE_COLOR }} />
              <span>{props.messageLabel ?? "New message"}</span>
            </li>
          </ul>
          <div ref={mainRef} className="relative mt-[18px] flex gap-5 @max-[660px]:flex-col">
            <div className="min-w-0 flex-1 @max-[660px]:order-2">
              <div className="border-b border-border-subtle pb-[9px] text-xs leading-[17.4px] text-muted">
                <div className={`grid ${gridCols} @max-[480px]:grid-cols-1`}>
                  <span className="flex gap-4">
                    <span className="flex items-center gap-1.5">
                      <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-secondary" />
                      {labels.processed}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span aria-hidden="true" className="size-2.5 rounded-[3px] border border-border-strong bg-surface-muted" />
                      {labels.fromCache}
                    </span>
                  </span>
                  <span className="text-end whitespace-nowrap @max-[480px]:hidden">{labels.processed}</span>
                  <span className="text-end whitespace-nowrap @max-[480px]:hidden">{labels.inputCost}</span>
                  <span className="text-end whitespace-nowrap @max-[480px]:hidden">{labels.firstToken}</span>
                </div>
                <div className="mt-2 hidden grid-cols-3 @max-[480px]:grid">
                  <span>{labels.processed}</span>
                  <span>{labels.inputCost}</span>
                  <span>{labels.firstToken}</span>
                </div>
              </div>
              <ol className="mt-3 flex flex-col gap-4">
                {requests.map((request, index) => (
                  <RequestRow
                    key={index}
                    index={index}
                    segments={segments}
                    messageTokens={request.tokens}
                    result={results[index]}
                    previous={results[index - 1]}
                    pending={pending?.index === index ? pending : null}
                    progress={progress}
                    labels={labels}
                    barRef={(node) => { rowBarRefs.current[index] = node; }}
                  />
                ))}
              </ol>
            </div>
            <div className="@max-[660px]:order-1">
              <CacheBox
                segments={segments}
                cachedCount={cachedCount}
                status={cacheStatus}
                showCountdown={cacheAlive && !pending}
                tokensText={formatTokens(cachedTokens)}
                model={model}
                labels={labels}
                ringRef={story.ringRef}
                countdownRef={story.countdownRef}
                boxBarRef={boxBarRef}
                reading={pending?.kind === "hit"}
              />
            </div>
            {flight && (
              <motion.div
                key={flight.key}
                aria-hidden="true"
                className="pointer-events-none absolute z-10 flex gap-[2px]"
                initial={{ x: flight.from.x, y: flight.from.y, width: flight.from.width, height: flight.from.height, opacity: 1 }}
                animate={{ x: flight.to.x, y: flight.to.y, width: flight.to.width, height: flight.to.height, opacity: 0.9 }}
                transition={{ duration: 0.46, ease: motionTokens.ease.enter }}
                style={{ insetInlineStart: 0, top: 0 }}
              >
                {segments.slice(flight.startIndex).map((segment, offset) => {
                  const index = flight.startIndex + offset;
                  const widths = sqrtWidths(segments.slice(flight.startIndex).map((s) => s.tokens));
                  return (
                    <span
                      key={segment.id}
                      className="h-full rounded-[3px]"
                      style={{
                        width: `calc(${widths[offset]}% - 2px)`,
                        background: segmentColor(segment, index),
                        opacity: 0.85,
                      }}
                    />
                  );
                })}
              </motion.div>
            )}
          </div>
          <div className="mt-[18px] min-h-9 text-[13px] leading-[18.2px] text-secondary">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={story.caption}
                initial={{ opacity: 0, y: reduced ? 0 : 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduced ? 0 : -3 }}
                transition={pickTransition(reduced, { duration: 0.22, ease: motionTokens.ease.standard })}
              >
                <bdi>{story.caption}</bdi>
              </motion.p>
            </AnimatePresence>
          </div>
          <footer className="mt-[18px] flex items-end justify-between gap-5 border-t border-border-subtle pt-[18px] @max-[480px]:flex-col @max-[480px]:items-stretch">
            <SummaryStats summary={summary} labels={labels} />
            {changeTarget && (
              <button
                type="button"
                aria-pressed={armed}
                onClick={story.toggleArmed}
                className={`flex h-8 shrink-0 items-center gap-2 rounded-[13px] border px-3 text-[13px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none @max-[480px]:w-full @max-[480px]:justify-center ${
                  armed
                    ? "border-(--pc-accent) bg-accent-subtle"
                    : "border-border bg-surface hover:bg-surface-muted"
                }`}
              >
                <PencilLine
                  className={`size-[15px] ${armed ? "text-(--pc-accent)" : "text-secondary"}`}
                  strokeWidth={1.5}
                />
                {labels.changeSegment.replace("{segment}", changeTarget.label.toLowerCase())}
              </button>
            )}
          </footer>
          <p className="sr-only">{labels.simulationNote}</p>
          <p aria-live="polite" className="sr-only">{story.announce}</p>
        </Tooltip.Provider>
      </section>
    </div>
  );
}
