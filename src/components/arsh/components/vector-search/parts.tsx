import { Pause, Play } from "lucide-react";
import { GitHubLogo, OktaLogo, SlackLogo, StripeLogo, VercelLogo } from "../../lib/brand-icons";
import { bars } from "./engine";
import { STATUS, type VectorDocument, type VectorSearchLabels } from "./types";

export function SourceMark({ name }: { name?: string }) {
  const cls = "size-3.5 shrink-0 text-secondary";
  if (name === "GitHub") return <GitHubLogo size={14} className={cls} />;
  if (name === "Slack") return <SlackLogo size={14} className="size-3.5 shrink-0" />;
  if (name === "Stripe") return <StripeLogo size={14} className={cls} />;
  if (name === "Vercel") return <VercelLogo size={14} className={cls} />;
  if (name === "Okta") return <OktaLogo size={14} className={cls} />;
  return <span className="size-3.5 shrink-0 rounded-full bg-surface-muted" aria-hidden />;
}

export function Controls({ labels, stage, fill, playing, onStage, onToggle }: {
  labels: Required<VectorSearchLabels>; stage: number; fill: number;
  playing: boolean; onStage: (i: number) => void; onToggle: () => void;
}) {
  const names = [labels.embed, labels.index, labels.query, labels.rank];
  return (
    <div className="mx-auto flex w-full max-w-[520px] items-start gap-3">
      <button type="button" onClick={onToggle} aria-label={playing ? "Pause" : "Play"}
        className="mt-1 grid size-8 shrink-0 place-items-center rounded-full text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent">
        {playing ? <Pause className="size-3.5" strokeWidth={1.5} /> : <Play className="size-3.5" strokeWidth={1.5} />}
      </button>
      <div className="grid flex-1 grid-cols-4 gap-2" role="group" aria-label="Stages">
        {names.map((name, i) => (
          <button key={name} type="button" onClick={() => onStage(i)}
            aria-current={stage === i ? "step" : undefined}
            className="group pt-2 text-start focus-visible:outline-2 focus-visible:outline-accent">
            <span dir="auto" className={`block text-xs font-medium leading-[1.45] ${stage === i ? "text-accent" : i < stage ? "text-foreground" : "text-muted"}`}>{name}</span>
            <span className="mt-2 block h-0.5 overflow-hidden rounded-full bg-border">
              <span className="block h-full rounded-full bg-accent" style={{ width: `${i < stage ? 100 : i === stage ? fill * 100 : 0}%` }} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function VectorBars({ seed, color, active }: { seed: number; color: string; active: number }) {
  return (
    <div className="flex h-7 items-center gap-[3px]" aria-hidden>
      {bars(seed).map((v, i) => (
        <span key={i} className="min-w-0 flex-1 rounded-[2px] transition-all duration-300"
          style={{
            height: `${Math.max(2, Math.abs(v) * 13 * active)}px`,
            background: color, opacity: 0.25 + 0.75 * active,
            transform: `translateY(${v < 0 ? 3 : -3}px)`,
          }} />
      ))}
    </div>
  );
}

export function Panel({ wide, labels, stage, matches, documents, landed, linksShown, hops,
  inQuery, query, typed, dimensions, readoutDoc, readoutSeed, readoutColor, accentColor,
  barActive, isShown }: {
  wide: boolean; labels: Required<VectorSearchLabels>; stage: number;
  matches: { i: number; score: number }[]; documents: VectorDocument[];
  landed: number; linksShown: number; hops: number; inQuery: boolean;
  query: string; typed: number; dimensions: number;
  readoutDoc?: VectorDocument; readoutSeed: number; readoutColor: string;
  accentColor: string; barActive: number; isShown: (m: { i: number }) => boolean;
}) {
  return (
<div className={wide ? "w-[272px] shrink-0" : "w-full"}>
  <p dir="auto" className="min-h-[38px] text-sm leading-[1.45] text-secondary">
    {stage === 3 ? STATUS[3]!.replace("3", String(matches.length)) : STATUS[stage]}
  </p>
  <div className="mt-4 grid grid-cols-3 border-y border-border-subtle">
    {[
      [labels.embedded, `${landed}/${documents.length}`],
      [labels.links, String(linksShown)],
      [labels.hops, String(hops)],
    ].map(([name, value], i) => (
      <div key={name} className={`py-2 ${i > 0 ? "border-s border-border-subtle ps-3" : ""}`}>
        <span dir="auto" className="block text-xs text-muted">{name}</span>
        <span dir="ltr" className="mt-0.5 block text-start text-sm font-medium text-foreground">{value}</span>
      </div>
    ))}
  </div>
  <div className="mt-4 border-b border-border-subtle pb-4">
    <div className="flex items-baseline justify-between text-xs text-muted">
      <span dir="auto">{inQuery ? labels.queryHeading : labels.embedding}</span>
      <span dir="ltr">{dimensions.toLocaleString("en-US")} dims</span>
    </div>
    <p dir="auto" className="mt-1.5 flex h-5 items-center text-sm font-medium text-foreground">
      <bdi dir="ltr">{inQuery ? query.slice(0, typed) : readoutDoc?.title}</bdi>
      {stage === 2 && typed < query.length && <span className="ms-0.5 inline-block h-3.5 w-px animate-pulse bg-accent" aria-hidden />}
    </p>
    <div className="mt-1">
      <VectorBars seed={inQuery ? 99 : readoutSeed}
        color={inQuery ? accentColor : readoutColor}
        active={barActive} />
    </div>
  </div>
  <p dir="auto" className="mt-4 text-xs text-muted">{labels.results}</p>
  <ol className="mt-3 space-y-3">
    {matches.map((m) => {
      const shown = isShown(m);
      const doc = documents[m.i]!;
      return (
        <li key={m.i}>
          <div className="flex items-center gap-2">
            <SourceMark name={doc.source?.name} />
            <span dir="auto" className={`flex-1 truncate rounded px-1 text-sm font-medium transition-colors duration-300 ${shown ? "text-foreground" : "bg-surface-muted text-transparent"}`}>
              <bdi dir="ltr">{doc.title}</bdi>
            </span>
            <span dir="ltr" className={`text-xs font-medium text-secondary transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`}>
              {m.score.toFixed(2)}
            </span>
          </div>
          <div className="mt-1.5 h-[3px] overflow-hidden rounded-full bg-surface-muted">
            <div className="h-full rounded-full transition-all duration-700"
              style={{ width: shown ? `${m.score * 100}%` : "0%", background: accentColor }} />
          </div>
        </li>
      );
    })}
  </ol>
</div>
  );
}
