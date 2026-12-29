import { seriesColor } from "./colors";
import { arcPath, labelPath, type ArcState, type FlatNode } from "./geometry";

export function SunburstRing({
  nodes,
  displayed,
  diameter,
  uid,
  dimmed,
  onActive,
  onZoom,
}: {
  nodes: FlatNode[];
  displayed: Map<string, ArcState>;
  diameter: number;
  uid: string;
  dimmed: (node: FlatNode) => boolean;
  onActive: (id: string, x: number, y: number) => void;
  onZoom: (id: string) => void;
}) {
  const centre = diameter / 2;
  const pointer = (event: React.MouseEvent<SVGPathElement>) => {
    const rect = (event.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  return (
    <svg width={diameter} height={diameter} viewBox={`0 0 ${diameter} ${diameter}`} aria-hidden="true" className="block">
      <defs>
        {nodes.slice(1).map((node) => {
          const arc = displayed.get(node.node.id);
          return arc ? (
            <path key={node.node.id} id={`sb-${uid}-${node.node.id}`} d={labelPath(centre, centre, arc)} fill="none" />
          ) : null;
        })}
      </defs>
      {nodes.slice(1).map((node) => {
        const arc = displayed.get(node.node.id);
        if (!arc || arc.opacity <= 0.01) return null;
        return (
          <path
            key={node.node.id}
            d={arcPath(centre, centre, arc)}
            fill={seriesColor(node.topIndex, Math.max(0, node.depth - 1))}
            stroke="var(--surface)"
            strokeWidth={1.5}
            opacity={arc.opacity * (dimmed(node) ? 0.35 : 1)}
            className="cursor-pointer transition-opacity duration-200"
            onMouseEnter={(event) => {
              const p = pointer(event);
              onActive(node.node.id, p.x, p.y);
            }}
            onMouseMove={(event) => {
              const p = pointer(event);
              onActive(node.node.id, p.x, p.y);
            }}
            onClick={() => onZoom(node.node.id)}
          />
        );
      })}
      {nodes.slice(1).map((node) => {
        const arc = displayed.get(node.node.id);
        if (!arc || arc.opacity <= 0.01) return null;
        const midR = (arc.inner + arc.outer) / 2;
        const arcLength = Math.abs(arc.end - arc.start) * midR;
        const fits = arcLength > node.node.label.length * 5.2 + 18 && arc.outer - arc.inner > 24;
        return (
          <text
            key={node.node.id}
            fontSize={11}
            fontWeight={500}
            letterSpacing={-0.07}
            fill="var(--foreground)"
            stroke="var(--surface)"
            strokeWidth={3}
            style={{ paintOrder: "stroke" }}
            opacity={fits && !dimmed(node) ? arc.opacity : 0}
            className="pointer-events-none transition-opacity duration-200"
          >
            <textPath href={`#sb-${uid}-${node.node.id}`} startOffset="50%" textAnchor="middle" dominantBaseline="middle">
              {node.node.label}
            </textPath>
          </text>
        );
      })}
    </svg>
  );
}
