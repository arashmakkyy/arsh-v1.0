import { NarrowStage } from "./stage-narrow";
import {
  Chip,
  ExpertTile,
  FIRST,
  SECOND,
  choiceColor,
  clamp01,
  ease,
  type StageProps,
} from "./parts";

export function Stage(props: StageProps) {
  const { experts, route, previous, loads, capacity, phase, frozen, landed, narrow, width, rtl } = props;
  if (narrow) return <NarrowStage {...props} />;
  const n = experts.length;
  const lit = landed || phase >= 0.68;
  // Router still shows the previous token's scores until this token's
  // packet arrives; bars are grey while scoring, colored once dispatched.
  const scored = landed || phase >= 0.3 || !previous ? route : previous;
  const grow = landed || scored !== route ? 1 : ease(clamp01((phase - 0.3) / 0.2));
  const dispatched = landed || phase >= 0.5;
  const W = Math.max(width, 280);
  const mx = (x: number) => (rtl ? W - x : x);
  const mrect = (x: number, w: number) => (rtl ? W - x - w : x);
  const stageH = 22 + n * 48 + 16;
  const midY = 22 + (n * 48 + 16) / 2;
  const inputCx = W * 0.1;
  const routerX = W * 0.195;
  const routerW = Math.min(170, Math.max(124, W * 0.219));
  const expertsX = W * 0.507;
  const expertsW = Math.min(200, Math.max(150, W * 0.261));
  const jointX = expertsX + expertsW + W * 0.07;
  const outputX = W * 0.88;
  const rowY = (i: number) => 54 + i * 48;
  const packet = (from: [number, number], to: [number, number], t0: number, t1: number, color: string, key: string) => {
    if (frozen) return null;
    const t = clamp01((phase - t0) / (t1 - t0));
    if (t <= 0 || t >= 1) return null;
    const e = ease(t);
    const x = from[0] + (to[0] - from[0]) * e;
    const y = from[1] + (to[1] - from[1]) * e;
    const back = ease(clamp01(t - 0.18));
    return (
      <g key={key} aria-hidden>
        <line
          x1={mx(from[0] + (to[0] - from[0]) * back)}
          y1={from[1] + (to[1] - from[1]) * back}
          x2={mx(x)}
          y2={y}
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          opacity={0.3}
        />
        <circle cx={mx(x)} cy={y} r={3.5} fill={color} />
      </g>
    );
  };

  return (
    <div className="relative" style={{ height: stageH }} role="group" aria-label="Routing stage">
      <svg className="absolute inset-0" width={W} height={stageH} aria-hidden>
        <line x1={mx(inputCx + 16)} y1={midY} x2={mx(routerX)} y2={midY} stroke="var(--border-subtle)" />
        {experts.map((expert, i) => {
          const color = lit ? choiceColor(route, i) : null;
          const dropped = lit && route.dropped.includes(i);
          return (
            <g key={expert.name}>
              <line
                x1={mx(routerX + routerW)}
                y1={rowY(i)}
                x2={mx(expertsX)}
                y2={rowY(i)}
                stroke={dropped ? "var(--warning)" : (color ?? "var(--border-subtle)")}
                strokeWidth={color ? 1.5 : 1}
                strokeDasharray={dropped ? "3 3" : undefined}
                className="transition-colors duration-300"
              />
              <path
                d={`M ${mx(expertsX + expertsW)} ${rowY(i)} C ${mx(jointX - 18)} ${rowY(i)}, ${mx(jointX - 18)} ${midY}, ${mx(jointX)} ${midY}`}
                fill="none"
                stroke={color ?? "var(--border-subtle)"}
                strokeWidth={color ? 1.5 : 1}
                className="transition-colors duration-300"
              />
            </g>
          );
        })}
        <circle cx={mx(jointX)} cy={midY} r={2.5} fill="var(--surface)" stroke="var(--border-strong)" />
        <line x1={mx(jointX)} y1={midY} x2={mx(outputX)} y2={midY} stroke="var(--border-subtle)" />
        {packet([inputCx + 16, midY], [routerX, midY], 0.08, 0.28, "var(--text-muted)", "in")}
        {route.active.map((expert, rank) =>
          packet(
            [routerX + routerW, rowY(expert)],
            [expertsX, rowY(expert)],
            0.5,
            0.7,
            rank === 0 ? FIRST : SECOND,
            `to-${expert}`,
          ),
        )}
        {route.active.map((expert, rank) =>
          packet(
            [expertsX + expertsW, rowY(expert)],
            [jointX, midY],
            0.78,
            0.92,
            rank === 0 ? FIRST : SECOND,
            `from-${expert}`,
          ),
        )}
        {packet([jointX, midY], [outputX, midY], 0.9, 0.99, FIRST, "out")}
      </svg>
      {(
        [
          ["Input", inputCx],
          ["Router", routerX + routerW / 2],
          ["Experts", expertsX + expertsW / 2],
          ["Output", outputX + 24],
        ] as const
      ).map(([text, cx]) => (
        <span
          key={text}
          className="absolute top-[5px] -translate-x-1/2 text-xs text-muted"
          style={{ left: mx(cx) }}
          aria-hidden
        >
          {text}
        </span>
      ))}
      <div
        className="absolute rounded-[14px] border border-border-subtle bg-surface-muted"
        style={{ left: mrect(routerX, routerW), top: 22, width: routerW, height: n * 48 + 16 }}
        aria-hidden
      >
        {experts.map((expert, i) => {
          const score = scored.scores[i] ?? 0;
          const rank = scored.experts.indexOf(i);
          const color = !dispatched ? null : rank === 0 ? FIRST : rank === 1 ? SECOND : null;
          return (
            <span
              key={expert.name}
              className="absolute inset-x-3 flex items-center gap-1.5"
              style={{ top: 24 + i * 48, height: 16 }}
            >
              <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-foreground/7">
                <span
                  className="absolute inset-y-0 start-0 rounded-full transition-all duration-300"
                  style={{
                    width: `${score * grow * 100}%`,
                    background: color ?? "color-mix(in oklab, var(--text-muted) 55%, transparent)",
                  }}
                />
              </span>
              <span
                className={`w-[30px] text-end text-xs tabular-nums ${color ? "font-medium text-foreground" : "text-muted"}`}
              >
                {Math.floor(score * 100)}%
              </span>
            </span>
          );
        })}
      </div>
      {experts.map((expert, i) => (
        <ExpertTile
          key={expert.name}
          expert={expert}
          i={i}
          style={{ left: mrect(expertsX, expertsW), top: 32 + i * 48, width: expertsW, height: 44 }}
          narrowTile={false}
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
      ))}
      <div
        className="absolute flex -translate-x-1/2 items-center"
        style={{ left: mx(inputCx), top: midY - 14, opacity: frozen ? 1 : clamp01(phase / 0.1) }}
      >
        <Chip text={route.token} muted />
      </div>
      <div className="absolute flex items-center" style={{ left: mrect(outputX, 84), top: midY - 14 }}>
        {previous ? (
          <Chip text={previous.token} dots={previous.active.map((e) => choiceColor(previous, e))} />
        ) : (
          <span className="h-7" aria-hidden />
        )}
      </div>
    </div>
  );
}
