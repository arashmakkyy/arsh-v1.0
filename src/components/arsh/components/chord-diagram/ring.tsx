import { arcPath, polar, ribbonPath, type ChordLayout } from "./geometry";
import type { ChordGroup } from "./types";

export function ChordRing(props: {
  groups: ChordGroup[];
  displayed: ChordLayout;
  pairs: Array<[number, number]>;
  ring: number;
  reveal: number;
  activeIndex: number;
  pair: [number, number] | null;
  colorOf: (group: ChordGroup, index: number) => string;
  winnerOf: (i: number, j: number) => number;
  onPair: (pair: [number, number]) => void;
  onGroup: (index: number) => void;
  onToggle: (index: number) => void;
}) {
  const { groups, displayed, ring } = props;
  const k = ring / 380;
  const c = ring / 2;
  const isolating = props.activeIndex >= 0 || props.pair !== null;
  const isMember = (i: number) =>
    props.activeIndex === i ||
    (props.pair !== null && (props.pair[0] === i || props.pair[1] === i));
  return (
    <svg width={ring} height={ring} viewBox={`0 0 ${ring} ${ring}`} aria-hidden="true">
      <circle
        cx={c}
        cy={c}
        r={150 * k}
        fill="none"
        strokeWidth={12 * k}
        style={{ stroke: "color-mix(in oklab, var(--foreground) 3%, transparent)" }}
      />
      <g>
        {props.pairs.map(([i, j]) => {
          const inPair = props.pair !== null && props.pair[0] === i && props.pair[1] === j;
          const involved = inPair || props.activeIndex === i || props.activeIndex === j;
          const winner = props.winnerOf(i, j);
          const alpha = inPair ? 0.85 : involved && props.activeIndex >= 0 ? 0.58 : 0.3;
          return (
            <path
              key={`${i}-${j}`}
              d={ribbonPath(c, 141 * k, displayed.subs[i]![j]!, displayed.subs[j]![i]!)}
              strokeWidth={0.75}
              className="transition-[fill,opacity] duration-200"
              style={{
                fill: `color-mix(in oklab, ${props.colorOf(groups[winner]!, winner)} ${alpha * 100}%, transparent)`,
                stroke: "var(--surface)",
                opacity: (isolating && !involved ? 0.22 : 1) * props.reveal,
                cursor: "pointer",
              }}
              onMouseEnter={() => props.onPair([i, j])}
            />
          );
        })}
      </g>
      {groups.map((group, i) => (
        <path
          key={group.id}
          d={arcPath(c, 156 * k, 144 * k, displayed.arcs[i]!)}
          className="transition-opacity duration-200"
          style={{ fill: props.colorOf(group, i), opacity: isolating && !isMember(i) ? 0.35 : 1 }}
        />
      ))}
      {groups.map((group, i) => {
        const span = displayed.arcs[i]!;
        const mid = (span.start + span.end) / 2;
        if ((span.end - span.start) * 169 * k < group.label.length * 6.5 + 8) return null;
        const midDeg = ((mid * 180) / Math.PI + 540) % 360 - 180;
        let rotate = midDeg + 90;
        if (rotate > 90) rotate -= 180;
        if (rotate < -90) rotate += 180;
        const [x, y] = polar(c, 169 * k, mid).split(" ");
        return (
          <text
            key={group.id}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            transform={`rotate(${rotate.toFixed(1)} ${x} ${y})`}
            className="text-xs font-medium transition-[fill] duration-150"
            style={{ fill: isMember(i) ? "var(--foreground)" : "var(--text-secondary)" }}
          >
            {group.label}
          </text>
        );
      })}
      {groups.map((group, i) => (
        <path
          key={`hit-${group.id}`}
          d={arcPath(c, 184 * k, 134 * k, displayed.arcs[i]!)}
          fill="transparent"
          style={{ cursor: "pointer" }}
          onMouseEnter={() => props.onGroup(i)}
          onClick={() => props.onToggle(i)}
        />
      ))}
    </svg>
  );
}
