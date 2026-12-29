"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  LANDSCAPE, PORTRAIT, cubeCenters, floorPoint, quadPoint, type Layout,
} from "./geometry";
import { Stage, emptyRefs, type StageRefs } from "./stage";
import { Controls } from "./controls";
import {
  CYCLE, JUMP_TARGETS, SETTLED, frameAt, type Ctx, type Frame,
} from "./timeline";
import {
  defaultLabel, resolveNodes,
  type FailoverNodeId, type MultiRegionFailoverProps,
} from "./types";

export type {
  FailoverNodeId, FailoverNodeOverride, MultiRegionFailoverProps,
} from "./types";

const setText = (el: HTMLElement | null | undefined, text: string) => {
  if (!el) return;
  const target = el.querySelector("bdi") ?? el;
  if (target.textContent !== text) target.textContent = text;
};

function paint(refs: StageRefs, layout: Layout, frame: Frame, flip: boolean) {
  const routes = layout.routes;
  refs.edges.inbound?.style.setProperty("--lit", String(frame.lit.inbound));
  refs.edges.primary?.style.setProperty("--lit", String(frame.lit.primary));
  refs.edges.primary?.style.setProperty("--err", String(frame.downFrac * (frame.weight > 0.001 ? 1 : 0)));
  refs.edges.secondary?.style.setProperty("--lit", String(frame.lit.secondary));
  if (refs.dialA) refs.dialA.setAttribute("stroke-dasharray", `${frame.weight * 1000} 1000`);
  if (refs.dialB) {
    refs.dialB.setAttribute("stroke-dasharray", `${(1 - frame.weight) * 1000} 1000`);
    refs.dialB.setAttribute("stroke-dashoffset", String(-frame.weight * 1000));
  }
  frame.devices.forEach((v, i) => refs.devices[i]?.setAttribute("fill-opacity", v.toFixed(3)));
  (["primary", "secondary"] as const).forEach((region) => {
    refs.cubes[region].forEach((g, i) => {
      if (!g) return;
      g.dataset.state = region === "primary" && frame.down[i] ? "down" : "up";
      g.style.setProperty("--hit", (frame.hits[region][i] ?? 0).toFixed(3));
      g.style.setProperty("--load", String(frame.loads[region]));
    });
  });
  frame.packets.forEach((p, i) => {
    const dot = refs.packets[i];
    const shadow = refs.shadows[i];
    if (!p) {
      dot?.setAttribute("opacity", "0");
      shadow?.setAttribute("opacity", "0");
      return;
    }
    const route = p.leg === 0 ? routes.inbound : routes[p.region];
    const pt = quadPoint(route, p.u);
    if (p.leg === 1 && p.u > 0.72) {
      const cube = cubeCenters(layout, layout[p.region])[p.cube];
      if (cube) {
        const k = (p.u - 0.72) / 0.28;
        pt.x += (cube.x - pt.x) * k;
        pt.y += (cube.y - pt.y) * k;
      }
    }
    const floor = floorPoint(route, p.u);
    const lift = Math.sin(Math.PI * p.u);
    dot?.setAttribute("transform", `translate(${pt.x} ${pt.y}) scale(${p.scale})`);
    dot?.setAttribute("opacity", String(p.opacity));
    dot?.style.setProperty("--err", String(p.error));
    if (shadow) {
      shadow.setAttribute("transform",
        `translate(${floor.x} ${floor.y}) scale(${1 - lift * 0.45})`);
      shadow.setAttribute("opacity", String(p.opacity * (0.3 - lift * 0.17)));
    }
  });
  const probe = frame.probe;
  if (probe && refs.probe) {
    const pt = quadPoint(routes.primary, probe.u);
    refs.probe.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
    refs.probe.setAttribute("opacity", String(probe.opacity));
    refs.probe.style.stroke = probe.kind === "fail"
      ? "var(--mrf-red)"
      : probe.kind === "pass" ? "var(--mrf-green)" : "var(--text-secondary)";
    if (refs.msg) {
      setText(refs.msg, probe.text);
      refs.msg.style.left = `${((flip ? layout.w - pt.x : pt.x) / layout.w) * 100}%`;
      refs.msg.style.top = `${(pt.y / layout.h) * 100}%`;
      refs.msg.style.transform = "translate(-50%, calc(-100% - 10px))";
      refs.msg.style.opacity = String(probe.opacity);
      refs.msg.style.color = probe.kind === "fail"
        ? "var(--mrf-red)"
        : probe.kind === "pass" ? "var(--mrf-green)" : "";
    }
  } else {
    refs.probe?.setAttribute("opacity", "0");
    if (refs.msg) refs.msg.style.opacity = "0";
  }
  (Object.keys(frame.statuses) as FailoverNodeId[]).forEach((id) => {
    const chip = refs.statuses[id];
    const st = frame.statuses[id];
    if (chip && chip.dataset.tone !== st.tone) chip.dataset.tone = st.tone;
    setText(refs.statusText[id], st.text);
  });
  setText(refs.metrics.primary, frame.metrics.primary);
  setText(refs.metrics.secondary, frame.metrics.secondary);
  const pct = Math.round(frame.weight * 100);
  setText(refs.splitPct[0], `${pct}%`);
  setText(refs.splitPct[1], `${100 - pct}%`);
  if (refs.barA) refs.barA.style.width = `${frame.weight * 100}%`;
  if (refs.barB) refs.barB.style.width = `${(1 - frame.weight) * 100}%`;
  frame.scrub.forEach((v, i) => {
    const el = refs.scrubFills[i];
    if (el) el.style.width = `${v * 100}%`;
  });
  if (refs.caption) refs.caption.style.opacity = String(frame.captionOpacity);
}

export function MultiRegionFailover({
  hostname = "api.acme.dev",
  requestsPerSecond = 12000,
  latencyMs = 38,
  nodes: nodeOverrides,
  speed = 1,
  paused = false,
  accent,
  controls = true,
  caption = true,
  label,
  className,
  style,
}: MultiRegionFailoverProps) {
  const reduced = useReducedMotion();
  const nodes = useMemo(() => resolveNodes(hostname, nodeOverrides), [hostname, nodeOverrides]);
  const ctx: Ctx = useMemo(
    () => ({ hostname, requestsPerSecond, latencyMs, nodes }),
    [hostname, requestsPerSecond, latencyMs, nodes],
  );
  const rootRef = useRef<HTMLElement>(null);
  const refs = useRef<StageRefs>(emptyRefs());
  const state = useRef({ t: paused ? SETTLED : 0, factor: 0, jumpStage: -1 });
  const [layout, setLayout] = useState<Layout>(LANDSCAPE);
  const [flip, setFlip] = useState(false);
  const [stage, setStage] = useState(paused ? 2 : 0);
  const [playing, setPlaying] = useState(!paused);
  const [hovered, setHovered] = useState<FailoverNodeId | null>(null);
  const hoverRef = useRef<FailoverNodeId | null>(null);
  hoverRef.current = hovered;

  useEffect(() => { setPlaying(!paused); }, [paused]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ro = new ResizeObserver(() => {
      setLayout(root.clientWidth < 640 ? PORTRAIT : LANDSCAPE);
      setFlip(getComputedStyle(root).direction === "rtl");
    });
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (reduced) {
      const t = state.current.jumpStage >= 0
        ? (JUMP_TARGETS[state.current.jumpStage] ?? SETTLED)
        : SETTLED;
      state.current.t = t;
      const frame = frameAt(t, ctx);
      setStage(frame.stage);
      paint(refs.current, layout, frame, flip);
      return;
    }
    let raf = 0;
    let last = performance.now();
    let visible = true;
    const root = rootRef.current;
    const io = root
      ? new IntersectionObserver(([e]) => { visible = e?.isIntersecting ?? true; })
      : null;
    if (root && io) io.observe(root);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || document.hidden) return;
      const s = state.current;
      const target = playing ? speed * (hoverRef.current ? 0.35 : 1) : 0;
      s.factor += (target - s.factor) * Math.min(1, dt * 6);
      if (Math.abs(target - s.factor) < 0.001) s.factor = target;
      s.t = (s.t + dt * s.factor) % CYCLE;
      const frame = frameAt(s.t, ctx);
      setStage((prev) => (prev === frame.stage ? prev : frame.stage));
      paint(refs.current, layout, frame, flip);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io?.disconnect(); };
  }, [reduced, playing, speed, layout, ctx, flip]);

  const jump = (i: number) => {
    state.current.jumpStage = i;
    state.current.t = JUMP_TARGETS[i] ?? 0;
    if (!playing) state.current.factor = 0;
    setStage(i);
    paint(refs.current, layout, frameAt(state.current.t, ctx), flip);
  };

  return (
    <figure ref={rootRef}
      className={`@container relative w-full [--mrf-accent:var(--mrf-accent-base)] [--mrf-accent-text:var(--mrf-accent-base)] [--mrf-green:oklch(from_var(--tone-green)_clamp(0.52,l,0.78)_calc(c*1.3)_150)] [--mrf-red:oklch(from_var(--tone-rose)_clamp(0.54,l,0.72)_calc(c*1.2)_24)] [--mrf-amber:oklch(from_var(--tone-amber)_clamp(0.55,l,0.82)_calc(c*1.25)_70)] [--mrf-face-top:var(--surface)] [--mrf-face-left:color-mix(in_oklab,var(--surface)_97%,var(--foreground))] [--mrf-face-right:color-mix(in_oklab,var(--surface)_94%,var(--foreground))] [--mrf-face-stroke:color-mix(in_oklab,var(--surface)_88%,var(--foreground))] dark:[--mrf-accent:oklch(from_var(--mrf-accent-base)_max(l,min(l+0.08,0.63))_c_h)] dark:[--mrf-accent-text:oklch(from_var(--mrf-accent-base)_max(l,0.72)_c_h)] dark:[--mrf-face-top:oklch(from_var(--surface-muted)_calc(l+0.04)_c_h)] dark:[--mrf-face-left:var(--surface)] dark:[--mrf-face-right:oklch(from_var(--background)_calc(l-0.004)_c_h)] dark:[--mrf-face-stroke:color-mix(in_oklab,var(--border-strong)_88%,var(--foreground))] ${className ?? ""}`}
      style={{
        "--mrf-accent-base": accent ?? "var(--accent)",
        ...style,
      } as React.CSSProperties}>
      <div role="img" aria-label={label ?? defaultLabel(hostname, nodes)}>
        <Stage layout={layout} nodes={nodes} refs={refs.current}
          flip={flip} hovered={hovered} onHover={setHovered} />
      </div>
      <Controls stage={stage} ctx={ctx} refs={refs.current} playing={playing}
        showControls={controls} showCaption={caption}
        onToggle={() => setPlaying((p) => !p)}
        onJump={jump} />
    </figure>
  );
}
