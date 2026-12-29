import {
  SLOT_COLORS,
  SLOT_FILL_OPACITY,
  labelAnchor,
  labelKind,
  polygonPath,
  type Point,
  type WebLayout,
} from "./geometry";
import type { RadarAxis, RadarSeries } from "./types";

interface WebProps {
  axes: RadarAxis[];
  series: RadarSeries[];
  rings: number;
  layout: WebLayout;
  dirs: Point[];
  activeIndex: number | null;
  focusSlot: number | null;
  pathRefs: React.RefObject<(SVGPathElement | null)[]>;
  markerRefs: React.RefObject<(SVGCircleElement | null)[]>;
}

export function RadarWeb({
  axes,
  series,
  rings,
  layout,
  dirs,
  activeIndex,
  focusSlot,
  pathRefs,
  markerRefs,
}: WebProps) {
  const dimmed = (slot: number) =>
    focusSlot !== null && focusSlot !== slot ? 0.22 : 1;
  return (
    <>
      <svg
        aria-hidden="true"
        focusable="false"
        width={layout.width}
        height={layout.height}
        className="absolute inset-0"
      >
        <g>
          {Array.from({ length: rings }, (_, ring) => (
            <path
              key={ring}
              d={polygonPath(
                dirs.map((dir) => ({
                  x: layout.center.x + dir.x * layout.radius * ((ring + 1) / rings),
                  y: layout.center.y + dir.y * layout.radius * ((ring + 1) / rings),
                })),
              )}
              fill="none"
              stroke="var(--border)"
              strokeWidth={1}
            />
          ))}
          {dirs.map((dir, i) => (
            <line
              key={axes[i]?.key ?? i}
              x1={layout.center.x}
              y1={layout.center.y}
              x2={layout.center.x + dir.x * layout.radius}
              y2={layout.center.y + dir.y * layout.radius}
              stroke={
                i === activeIndex
                  ? "color-mix(in oklab, var(--foreground) 45%, transparent)"
                  : "var(--border)"
              }
              strokeWidth={1}
              className="transition-[stroke] duration-150"
            />
          ))}
        </g>
        {[0, 1, 2].map((slot) => (
          <path
            key={slot}
            ref={(el) => {
              pathRefs.current[slot] = el;
            }}
            fill={SLOT_COLORS[slot]}
            fillOpacity={SLOT_FILL_OPACITY[slot]}
            stroke={SLOT_COLORS[slot]}
            strokeWidth={2}
            strokeLinejoin="round"
            style={{ opacity: dimmed(slot), transition: "opacity 200ms ease" }}
          />
        ))}
        {[0, 1, 2].map((slot) =>
          series[slot] ? (
            <circle
              key={slot}
              ref={(el) => {
                markerRefs.current[slot] = el;
              }}
              r={4.5}
              cx={0}
              cy={0}
              fill={SLOT_COLORS[slot]}
              stroke="var(--surface)"
              strokeWidth={2}
              style={{
                transform: "scale(0)",
                transformOrigin: "50% 50%",
                transformBox: "fill-box",
                opacity: dimmed(slot),
              }}
            />
          ) : null,
        )}
      </svg>
      {axes.map((axis, i) => {
        const dir = dirs[i] ?? { x: 0, y: -1 };
        const anchor = labelAnchor(layout, dir);
        const kind = labelKind(dir);
        const isActive = i === activeIndex;
        return (
          <span
            key={axis.key}
            aria-hidden="true"
            className={`absolute text-xs leading-[15px] transition-[color,opacity] duration-150 ${
              isActive
                ? "text-foreground opacity-100"
                : activeIndex !== null
                  ? "text-secondary opacity-55"
                  : "text-secondary"
            } ${kind === "end" ? "text-end" : kind === "center" ? "text-center" : ""}`}
            style={{
              left: anchor.x,
              top: anchor.y,
              maxWidth: kind === "center" ? 120 : layout.ring < 64 ? 54 : 72,
              translate:
                kind === "center"
                  ? dir.y < 0
                    ? "-50% -100%"
                    : "-50% 0"
                  : kind === "start"
                    ? "0 -50%"
                    : "-100% -50%",
            }}
          >
            <bdi dir="auto">{axis.label}</bdi>
          </span>
        );
      })}
    </>
  );
}
