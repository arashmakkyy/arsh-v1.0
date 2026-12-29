import { useMemo } from "react";
import type { ResolvedConfig } from "./types";
import {
  buildEdges, clamp01, easeOut, edgePoint, layout, lerp, smooth,
  type RunState,
} from "./geometry";

export interface HoverInfo {
  title: string;
  detail: string;
  x: number;
  y: number;
}

interface StageProps {
  config: ResolvedConfig;
  width: number;
  time: number;
  state: RunState;
  rtl: boolean;
  onHover: (info: HoverInfo | null) => void;
}

const FG = "var(--foreground)";
const MUTED = "var(--text-muted)";
const SECONDARY = "var(--text-secondary)";
const ACCENT = "var(--mt-accent)";

function Sheet({
  x, y, w, h, lines, dashed, opacity = 1, scale = 1,
}: {
  x: number; y: number; w: number; h: number; lines: number;
  dashed?: boolean; opacity?: number; scale?: number;
}) {
  const barW = [0.6, 0.71, 0.43, 0.55, 0.36];
  return (
    <g opacity={opacity} transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect width={w} height={h} rx={10} fill="var(--surface)"
        stroke={dashed ? "var(--border-strong)" : "var(--border)"}
        strokeDasharray={dashed ? "3 3" : undefined} />
      {Array.from({ length: lines }, (_, i) => (
        <rect key={i} x={11} y={14.5 + i * 16.3} width={w * (barW[i] ?? 0.5)} height={3.5} rx={1.75}
          fill={SECONDARY} opacity={i === 0 ? 0.75 : 0.45} />
      ))}
    </g>
  );
}

export function Stage({ config: c, width, time, state, rtl, onHover }: StageProps) {
  const lay = useMemo(() => layout(width, c.layers), [width, c.layers]);
  const mx = (x: number) => (rtl ? width - x : x);
  const mirrored = useMemo(
    () => ({
      ...lay,
      nodes: lay.nodes.map((layer) => layer.map((n) => ({ x: mx(n.x), y: n.y }))),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lay, rtl, width],
  );
  const edges = useMemo(() => buildEdges(mirrored), [mirrored]);
  const { stage, stageProgress: sp, progress } = state;
  const layerNames = [c.labels.input, c.labels.hidden, c.labels.hidden, c.labels.output];

  // Flying batch sheet: stage 0 once, streaming in epochs, held-out in evaluate.
  let flight: { u: number; held: boolean } | null = null;
  if (stage === 0 && sp > 0.18) flight = { u: clamp01((sp - 0.18) / 0.62), held: false };
  else if (stage === 3) flight = { u: (time % 0.95) / 0.95, held: false };
  else if (stage === 4 && sp < 0.34) flight = { u: clamp01(sp / 0.3), held: true };

  const inputCenter = mirrored.nodes[0]?.[Math.floor((c.layers[0] ?? 3) / 2)] ?? { x: 0, y: 0 };
  const stackPos = (held: boolean) => {
    const s = held ? lay.heldStack : lay.trainStack;
    return { x: rtl ? width - s.x - lay.stackW : s.x, y: s.y };
  };

  // Sparse signals: only the strong connections (plus a few seeded extras)
  // carry a dot, each with its own phase so dots scatter along the curves
  // instead of lining up in a column.
  const hash01 = (i: number, seed: number) => {
    const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const signalU = (gap: number, i: number): number => {
    const off = hash01(i, 3) * 0.45;
    if (stage === 1) return clamp01(sp * 1.5 - gap * 0.28 - off);
    if (stage === 3) return (time * 0.9 + gap * 0.22 + hash01(i, 3)) % 1;
    if (stage === 4 && sp > 0.3) return clamp01((sp - 0.3) * 2.4 - gap * 0.2 - off);
    return -1;
  };
  // Backprop dash phase per gap, travelling output -> input.
  const gradU = (gap: number, i: number): number =>
    stage === 2 ? clamp01(sp * 1.5 - (2 - gap) * 0.28 - hash01(i, 5) * 0.3) : -1;

  const actOpacity = (li: number): number => {
    if (stage === 0) return li === 0 ? 0.18 : 0;
    if (stage === 1) return clamp01(sp * 1.5 - (li - 1) * 0.28) * 0.38;
    if (li === 3) return stage === 4 ? 0.85 : stage === 3 ? 0.55 : 0.25;
    return stage === 4 ? 0 : 0.14;
  };

  const hover = (title: string, detail: string, x: number, y: number) => ({
    onMouseEnter: () => onHover({ title, detail, x, y }),
    onMouseLeave: () => onHover(null),
  });

  const outNodes = mirrored.nodes[3] ?? [];
  const probs = [state.probability, 1 - state.probability];

  return (
    <svg width={width} height={lay.height} viewBox={`0 0 ${width} ${lay.height}`}
      className="block max-w-full" aria-hidden="true" style={{ direction: "ltr" }}>
      {/* data stacks */}
      {([false, true] as const).map((held) => {
        const s = stackPos(held);
        const name = held ? c.labels.heldOut : c.labels.training;
        const count = held ? c.heldOutSamples : c.samples;
        const labelY = lay.narrow ? 14 : s.y + lay.stackH + 21;
        return (
          <g key={String(held)}>
            {[3, 2, 1, 0].map((k) => (
              <Sheet key={k} x={s.x + (rtl ? -1 : 1) * k * (lay.narrow ? 3 : 4)} y={s.y - k * (lay.narrow ? 3 : 4)}
                w={lay.stackW} h={lay.stackH} lines={c.layers[0] ?? 3} dashed={held} />
            ))}
            <text x={rtl ? s.x + lay.stackW - 2 : s.x + 2} y={labelY} fontSize={12} fontWeight={500} fill={FG}
              textAnchor={rtl ? "end" : "start"}>{name}</text>
            <text x={rtl ? s.x + lay.stackW - 2 : s.x + 2} y={labelY + 15} fontSize={12} fill={MUTED}
              textAnchor={rtl ? "end" : "start"}>
              {count.toLocaleString("en-US")} {c.labels.unit}
            </text>
            <rect x={s.x - 2} y={lay.narrow ? 0 : s.y - 18} width={lay.stackW + 20}
              height={lay.stackH + 52} fill="transparent"
              {...hover(name, `${count.toLocaleString("en-US")} ${c.labels.unit}${held ? " · never trained on" : ` · batches of ${c.batchSize}`}`, s.x + lay.stackW / 2, s.y)} />
          </g>
        );
      })}

      {/* connections */}
      {edges.map((e, i) => {
        const w = lerp(e.w0, e.w1, smooth(progress));
        const mix = e.strong ? smooth(progress) * 88 : 0;
        return (
          <path key={i} d={e.path} fill="none" strokeWidth={w} strokeLinecap="round"
            stroke={mix > 0 ? `color-mix(in oklab, ${ACCENT} ${mix}%, ${MUTED})` : MUTED}
            opacity={e.strong ? 0.55 + 0.45 * progress : 0.75} />
        );
      })}
      {/* backprop dashes */}
      {edges.map((e, i) => {
        if (!e.strong) return null;
        const u = gradU(e.gap, i);
        if (u <= 0 || u >= 1) return null;
        const len = Math.hypot(e.to.x - e.from.x, e.to.y - e.from.y) * 1.15;
        return (
          <path key={`g${i}`} d={e.path} fill="none" stroke={ACCENT} strokeWidth={2.25}
            strokeLinecap="round" strokeDasharray={`18 ${len}`}
            strokeDashoffset={-(1 - u) * len} opacity={Math.sin(u * Math.PI)} />
        );
      })}
      {/* forward signal dots */}
      {edges.map((e, i) => {
        if (!e.strong && hash01(i, 7) >= 0.15) return null;
        const u = signalU(e.gap, i);
        if (u <= 0.02 || u >= 0.98) return null;
        const p = edgePoint(e, u);
        return <circle key={`d${i}`} cx={p.x} cy={p.y} r={3} fill={ACCENT}
          opacity={Math.sin(u * Math.PI) * 0.95} />;
      })}

      {/* layer plates + nodes */}
      {mirrored.nodes.map((layer, li) => {
        const cx = layer[0]?.x ?? 0;
        const top = (layer[0]?.y ?? 0) - 22;
        const h = (layer.length - 1) * lay.pitch + 44;
        return (
          <g key={li}>
            <rect x={cx - lay.plateW / 2} y={top} width={lay.plateW} height={h}
              rx={lay.plateW / 2} fill="var(--surface)" fillOpacity={0.3}
              stroke="var(--border)" strokeOpacity={0.4} />
            {layer.map((n, ni) => (
              <g key={ni}>
                <circle cx={n.x} cy={n.y} r={lay.nodeR} fill="var(--surface)"
                  stroke="var(--border-strong)" strokeWidth={1.25} />
                <circle cx={n.x} cy={n.y} r={lay.nodeR - 2} fill={ACCENT}
                  opacity={li === 3 && ni === 1 ? actOpacity(li) * (1 - state.probability) : actOpacity(li)} />
              </g>
            ))}
            <text x={cx} y={lay.labelY} fontSize={12} fill={SECONDARY} textAnchor="middle">
              {layerNames[li]}
            </text>
            <rect x={cx - 26} y={top - 8} width={52} height={h + 40} fill="transparent"
              {...hover(layerNames[li] ?? "", `${layer.length} units`, cx, top)} />
          </g>
        );
      })}

      {/* flying batch sheet */}
      {flight && (() => {
        const s = stackPos(flight.held);
        const u = easeOut(flight.u);
        const x = lerp(s.x, inputCenter.x - lay.stackW * 0.28, u);
        const y = lerp(s.y, inputCenter.y - lay.stackH * 0.28, u) - Math.sin(u * Math.PI) * 26;
        return (
          <Sheet x={x} y={y} w={lay.stackW} h={lay.stackH} lines={c.layers[0] ?? 3}
            dashed={flight.held} scale={lerp(1, 0.55, u)}
            opacity={flight.u > 0.82 ? 1 - (flight.u - 0.82) / 0.18 : 1} />
        );
      })()}

      {/* output labels + probability bars */}
      {outNodes.map((n, i) => {
        const prob = probs[i] ?? 0.5;
        const winner = prob >= 0.5 && state.started;
        const barW = lay.narrow ? 0 : 79;
        const lx = rtl ? width - lay.outX : lay.outX;
        const nameY = lay.narrow ? n.y - 6 : n.y - 2;
        return (
          <g key={i}>
            <text x={lx} y={nameY} fontSize={12} fontWeight={500} fill={FG}
              textAnchor={rtl ? "end" : "start"}>{c.classes[i]}</text>
            <text x={lay.narrow ? lx : lx + (rtl ? -barW : barW)} y={lay.narrow ? nameY + 15 : nameY}
              fontSize={12} fill={MUTED}
              textAnchor={lay.narrow ? (rtl ? "end" : "start") : rtl ? "start" : "end"}>
              {prob.toFixed(2)}
            </text>
            {barW > 0 && (
              <>
                <rect x={rtl ? lx - barW : lx} y={n.y + 7} width={barW} height={3} rx={1.5}
                  fill="var(--surface-muted)" stroke="var(--border-subtle)" />
                <rect x={rtl ? lx - barW * prob : lx} y={n.y + 7} width={barW * prob} height={3}
                  rx={1.5} fill={winner ? ACCENT : SECONDARY} />
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
