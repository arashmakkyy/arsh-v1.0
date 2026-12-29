"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { LANDSCAPE, PORTRAIT, routePoint, type Layout } from "./geometry";
import { Stage, emptyRefs, type StageRefs } from "./stage";
import { Controls } from "./controls";
import {
  CYCLE, JUMP_TARGETS, SETTLED, frameAt, type Ctx, type Frame,
} from "./timeline";
import {
  resolveNodes, tldOf, zoneOf, type DnsNodeId, type DnsResolutionProps,
} from "./types";

export type { DnsNodeId, DnsNodeOverride, DnsResolutionProps } from "./types";

function paint(refs: StageRefs, layout: Layout, frame: Frame, ctx: Ctx, flip: boolean) {
  const fade = frame.fade;
  for (const id of ["ask", "root", "tld", "auth"] as const) {
    const el = refs.lit[id];
    if (el) el.setAttribute("opacity", String(frame.lit[id] * 0.65 * fade));
  }
  const ledFor: Record<string, number> = {
    root: frame.lit.root, tld: frame.lit.tld, authoritative: frame.lit.auth,
  };
  for (const [id, v] of Object.entries(ledFor)) {
    const el = refs.leds[id];
    if (el) el.setAttribute("opacity", String(v * 0.75 * fade));
  }
  for (let i = 0; i < 2; i++) {
    const p = frame.packets[i];
    const dot = refs.dots[i], trail = refs.trails[i], shadow = refs.shadows[i];
    if (!p) {
      dot?.setAttribute("opacity", "0");
      trail?.setAttribute("opacity", "0");
      shadow?.setAttribute("opacity", "0");
      continue;
    }
    const route = layout.routes[p.route];
    const pt = routePoint(route, p.u);
    const lift = Math.sin(Math.PI * p.u);
    dot?.setAttribute("cx", String(pt.x));
    dot?.setAttribute("cy", String(pt.y));
    dot?.setAttribute("opacity", String(p.opacity * fade));
    if (trail) {
      const len = 9;
      const start = p.dir > 0 ? p.u * 100 - len : p.u * 100;
      trail.setAttribute("d", `M${route.from.x} ${route.from.y} Q${route.ctrl.x} ${route.ctrl.y} ${route.to.x} ${route.to.y}`);
      trail.setAttribute("stroke-dasharray", `${len} 100`);
      trail.setAttribute("stroke-dashoffset", String(-start));
      trail.setAttribute("opacity", String(p.opacity * 0.9 * fade));
    }
    if (shadow) {
      const floorY = route.floorFrom.y + (route.floorTo.y - route.floorFrom.y) * p.u;
      shadow.setAttribute("cx", String(pt.x));
      shadow.setAttribute("cy", String(floorY));
      shadow.setAttribute("rx", String(9 - lift * 3.5));
      shadow.setAttribute("opacity", String(p.opacity * (0.16 - lift * 0.08) * fade));
    }
    if (i === 0 && refs.chip) {
      const chip = refs.chip;
      chip.textContent = p.chip;
      chip.style.left = `${Math.min(84, Math.max(16, (flip ? layout.w - pt.x : pt.x) / layout.w * 100))}%`;
      chip.style.top = `${pt.y / layout.h * 100}%`;
      chip.style.transform = "translate(-50%, -170%)";
      chip.style.opacity = String(p.opacity * fade);
    }
  }
  if (frame.packets.length === 0 && refs.chip) refs.chip.style.opacity = "0";
  for (const id of ["browser", "resolver", "root", "tld", "authoritative"] as DnsNodeId[]) {
    const el = refs.statuses[id];
    if (!el) continue;
    const st = frame.statuses[id];
    el.style.opacity = String((st?.opacity ?? 0) * fade);
    if (st) {
      el.dataset.tone = st.tone;
      const txt = refs.statusText[id];
      if (txt && txt.textContent !== st.text) txt.textContent = st.text;
    }
  }
  if (refs.record) {
    refs.record.style.opacity = String(frame.recordOpacity * fade);
    refs.record.style.transform = `translate(-50%, ${(1 - frame.recordOpacity) * 6}px)`;
  }
  if (refs.ttlText) {
    const label = frame.expired ? "Expired" : `TTL ${frame.ttlLeft} s`;
    if (refs.ttlText.textContent !== label) refs.ttlText.textContent = label;
  }
  if (refs.ring) {
    refs.ring.setAttribute("stroke-dasharray", `${frame.ring * 100} 100`);
    refs.ring.setAttribute("stroke-dashoffset", "25");
    refs.ring.setAttribute("opacity", String(frame.ring > 0 ? fade : 0));
  }
  refs.pageLines?.setAttribute("opacity", String(frame.pageDraw * fade));
  refs.pageDot?.setAttribute("opacity", String(frame.pageDraw * fade));
  frame.scrub.forEach((v, i) => {
    const el = refs.scrubFills[i];
    if (el) el.style.width = `${v * 100}%`;
  });
  void ctx;
}

export function DnsResolution({
  domain = "app.acme.dev",
  address = "203.0.113.24",
  ttl = 300,
  lookupMs = 84,
  cachedMs = 1,
  nodes: nodeOverrides,
  speed = 1,
  paused = false,
  accent,
  controls = true,
  caption = true,
  label,
  className,
  style,
}: DnsResolutionProps) {
  const reduced = useReducedMotion();
  const nodes = useMemo(() => resolveNodes(domain, nodeOverrides), [domain, nodeOverrides]);
  const ctx: Ctx = useMemo(() => ({
    domain, address, ttl, lookupMs, cachedMs,
    tld: tldOf(domain), zone: zoneOf(domain), nsHost: nodes.authoritative.meta,
  }), [domain, address, ttl, lookupMs, cachedMs, nodes]);
  const refs = useRef<StageRefs>(emptyRefs());
  const rootRef = useRef<HTMLElement>(null);
  const [portrait, setPortrait] = useState(false);
  const [flip, setFlip] = useState(false);
  const [hovered, setHovered] = useState<DnsNodeId | null>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [stage, setStage] = useState(0);
  const state = useRef({
    t: 0, velocity: 0, target: 0, jumpStage: -1, hovered: null as DnsNodeId | null,
  });
  const layout = portrait ? PORTRAIT : LANDSCAPE;
  const playing = !paused && !userPaused && !reduced && speed > 0;

  useEffect(() => { state.current.hovered = hovered; }, [hovered]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      setPortrait(el.clientWidth < 640);
      setFlip(getComputedStyle(el).direction === "rtl");
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const s = state.current;
    if (reduced || paused) {
      s.t = SETTLED[s.jumpStage >= 0 ? s.jumpStage : 5] ?? 0;
      paint(refs.current, layout, frameAt(s.t, ctx), ctx, flip);
      return;
    }
    let raf = 0;
    let last = performance.now();
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e?.isIntersecting ?? true; });
    if (rootRef.current) io.observe(rootRef.current);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || document.hidden) return;
      const targetSpeed = userPaused ? 0 : speed * (s.hovered ? 0.35 : 1);
      // critically damped approach to target speed
      s.velocity += (targetSpeed - s.velocity) * (1 - Math.exp(-dt * 6));
      s.t = (s.t + dt * s.velocity) % CYCLE;
      const frame = frameAt(s.t, ctx);
      paint(refs.current, layout, frame, ctx, flip);
      if (s.jumpStage >= 0 && frame.stage > s.jumpStage) s.jumpStage = -1;
      const st = s.jumpStage >= 0 ? s.jumpStage : frame.stage;
      setStage((prev) => (prev === st ? prev : st));
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [reduced, paused, userPaused, speed, layout, ctx, flip, stage]);

  const jump = (i: number) => {
    const s = state.current;
    s.jumpStage = i;
    s.t = (reduced || paused ? SETTLED[i] : JUMP_TARGETS[i]) ?? 0;
    setStage(i);
    if (reduced || paused || userPaused) {
      paint(refs.current, layout, frameAt(s.t, ctx), ctx, flip);
    }
  };

  const ariaLabel = label ??
    `How ${domain} resolves: the browser asks the resolver at ${nodes.resolver.meta}, which asks the root server, the ${ctx.tld} server and ${ctx.nsHost}, and gets ${address} in ${lookupMs} milliseconds. The resolver caches the answer for ${ttl} seconds, so the next lookup takes ${cachedMs} millisecond${cachedMs === 1 ? "" : "s"}.`;

  return (
    <figure ref={rootRef}
      className={`@container relative w-full ${className ?? ""}`}
      style={{ "--dns-accent": accent ?? "var(--accent)", ...style } as React.CSSProperties}>
      <div role="img" aria-label={ariaLabel}>
        <Stage layout={layout} nodes={nodes} ctx={ctx} refs={refs.current}
          flip={flip} hovered={hovered} onHover={setHovered} />
      </div>
      <Controls stage={stage} ctx={ctx} refs={refs.current} playing={playing}
        showControls={controls} showCaption={caption}
        onToggle={() => { state.current.jumpStage = -1; setUserPaused((p) => !p); }}
        onJump={jump} />
    </figure>
  );
}
