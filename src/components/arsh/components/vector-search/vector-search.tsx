"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { buildLayout, clamp01, project, seg, STAGES, TOPIC_COLORS, TOTAL } from "./engine";
import { Controls, Panel } from "./parts";
import {
  sampleDocuments, sampleTopics,
  type VectorSearchLabels, type VectorSearchProps,
} from "./types";

const DEFAULT_LABELS: Required<VectorSearchLabels> = {
  embed: "Embed", index: "Index", query: "Query", rank: "Rank",
  embedded: "Embedded", links: "Links", hops: "Hops", embedding: "Embedding",
  queryHeading: "Query", results: "Nearest documents", queryChip: "Query",
};

export function VectorSearch(props: VectorSearchProps) {
  const {
    documents = sampleDocuments, topics = sampleTopics,
    query = "How do I rotate a leaked API key?", queryAt, k = 3,
    dimensions = 1536, speed = 1, paused = false, controls = true,
    accent, label, caption, className, style,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const rootRef = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(() => (typeof window === "undefined" ? 904 : Math.min(904, window.innerWidth - 48)));
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(!paused);
  const [reduced, setReduced] = useState(false);
  const timeRef = useRef(0);

  useEffect(() => {
    const el = rootRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el); setWidth(el.clientWidth);
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMq = () => setReduced(mq.matches);
    mq.addEventListener("change", onMq);
    return () => { ro.disconnect(); mq.removeEventListener("change", onMq); };
  }, []);

  useEffect(() => { setPlaying(!paused); }, [paused]);

  useEffect(() => {
    if (!playing || reduced || speed === 0) return;
    let raf = 0; let last = performance.now();
    const loop = (now: number) => {
      timeRef.current = (timeRef.current + ((now - last) / 1000) * speed) % TOTAL;
      last = now; setT(timeRef.current);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, reduced, speed]);

  const wide = width >= 720;
  const stageW = wide ? Math.max(320, width - 304) : width;
  const layout = useMemo(
    () => buildLayout(documents, topics, k, queryAt, stageW),
    [documents, topics, k, queryAt, stageW],
  );
  const time = reduced ? 16.4 : t;
  const stage = time < STAGES[1]! ? 0 : time < STAGES[2]! ? 1 : time < STAGES[3]! ? 2 : 3;
  const fill = clamp01((time - STAGES[stage]!) / (STAGES[stage + 1]! - STAGES[stage]!));
  const accentColor = accent ?? "var(--accent)";
  const topicColor = (i: number) => topics[i]?.color ?? TOPIC_COLORS[i % TOPIC_COLORS.length] ?? "var(--accent)";

  // Embed: documents fall in interleaved topic order.
  const order = useMemo(() => {
    const queues = topics.map((_, ti) => documents.map((d, i) => ({ d, i })).filter(({ d }) => d.topic === ti));
    const out: number[] = [];
    for (let r = 0; out.length < documents.length; r++)
      queues.forEach((q) => { if (q[r]) out.push(q[r]!.i); });
    return out;
  }, [documents, topics]);
  const dropAt = (i: number) => order.indexOf(i) * 0.24;
  const landed = documents.filter((_, i) => time > dropAt(i) + 0.75).length;
  const currentDoc = Math.min(documents.length - 1, Math.max(0, Math.floor(time / 0.24)));
  const readoutDoc = documents[order[currentDoc]!]!;

  const linksShown = Math.round(layout.edges.length * seg(time, 5.4, 7.6));
  const typed = Math.round(query.length * clamp01((time - 8.0) / 1.6));
  const queryIn = seg(time, 9.9, 10.9);
  const hopT = clamp01((time - 11.4) / 1.9);
  const hops = Math.min(layout.path.length, Math.floor(hopT * (layout.path.length + 1)));
  const ring = seg(time, 13.4, 14.9);
  const clear = 1 - seg(time, 17.4, 18);
  const inQuery = stage >= 2;
  const matchAt = (m: { i: number }) => {
    const p = layout.pts[m.i]!;
    const d = Math.hypot(p.x - layout.query.x, (p.y - layout.query.y) * 2);
    return 13.4 + (d / (layout.rx * 0.9)) * 1.5;
  };

  const { rx, ry, cx, cy } = layout;
  const diamond = `${cx},${cy - ry} ${cx + rx},${cy} ${cx},${cy + ry} ${cx - rx},${cy}`;
  const gridLines = [];
  for (let i = -3; i <= 3; i++) {
    const f = i / 4;
    const a1 = project(cx, cy, rx, ry, f, -1), a2 = project(cx, cy, rx, ry, f, 1);
    const b1 = project(cx, cy, rx, ry, -1, f), b2 = project(cx, cy, rx, ry, 1, f);
    gridLines.push(
      <line key={`a${i}`} x1={a1.x} y1={a1.y} x2={a2.x} y2={a2.y} />,
      <line key={`b${i}`} x1={b1.x} y1={b1.y} x2={b2.x} y2={b2.y} />,
    );
  }
  const signalPos = (() => {
    if (hopT <= 0) return null;
    const pts = [...layout.path.map((i) => layout.pts[i]), layout.query];
    const pos = hopT * (pts.length - 1);
    const i = Math.min(pts.length - 2, Math.floor(pos));
    const f = pos - i;
    return {
      x: pts[i]!.x + (pts[i + 1]!.x - pts[i]!.x) * f,
      y: pts[i]!.y + (pts[i + 1]!.y - pts[i]!.y) * f - Math.sin(f * Math.PI) * 14,
    };
  })();
  const ariaLabel = label ?? `${documents.length} documents cluster into ${topics.map((x) => x.name).join(", ")}. Query: ${query}. The search takes ${layout.path.length} hops. Nearest: ${layout.matches.map((m) => `${documents[m.i]!.title} (${m.score.toFixed(2)})`).join(", ")}.`;

  return (
    <figure ref={rootRef} className={`w-full min-w-0 max-w-full ${className ?? ""}`} style={style}>
      {controls && (
        <Controls labels={labels} stage={stage} fill={fill} playing={playing && !reduced}
          onToggle={() => setPlaying((p) => !p)}
          onStage={(i) => { timeRef.current = STAGES[i]! + 0.01; setT(timeRef.current); if (reduced) setT(STAGES[i]! + 0.01); }} />
      )}
      <div className={`mt-5 flex ${wide ? "flex-row items-start gap-8" : "flex-col gap-2"}`}>
        <div role="img" aria-label={ariaLabel} className="relative shrink-0" style={{ width: stageW, height: ry * 2 + (wide ? 64 : 22) }}>
          <svg width={stageW} height={ry * 2 + (wide ? 64 : 22)} className="block overflow-visible" aria-hidden>
            <polygon points={`${cx - rx},${cy} ${cx},${cy + ry} ${cx},${cy + ry + 10} ${cx - rx},${cy + 10}`}
              fill="color-mix(in oklab, var(--foreground) 5%, var(--surface))" stroke="var(--border)" />
            <polygon points={`${cx + rx},${cy} ${cx},${cy + ry} ${cx},${cy + ry + 10} ${cx + rx},${cy + 10}`}
              fill="color-mix(in oklab, var(--foreground) 7%, var(--surface))" stroke="var(--border)" />
            <polygon points={diamond} fill="var(--surface)" stroke="var(--border)" />
            <g stroke="var(--border-subtle)">{gridLines}</g>
            {topics.map((topic, i) => (
              <ellipse key={topic.name} cx={layout.centers[i]!.x} cy={layout.centers[i]!.y}
                rx={rx * (wide ? 0.275 : 0.36)} ry={ry * (wide ? 0.275 : 0.36)} strokeDasharray="2 3"
                fill={topicColor(i)} fillOpacity={0.05 * seg(time, 4.6, 5.6) * clear}
                stroke={topicColor(i)} strokeOpacity={0.45 * seg(time, 4.6, 5.6) * clear} />
            ))}
            {layout.edges.map(([a, b], i) => (
              <line key={i} x1={layout.pts[a]!.x} y1={layout.pts[a]!.y} x2={layout.pts[b]!.x} y2={layout.pts[b]!.y}
                stroke="var(--border-strong)" strokeOpacity={i < linksShown ? 0.55 * clear : 0} />
            ))}
            {layout.path.slice(0, Math.max(0, hops)).map((pi, i) => {
              const from = layout.pts[pi]!;
              const to = i + 1 < layout.path.length ? layout.pts[layout.path[i + 1]!]! : layout.query;
              return <line key={i} x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                stroke={accentColor} strokeWidth={1.6} strokeOpacity={clear} />;
            })}
            {ring > 0 && (
              <ellipse cx={layout.query.x} cy={layout.query.y} rx={ring * rx * 0.42} ry={ring * ry * 0.42}
                fill={accentColor} fillOpacity={0.05 * (1 - ring)} stroke={accentColor}
                strokeOpacity={0.5 * (1 - ring) * clear} />
            )}
            {layout.matches.map((m) => time > matchAt(m) && (
              <g key={m.i} opacity={clear}>
                <line x1={layout.query.x} y1={layout.query.y} x2={layout.pts[m.i]!.x} y2={layout.pts[m.i]!.y}
                  stroke={accentColor} strokeWidth={1.4} />
                <circle cx={layout.pts[m.i]!.x} cy={layout.pts[m.i]!.y} r={9} fill="none"
                  stroke={accentColor} strokeWidth={1.4} />
              </g>
            ))}
            {layout.pts.map((p) => {
              const drop = seg(time, dropAt(p.i), dropAt(p.i) + 0.85);
              if (drop <= 0) return null;
              const y = p.y - (1 - drop) * 90;
              const fold = seg(time, dropAt(p.i) + 0.55, dropAt(p.i) + 0.95);
              return (
                <g key={p.i} opacity={clear}>
                  {fold < 1 && (
                    <g transform={`translate(${p.x - 5} ${y - 12}) scale(${1 - fold * 0.4})`} opacity={1 - fold}>
                      <rect width="10" height="13" rx="1.5" fill="var(--surface)" stroke={topicColor(p.doc.topic)} />
                      <line x1="2" y1="4" x2="8" y2="4" stroke={topicColor(p.doc.topic)} />
                      <line x1="2" y1="7" x2="8" y2="7" stroke={topicColor(p.doc.topic)} strokeOpacity={0.6} />
                      <line x1="2" y1="10" x2="6" y2="10" stroke={topicColor(p.doc.topic)} strokeOpacity={0.6} />
                    </g>
                  )}
                  <circle cx={p.x} cy={p.y} r={3.4} fill={topicColor(p.doc.topic)}
                    stroke="var(--surface)" strokeWidth={1.2} opacity={fold} />
                </g>
              );
            })}
            {queryIn > 0 && (
              <g opacity={clear}>
                <line x1={layout.query.x} y1={layout.query.y - (1 - queryIn) * 70 - 26}
                  x2={layout.query.x} y2={layout.query.y} stroke={accentColor} strokeOpacity={0.5} />
                <circle cx={layout.query.x} cy={layout.query.y - (1 - queryIn) * 70} r={5}
                  fill={accentColor} stroke="var(--surface)" strokeWidth={1.6} />
                <circle cx={layout.query.x} cy={layout.query.y} r={3} fill="none" stroke={accentColor} strokeOpacity={queryIn * 0.6} />
              </g>
            )}
            {signalPos && hopT < 1 && (
              <circle cx={signalPos.x} cy={signalPos.y} r={4} fill={accentColor}
                stroke="var(--surface)" strokeWidth={1.4} opacity={clear} />
            )}
          </svg>
          {topics.map((topic, i) => {
            const c = layout.centers[i]!;
            const above = c.y < cy;
            return (
              <span key={topic.name} dir="auto"
                className="absolute flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-2 py-0.5 text-xs font-medium text-secondary"
                style={{
                  insetInlineStart: c.x, top: above ? c.y - ry * (wide ? 0.275 : 0.36) - 26 : c.y + ry * (wide ? 0.275 : 0.36) + 4,
                  opacity: seg(time, 4.8, 5.8) * clear, transform: "translateX(-50%)",
                }}>
                <span className="size-1.5 rounded-full" style={{ background: topicColor(i) }} />
                {topic.name}
              </span>
            );
          })}
          {layout.matches.map((m, mi) => time > matchAt(m) && (
            <span key={m.i} dir="ltr"
              className="absolute z-10 -translate-x-1/2 rounded-full border border-border-subtle bg-surface px-2 py-0.5 text-xs font-medium text-foreground"
              style={{
                // Chip away from query: below when match is below it (0.90).
                insetInlineStart: layout.pts[m.i]!.x + (mi === 0 ? -6 : layout.pts[m.i]!.x >= layout.query.x ? 26 : -26),
                top: mi === 0 ? layout.pts[m.i]!.y + 14 : layout.pts[m.i]!.y - 26,
                opacity: clear, transform: "translateX(-50%)",
              }}>
              {m.score.toFixed(2)}
            </span>
          ))}
          {queryIn > 0 && queryIn < 1 && (
            <span dir="auto" className="absolute rounded-full px-2 py-0.5 text-xs font-medium"
              style={{
                insetInlineStart: layout.query.x + 10, top: layout.query.y - (1 - queryIn) * 70 - 34,
                background: `color-mix(in oklab, ${accentColor} 12%, var(--surface))`, color: accentColor,
              }}>
              {labels.queryChip}
            </span>
          )}
        </div>

        <Panel wide={wide} labels={labels} stage={stage} matches={layout.matches}
          documents={documents} landed={landed} linksShown={linksShown} hops={hops}
          inQuery={inQuery} query={query} typed={typed} dimensions={dimensions}
          readoutDoc={readoutDoc} readoutSeed={(order[currentDoc] ?? 0) + 3}
          readoutColor={topicColor(readoutDoc?.topic ?? 0)} accentColor={accentColor}
          barActive={inQuery ? clamp01((time - 9.4) / 0.8) : 1}
          isShown={(m) => time > matchAt(m)} />
      </div>
      {caption && <figcaption className="mt-4 text-sm text-secondary">{caption}</figcaption>}
    </figure>
  );
}
