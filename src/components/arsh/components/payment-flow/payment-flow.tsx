"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { Chip, DEFAULT_NODES, NodeCard, Steps } from "./parts";
import { LOOP, frameAt, pointAt } from "./timeline";
import type { PaymentFlowNodeId, PaymentFlowProps } from "./types";

const IDS: PaymentFlowNodeId[] = ["terminal", "processor", "network", "issuer", "merchant"];
const ACCENT = "light-dark(var(--accent), oklch(from var(--accent) 0.63 c h))";
const WIRE = "color-mix(in oklab, var(--foreground) 16%, transparent)";

interface Geo {
  vertical: boolean; svgH: number; nodeW: number; nodeH: number; balW: number;
  centers: Array<[number, number]>; rail: Array<[number, number]>;
  drops: Array<[number, number, number, number]>;
}

function geometry(w: number): Geo {
  if (w >= 700) {
    const nodeW = 162, nodeH = 60;
    const xs = [0, 1, 2, 3].map((i) => 82 + (i * (w - 164)) / 3);
    return {
      vertical: false, svgH: 187, nodeW, nodeH, balW: nodeW,
      centers: [...xs.map((x): [number, number] => [x, 40]), [82, 156]],
      rail: [[xs[3] as number, 40], [xs[3] as number, 138], [(xs[3] as number) - 18, 156], [82, 156]],
      drops: [[xs[1] as number, 70, xs[1] as number, 152], [xs[2] as number, 70, xs[2] as number, 152]],
    };
  }
  const nodeW = Math.min(172, Math.floor(w * 0.52)), nodeH = 56;
  const balW = Math.max(128, w - nodeW - 18);
  const cx = nodeW / 2 + 1, rx = w - balW / 2 - 1;
  const ys = [38, 146, 254, 362];
  return {
    vertical: true, svgH: 391, nodeW, nodeH, balW,
    centers: [...ys.map((y): [number, number] => [cx, y]), [rx, 38]],
    rail: [[cx, 362], [rx - 18, 362], [rx, 344], [rx, 38]],
    drops: [[nodeW + 1, 146, rx - 4, 146], [nodeW + 1, 254, rx - 4, 254]],
  };
}

export function PaymentFlow(props: PaymentFlowProps) {
  const {
    amount = 42.5, fee = 1.53, balance = 1284.1, currency = "USD", locale = "en-US",
    authorizationMs = 1340, hideSteps = false, speed = 1, paused = false,
  } = props;
  const accent = props.accent ?? ACCENT;
  const labels = {
    authorization: "Authorization", settlement: "Settlement",
    settlementTime: "Next business day", approved: "Approved", ...props.labels,
  };
  const nodes = useMemo(
    () => Object.fromEntries(IDS.map((id) => [id, { ...DEFAULT_NODES[id], ...props.nodes?.[id] }])),
    [props.nodes],
  ) as typeof DEFAULT_NODES;
  const money = useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency }),
    [locale, currency],
  );
  const rootRef = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(904);
  const [rtl, setRtl] = useState(false);
  const [hover, setHover] = useState<PaymentFlowNodeId | null>(null);
  const [clock, setClock] = useState(0);
  const reduced = useReducedMotion();
  const stateRef = useRef({ t: 0, vel: 0, visible: true });
  const ctlRef = useRef({ speed, paused, hover: false });
  ctlRef.current = { speed, paused, hover: hover != null };

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setWidth(el.clientWidth || 904);
      setRtl(getComputedStyle(el).direction === "rtl");
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { stateRef.current.visible = e?.isIntersecting ?? true; });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);

  useEffect(() => {
    if (reduced) { setClock(11.6); return; }
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current, c = ctlRef.current;
      const target = c.paused || document.hidden || !s.visible ? 0 : c.speed * (c.hover ? 0.55 : 1);
      s.vel += (target - s.vel) * Math.min(1, dt * 4);
      if (Math.abs(s.vel) > 0.001) {
        s.t += dt * s.vel;
        setClock(s.t);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  const t = clock % LOOP;
  const loops = Math.floor(clock / LOOP);
  const payout = amount - fee;
  const frame = frameAt(t, money.format(fee));
  const geo = geometry(width);
  const authPts = geo.centers.slice(0, 4);
  const authPath = authPts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  const [r0, r1, r2, r3] = geo.rail as [[number, number], [number, number], [number, number], [number, number]];
  // Return corner is a true 18px arc; the chip samples the same arc so it
  // rounds the corner instead of cutting the chamfer between rail points.
  const arc: Array<[number, number]> = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 8) * (Math.PI / 2);
    return geo.vertical
      ? [r1[0] + 18 * Math.sin(a), r2[1] + 18 * Math.cos(a)]
      : [r2[0] + 18 * Math.cos(a), r1[1] + 18 * Math.sin(a)];
  });
  const railPath = geo.vertical
    ? `M${r0[0]} ${r0[1]} L${r1[0]} ${r1[1]} A18 18 0 0 0 ${r2[0]} ${r2[1]} L${r3[0]} ${r3[1]}`
    : `M${r0[0]} ${r0[1]} L${r1[0]} ${r1[1]} A18 18 0 0 1 ${r2[0]} ${r2[1]} L${r3[0]} ${r3[1]}`;
  const authChip = frame.authS >= 0 ? pointAt(authPts, frame.authS / 3) : null;
  const apprChip = frame.apprS >= 0 ? pointAt(authPts, frame.apprS / 3) : null;
  const railChip = frame.railU >= 0 ? pointAt([r0, ...arc, r3], frame.railU) : null;
  const bal = balance + loops * payout + payout * frame.countP;
  const dash = (from: number, len: number) => ({
    strokeDasharray: `${Math.max(0, len) * 1000} 1000`,
    strokeDashoffset: -from * 1000,
  });
  const aria = props.label ??
    `${money.format(amount)} is tapped at ${nodes.terminal.label}, checked by ${nodes.processor.label}, ` +
    `routed by ${nodes.network.label} to ${nodes.issuer.label} and approved. At settlement ` +
    `${nodes.processor.label} keeps a ${money.format(fee)} fee and ${money.format(payout)} ` +
    `is paid into ${nodes.merchant.label.toLowerCase()}.`;

  return (
    <figure
      ref={rootRef}
      role="img"
      aria-label={aria}
      className={props.className}
      style={{ margin: 0, ...props.style }}
      data-motion={motionTokens.duration.standard}
    >
      <div className="relative" style={{ height: geo.svgH }}>
        <svg
          className="absolute inset-0 h-full w-full" viewBox={`0 0 ${width} ${geo.svgH}`}
          preserveAspectRatio="none" aria-hidden focusable="false"
        >
          <g transform={rtl ? `translate(${width} 0) scale(-1 1)` : undefined} fill="none">
            <path d={authPath} stroke={WIRE} strokeWidth={1.25} />
            <path d={railPath} stroke={WIRE} strokeWidth={1.25} />
            {geo.drops.map((d, i) => (
              <line key={i} x1={d[0]} y1={d[1]} x2={d[2]} y2={d[3]} strokeDasharray="2 3"
                strokeWidth={1.25}
                stroke={frame.railU >= (i === 0 ? 0.71 : 0.42) ? accent : WIRE} />
            ))}
            {frame.authS >= 0 ? (
              <path d={authPath} pathLength={1000} stroke={accent} strokeWidth={1.25}
                {...dash(0, frame.authS / 3)} />
            ) : null}
            {frame.apprS >= 0 ? (
              <path d={authPath} pathLength={1000} stroke="var(--success)" strokeWidth={1.25}
                {...dash(frame.apprS / 3, (3 - frame.apprS) / 3)} />
            ) : null}
            {frame.railU >= 0 ? (
              <path d={railPath} pathLength={1000} stroke={accent} strokeWidth={1.25}
                {...dash(0, frame.railU)} />
            ) : null}
            {[...geo.centers.slice(1, 3).map((c) => geo.vertical
              ? [(geo.rail[3] as [number, number])[0], c[1]] as [number, number]
              : [c[0], 156] as [number, number])].map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r={3.5}
                fill={frame.railU >= (i === 0 ? 0.71 : 0.42) ? accent : "var(--surface)"}
                stroke={frame.railU >= (i === 0 ? 0.71 : 0.42) ? accent : WIRE} />
            ))}
          </g>
        </svg>
        {authChip ? (
          <Chip x={authChip[0]} y={authChip[1]} accent={accent}>{money.format(amount)}</Chip>
        ) : null}
        {apprChip ? (
          <Chip x={apprChip[0]} y={apprChip[1]} accent={accent} success>{labels.approved}</Chip>
        ) : null}
        {railChip ? (
          <Chip x={railChip[0]} y={railChip[1]} accent={accent}>
            <span className="relative inline-grid">
              <span style={{ opacity: 1 - frame.netMix }}>{money.format(amount)}</span>
              <span className="absolute inset-0" style={{ opacity: frame.netMix }}>
                {money.format(payout)}
              </span>
            </span>
          </Chip>
        ) : null}
        {IDS.map((id, i) => {
          const w = id === "merchant" ? geo.balW : geo.nodeW;
          const st = frame.states[i] as (typeof frame.states)[number];
          const c = geo.centers[i] as [number, number];
          return (
            <NodeCard key={id} id={id} node={nodes[id]} state={st}
              meta={id === "merchant" ? money.format(bal) : st.text}
              x={c[0] - w / 2} y={c[1] - geo.nodeH / 2}
              w={w} h={geo.nodeH} accent={accent}
              hovered={hover === id} onHover={setHover} />
          );
        })}
      </div>
      {!hideSteps ? (
        <Steps
          authLabel={labels.authorization} settleLabel={labels.settlement}
          settleTime={labels.settlementTime}
          authText={`${((frame.authP * authorizationMs) / 1000).toFixed(2)} s`}
          authP={frame.authP} settleP={frame.settleP}
          settleActive={t >= 7.2 && t < 14.4} accent={accent} stacked={width < 420}
        />
      ) : null}
      {props.caption ? (
        <figcaption className="mt-4 text-[13px] leading-5 text-[var(--text-secondary)]">
          {props.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
