import { motion, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { fmt, journeyNodes, journeyStages, journeyStagesShort, nodeById, pct1 } from "./data";
import { LABEL_H, NODE_W, cohortAmounts, layout, ribbonPath } from "./geometry";
import { motionTokens, pickTransition } from "./motion";
import type { JourneyNodeId, JourneySegment } from "./types";

export interface Hover { node: JourneyNodeId | null; link: string | null; x: number; y: number }

interface Props {
  seg: JourneySegment;
  width: number;
  narrow: boolean;
  rtl: boolean;
  selected: JourneyNodeId | null;
  hover: Hover | null;
  focusIdx: number;
  onHover: (h: Hover | null) => void;
  onSelect: (id: JourneyNodeId | null) => void;
  onFocusIdx: (i: number) => void;
}

const toneFill = (tone: string) =>
  tone === "success" ? "var(--tone-green)" : tone === "muted"
    ? "color-mix(in oklab, var(--foreground) 58%, var(--surface))" : "var(--jf-node)";

export function Chart(p: Props) {
  const reduced = useReducedMotion();
  const plotH = p.narrow ? 222 : 254;
  const height = plotH + 118;
  const { nodes, links, scale } = layout(p.seg, p.width, plotH);
  const traceNode = p.hover?.node ?? p.selected;
  const amounts = cohortAmounts(p.seg, traceNode, p.hover?.link ?? null);
  const tracing = amounts.size > 0;
  const spring = pickTransition(reduced, { type: "spring", stiffness: 170, damping: 27, mass: 1 });
  const fade = pickTransition(reduced, motionTokens.reduced.fade);
  const mx = (x: number) => (p.rtl ? p.width - x : x);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const hit = (x: number, y: number): Hover | null => {
    const lx = p.rtl ? p.width - x : x;
    for (const n of nodes.values()) {
      if (lx >= n.x - 6 && lx <= n.x + NODE_W + 6 && y >= n.y - 34 && y <= n.y + n.h)
        return { node: n.id, link: null, x, y };
    }
    for (const l of links) {
      if (lx < l.x0 || lx > l.x1) continue;
      const t = (lx - l.x0) / (l.x1 - l.x0);
      const s = t * t * (3 - 2 * t);
      const top = l.y0 + (l.y1 - l.y0) * s;
      if (y >= top && y <= top + Math.max(l.h, 3)) return { node: null, link: l.key, x, y };
    }
    return null;
  };

  const onKey = (e: React.KeyboardEvent, idx: number) => {
    const node = journeyNodes[idx]!;
    const move = (i: number) => {
      const next = Math.max(0, Math.min(journeyNodes.length - 1, i));
      p.onFocusIdx(next);
      btnRefs.current[next]?.focus();
    };
    if (e.key === "ArrowDown") { e.preventDefault(); move(idx + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(idx - 1); }
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const dir = (e.key === "ArrowRight") !== p.rtl ? 1 : -1;
      const stage = node.stage + dir;
      const cands = journeyNodes.map((n, i) => ({ n, i })).filter(({ n }) => n.stage === stage);
      if (cands.length) {
        const curY = nodes.get(node.id)!.y;
        move(cands.sort((a, b) =>
          Math.abs(nodes.get(a.n.id)!.y - curY) - Math.abs(nodes.get(b.n.id)!.y - curY))[0]!.i);
      }
    } else if (e.key === "Home") { e.preventDefault(); move(0); }
    else if (e.key === "End") { e.preventDefault(); move(journeyNodes.length - 1); }
    else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      p.onSelect(p.selected === node.id ? null : node.id);
    } else if (e.key === "Escape") p.onSelect(null);
  };

  const tip = (() => {
    if (!p.hover || (!p.hover.node && !p.hover.link)) return null;
    const c = p.seg.counts;
    if (p.hover.node) {
      const n = nodeById(p.hover.node);
      const base = nodeById(n.shareOf);
      return { title: n.name, count: c[n.id],
        rows: [[`Share of ${base.name.toLowerCase()}`, pct1(c[n.id], c[base.id])],
               ["Share of visitors", pct1(c[n.id], c.visited)]] as [string, string][] };
    }
    const l = links.find((x) => x.key === p.hover!.link)!;
    return { title: `${nodeById(l.from).name} → ${nodeById(l.to).name}`, count: l.count,
      rows: [[`Share of ${nodeById(l.from).name.toLowerCase()}`, pct1(l.count, c[l.from])],
             ["Share of visitors", pct1(l.count, c.visited)]] as [string, string][] };
  })();
  const tipLeft = p.hover ? (p.hover.x + 14 + 212 > p.width + 40 ? p.hover.x - 226 : p.hover.x + 14) : 0;

  return (
    <div className="relative" style={{ height }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        p.onHover(hit(e.clientX - r.left, e.clientY - r.top));
      }}
      onMouseLeave={() => p.onHover(null)}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const h = hit(e.clientX - r.left, e.clientY - r.top);
        if (h?.node) p.onSelect(p.selected === h.node ? null : h.node);
        else if (!h) p.onSelect(null);
      }}
    >
      <svg width={p.width} height={height} role="img" className="block overflow-visible"
        aria-label={`Sankey of ${fmt(p.seg.counts.visited)} visits: ${fmt(p.seg.counts["signed-up"])} signed up, ${fmt(p.seg.counts.paid)} paid.`}
        style={{ direction: "ltr" }}>
        {journeyStages.map((s, i) => {
          const x = (i * (p.width - NODE_W)) / 4 + NODE_W / 2;
          return (
            <g key={s}>
              <line x1={mx(x)} x2={mx(x)} y1={LABEL_H} y2={height - 23.6} stroke="var(--border-subtle)" />
              <text x={mx(i === 4 ? p.width : (i * (p.width - NODE_W)) / 4)} y={height - 6}
                textAnchor={p.rtl !== (i === 4) ? "end" : "start"}
                className="fill-(--text-muted) text-[12px]">
                {p.narrow ? journeyStagesShort[i] : s}
              </text>
            </g>
          );
        })}
        <line x1={0} x2={p.width} y1={height - 23.6} y2={height - 23.6} stroke="var(--border-subtle)" />
        {links.map((l) => (
          <motion.path key={l.key} initial={false}
            animate={{ d: ribbonPath(mx(l.x0), mx(l.x1), l.y0, l.y1, l.h),
              fillOpacity: tracing ? 0.035 : l.tone === "success" ? 0.05 : 0.1 }}
            transition={{ d: spring, fillOpacity: fade }}
            fill={l.tone === "success" ? "var(--tone-green)" : "var(--jf-accent)"} />
        ))}
        {links.map((l) => {
          const amt = amounts.get(l.key) ?? 0;
          return (
            <motion.path key={`t-${l.key}`} initial={false}
              animate={{ d: amt > 0
                ? ribbonPath(mx(l.x0), mx(l.x1), l.y0, l.y1, amt * scale)
                : `M${mx(l.x0)} ${l.y0}L${mx(l.x0)} ${l.y0}Z`,
                fillOpacity: amt > 0 ? 0.3 : 0 }}
              transition={{ d: spring, fillOpacity: fade }}
              fill="var(--jf-accent)" pointerEvents="none" />
          );
        })}
        {[...nodes.values()].map((n) => (
          <motion.rect key={n.id} width={NODE_W} initial={false}
            animate={{ x: p.rtl ? p.width - n.x - NODE_W : n.x, y: n.y, height: n.h,
              opacity: tracing ? 0.3 : 1 }}
            transition={{ x: spring, y: spring, height: spring, opacity: fade }}
            fill={toneFill(nodeById(n.id).tone)} />
        ))}
        {links.flatMap((l) => {
          const amt = amounts.get(l.key) ?? 0;
          if (amt <= 0) return [];
          const h = amt * scale;
          const s = nodes.get(l.from)!;
          const t = nodes.get(l.to)!;
          return [
            <rect key={`o1-${l.key}`} x={p.rtl ? p.width - s.x - NODE_W : s.x} y={l.y0}
              width={NODE_W} height={h} fill="var(--jf-accent)" />,
            <rect key={`o2-${l.key}`} x={p.rtl ? p.width - t.x - NODE_W : t.x} y={l.y1}
              width={NODE_W} height={h} fill="var(--jf-accent)" />,
          ];
        })}
        {journeyNodes.map((n) => {
          const b = nodes.get(n.id)!;
          const last = n.stage === 4;
          const anchorEnd = p.rtl !== last;
          const lx = mx(last ? p.width : b.x);
          const count = p.seg.counts[n.id];
          const share = Math.round((count / p.seg.counts.visited) * 100);
          const topRow = b.y === LABEL_H;
          const below = p.narrow && n.id === "free";
          const nameY = below ? b.y + b.h + 15 : b.y - 20;
          const countY = below ? b.y + b.h + 29 : b.y - 7;
          return (
            <g key={n.id} pointerEvents="none">
              {!(p.narrow && topRow) && (
                <text x={lx} y={nameY} textAnchor={anchorEnd ? "end" : "start"}
                  className={`fill-foreground font-medium ${p.narrow ? "text-[11px]" : "text-[12px]"}`}>
                  {n.name}
                </text>
              )}
              <text x={lx} y={countY} textAnchor={anchorEnd ? "end" : "start"}
                className={`fill-(--text-secondary) ${p.narrow ? "text-[10px]" : "text-[11px]"}`}>
                {p.narrow || n.id === "visited" ? fmt(count) : `${fmt(count)} · ${share}%`}
              </text>
            </g>
          );
        })}
      </svg>
      <div role="toolbar" aria-label="Journey steps" className="absolute inset-0">
        {journeyNodes.map((n, i) => {
          const b = nodes.get(n.id)!;
          return (
            <button key={n.id} type="button"
              ref={(el) => { btnRefs.current[i] = el; }}
              tabIndex={i === p.focusIdx ? 0 : -1}
              aria-pressed={p.selected === n.id}
              aria-label={`${n.name}: ${fmt(p.seg.counts[n.id])} users, ${pct1(p.seg.counts[n.id], p.seg.counts.visited)} of visitors. ${n.description}`}
              className="absolute w-2 cursor-pointer rounded-[2px] outline-none focus-visible:ring-2 focus-visible:ring-(--jf-accent)"
              style={{ insetInlineStart: b.x, top: b.y, height: Math.max(b.h, 12) }}
              onFocus={() => { p.onFocusIdx(i); p.onHover({ node: n.id, link: null, x: b.x + 4, y: b.y }); }}
              onBlur={() => p.onHover(null)}
              onKeyDown={(e) => onKey(e, i)}
            />
          );
        })}
      </div>
      {tip && p.hover && (
        <div className="pointer-events-none absolute z-10 w-[212px] rounded-[12px] border border-border-subtle bg-surface px-3 pt-2.5 pb-[11px] shadow-raised"
          style={{ left: tipLeft, top: p.hover.y + 16 }} dir="ltr">
          <span className="block text-[12px] leading-[17.4px] text-secondary">{tip.title}</span>
          <span className="block text-[13px] leading-[18.85px] font-medium">{fmt(tip.count)} users</span>
          <span className="mt-[7px] block">
            {tip.rows.map(([k, v]) => (
              <span key={k} className="flex items-baseline justify-between text-[12px] leading-[17.4px]">
                <span className="text-secondary">{k}</span>
                <b className="font-medium tabular-nums">{v}</b>
              </span>
            ))}
          </span>
        </div>
      )}
    </div>
  );
}
