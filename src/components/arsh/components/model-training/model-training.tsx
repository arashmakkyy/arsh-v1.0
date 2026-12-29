"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { describeRun, resolveConfig, type ModelTrainingProps } from "./types";
import { RUN_SECONDS, STAGE_STARTS, STAGE_STILLS, runState } from "./geometry";
import { Stage, type HoverInfo } from "./stage";
import { Panel } from "./panel";
import { Controls } from "./controls";

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

export function ModelTraining(props: ModelTrainingProps) {
  const config = useMemo(() => resolveConfig(props), [props]);
  const reduced = useReducedMotion();
  const held = props.paused === true || (props.speed ?? 1) === 0;
  const initialTime = held || reduced
    ? props.defaultStep != null
      ? STAGE_STILLS[Math.min(4, Math.max(0, props.defaultStep))] ?? 20.4
      : 20.4
    : props.defaultStep != null
      ? STAGE_STARTS[Math.min(4, Math.max(0, props.defaultStep))] ?? 0
      : 0;
  const [time, setTime] = useState(initialTime);
  const [playing, setPlaying] = useState(!held);
  const [hover, setHover] = useState<HoverInfo | null>(null);
  const [rtl, setRtl] = useState(false);
  const [bodyWidth, setBodyWidth] = useState(904);
  const rootRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef(1);
  const hoverRef = useRef(false);
  const visibleRef = useRef(true);

  useEffect(() => {
    if (reduced) {
      setPlaying(false);
      setTime((t) => (props.defaultStep != null ? t : 20.4));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const read = () => setRtl(getComputedStyle(el).direction === "rtl");
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
    const io = new IntersectionObserver(([e]) => { visibleRef.current = e?.isIntersecting ?? true; });
    io.observe(el);
    return () => { mo.disconnect(); io.disconnect(); };
  }, []);

  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      if (e) setBodyWidth(e.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || reduced) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const target = hoverRef.current ? 0.25 : 1;
      scaleRef.current += (target - scaleRef.current) * Math.min(1, dt * 6);
      if (visibleRef.current && !document.hidden) {
        setTime((t) => (t + dt * (props.speed ?? 1) * scaleRef.current) % RUN_SECONDS);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, reduced, props.speed]);

  const state = runState(time, config);
  const sidePanel = bodyWidth >= 720;
  const diagramWidth = sidePanel ? bodyWidth - 264 : bodyWidth;
  const style = {
    ...props.style,
    ...(props.accent ? { "--mt-base": props.accent } : {}),
  } as CSSProperties;

  return (
    <figure ref={rootRef} style={style}
      className={`@container flex w-full flex-col gap-5 font-sans text-foreground [--mt-accent:var(--mt-base,var(--accent))] dark:[--mt-accent:oklch(from_var(--mt-base,var(--accent))_calc(max(l,min(l+0.08,0.63)))_c_h)] ${props.className ?? ""}`}
      onMouseEnter={() => { hoverRef.current = true; }}
      onMouseLeave={() => { hoverRef.current = false; setHover(null); }}>
      <div ref={bodyRef} className={`flex ${sidePanel ? "gap-8" : "flex-col gap-5"}`}>
        <div role="img" aria-label={props.label ?? describeRun(config)}
          className="relative min-w-0 flex-1">
          <Stage config={config} width={Math.max(280, diagramWidth)} time={time}
            state={state} rtl={rtl} onHover={setHover} />
          {hover && (
            <div className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-[10px] border border-border bg-surface px-2.5 py-1.5 shadow-lg"
              style={{ insetInlineStart: hover.x, top: Math.max(0, hover.y - 54) }}>
              <span className="block text-xs font-medium whitespace-nowrap">{hover.title}</span>
              <span className="block text-xs whitespace-nowrap text-secondary">{hover.detail}</span>
            </div>
          )}
        </div>
        <div className={sidePanel ? "w-[232px] shrink-0 pt-7" : "w-full"}>
          <Panel config={config} state={state}
            chartWidth={sidePanel ? 232 : bodyWidth} />
        </div>
      </div>
      {props.controls !== false && (
        <Controls config={config} state={state} playing={playing && !reduced}
          showCaption={props.caption !== false}
          onTogglePlay={() => setPlaying((p) => !p)}
          onPickStage={(i) => {
            setTime(reduced ? STAGE_STILLS[i] ?? 0 : STAGE_STARTS[i] ?? 0);
            if (!reduced) setPlaying(true);
          }} />
      )}
      {props.controls === false && props.caption !== false && (
        <figcaption className="text-center text-[13px] text-muted">
          {config.steps[state.stage]}
        </figcaption>
      )}
    </figure>
  );
}
