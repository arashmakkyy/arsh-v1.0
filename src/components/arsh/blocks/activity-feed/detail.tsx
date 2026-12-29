import type { ActivityDetail, ActivityFeedLabels } from "./types";
import { cn } from "./cn";
import { scenePhotos } from "./scenes";

/** Sample catalog photograph thumbnail. */
function Scene({ scene }: { scene: number }) {
  const photo = scenePhotos[scene % scenePhotos.length]!;
  return (
    <img
      src={photo.src}
      alt={photo.alt}
      width={84}
      height={84}
      draggable={false}
      className="size-[84px] shrink-0 self-start rounded-[10px] object-cover"
    />
  );
}

export function Detail({ detail, labels }: { detail: ActivityDetail; labels: ActivityFeedLabels }) {
  if (detail.kind === "comment") {
    return <p className="text-[13px] leading-[19px] text-secondary"><bdi dir="auto">{detail.text}</bdi></p>;
  }
  if (detail.kind === "photos") {
    return (
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {detail.scenes.map((s, i) => <Scene key={i} scene={s} />)}
      </div>
    );
  }
  if (detail.kind === "deploy") {
    const rows: Array<[string, React.ReactNode]> = [
      [labels.status, <span key="s" className={cn("inline-flex h-[22px] items-center rounded-full px-2 text-xs font-medium", detail.failed ? "bg-[color-mix(in_oklab,var(--danger)_10%,transparent)] text-danger" : "bg-[color-mix(in_oklab,var(--success)_10%,transparent)] text-success")}>{detail.status}</span>],
      [labels.commit, <span key="c" className="font-mono text-xs"><bdi dir="ltr">{detail.commit}</bdi></span>],
      [labels.buildTime, <span key="b" className="text-[13px]"><bdi dir="ltr">{detail.buildTime}</bdi></span>],
    ];
    return (
      <dl className="rounded-xl bg-surface-muted px-4 py-3">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center gap-4 py-[3px]">
            <dt className="w-[72px] shrink-0 text-[13px] text-muted">{k}</dt>
            <dd className="min-w-0 text-foreground">{v}</dd>
          </div>
        ))}
      </dl>
    );
  }
  const added = detail.lines.filter(l => l.sign === "+").length;
  const removed = detail.lines.filter(l => l.sign === "-").length;
  return (
    <div className="overflow-hidden rounded-xl border border-border-subtle">
      <div className="flex items-center justify-between gap-3 bg-surface px-3.5 py-2">
        <span className="truncate font-mono text-xs text-secondary"><bdi dir="ltr">{detail.file}</bdi></span>
        <span className="shrink-0 font-mono text-xs"><span className="text-success">+{added}</span>{" "}<span className="text-danger">−{removed}</span></span>
      </div>
      <div className="overflow-x-auto bg-surface-muted/60 py-1.5 font-mono text-[12.5px] leading-[21px]" dir="ltr">
        {detail.lines.map((l, i) => (
          <div key={i} className={cn("flex whitespace-pre px-3.5", l.sign === "+" && "bg-[color-mix(in_oklab,var(--success)_13%,transparent)]", l.sign === "-" && "bg-[color-mix(in_oklab,var(--danger)_11%,transparent)]")}>
            <span className={cn("w-4 shrink-0 select-none", l.sign === "+" ? "text-success" : l.sign === "-" ? "text-danger" : "text-muted")}>{l.sign === " " ? "" : l.sign === "-" ? "−" : "+"}</span>
            <span className="text-foreground">{l.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
