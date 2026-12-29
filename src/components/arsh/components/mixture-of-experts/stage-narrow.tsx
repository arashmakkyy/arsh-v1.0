import { Chip, ExpertTile, FIRST, SECOND, choiceColor, clamp01, ease, type StageProps } from "./parts";

export function NarrowStage(props: StageProps) {
  const { experts, route, previous, loads, capacity, phase, landed, width, rtl } = props;
  const n = experts.length;
  const scored = landed || phase >= 0.3 || !previous ? route : previous;
  const grow = landed || scored !== route ? 1 : ease(clamp01((phase - 0.3) / 0.2));
  const dispatched = landed || phase >= 0.5;
  const lit = landed || phase >= 0.68;
  const W = Math.max(width, 280);
  const mx = (x: number) => (rtl ? W - x : x);
  const mrect = (x: number, w: number) => (rtl ? W - x - w : x);
    const stageH = 342;
    const cols = Math.ceil(n / 2);
    const colW = W / cols;
    const tileW = Math.min(72, colW - 10);
    const tilePos = (i: number) => {
      const col = Math.floor(i / 2);
      const row = i % 2;
      return { x: col * colW + (colW - tileW) / 2, y: 152 + row * 72, cx: col * colW + colW / 2 };
    };
    const joint = { x: W / 2, y: 296 };
    return (
      <div className="relative" style={{ height: stageH }} role="group" aria-label="Routing stage">
        <svg className="absolute inset-0" width={W} height={stageH} aria-hidden>
          {experts.map((expert, i) => {
            const p = tilePos(i);
            const color = lit ? choiceColor(route, i) : null;
            return (
              <path
                key={expert.name}
                d={`M ${mx(p.cx)} ${p.y + 64} C ${mx(p.cx)} ${joint.y - 18}, ${mx(joint.x)} ${joint.y - 18}, ${mx(joint.x)} ${joint.y}`}
                fill="none"
                stroke={color ?? "var(--border-subtle)"}
                strokeWidth={color ? 1.5 : 1}
                className="transition-colors duration-300"
              />
            );
          })}
          <circle cx={mx(joint.x)} cy={joint.y} r={2.5} fill="var(--surface)" stroke="var(--border-strong)" />
          <line x1={mx(joint.x)} y1={joint.y} x2={mx(joint.x)} y2={314} stroke="var(--border-subtle)" />
        </svg>
        <span className="absolute start-0 top-2 text-xs text-muted">Input</span>
        <span className="absolute start-0 top-[322px] text-xs text-muted">Output</span>
        <div className="absolute inset-x-0 top-0 flex justify-center">
          <Chip text={route.token} muted />
        </div>
        <div
          className="absolute inset-x-0 top-[50px] flex h-[92px] rounded-[14px] border border-border-subtle bg-surface-muted px-2 pt-2"
          aria-hidden
        >
          {experts.map((expert, i) => {
            const score = scored.scores[i] ?? 0;
            const rank = scored.experts.indexOf(i);
          const color = !dispatched ? null : rank === 0 ? FIRST : rank === 1 ? SECOND : null;
            return (
              <span key={expert.name} className="flex flex-1 flex-col items-center gap-1.5">
                <span className={`text-xs tabular-nums ${color ? "font-medium text-foreground" : "text-muted"}`}>
                  {Math.floor(score * 100)}%
                </span>
                <span className="relative h-11 w-1 overflow-hidden rounded-full bg-foreground/7">
                  <span
                    className="absolute bottom-0 start-0 w-full rounded-full transition-all duration-300"
                    style={{
                      height: `${score * grow * 100}%`,
                      background: color ?? "color-mix(in oklab, var(--text-muted) 55%, transparent)",
                    }}
                  />
                </span>
              </span>
            );
          })}
        </div>
        {experts.map((expert, i) => {
          const p = tilePos(i);
          return (
            <ExpertTile
              key={expert.name}
              expert={expert}
              i={i}
              style={{ left: mrect(p.x, tileW), top: p.y, width: tileW, height: 64 }}
              narrowTile
              route={route}
              loads={loads}
              capacity={capacity}
              lit={lit}
              tabbable={props.expertTab === i}
              onHover={props.onExpertHover}
              onFocus={props.onExpertFocus}
              onKey={props.onExpertKey}
              onPress={props.onExpertPress}
            />
          );
        })}
        <div className="absolute inset-x-0 top-[314px] flex justify-center">
          {previous ? (
            <Chip text={previous.token} dots={previous.active.map((e) => choiceColor(previous, e))} />
          ) : (
            <span className="h-7" aria-hidden />
          )}
        </div>
      </div>
    );
}
