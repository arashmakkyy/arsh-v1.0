import { motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Lane } from "./use-orchestrator";

interface Point {
  x: number;
  y: number;
}
interface Geometry {
  width: number;
  height: number;
  trunk: string;
  mergeTrunk: string;
  branches: { id: string; d: string; port: Point; mergeD: string; mergePort: Point }[];
}

const empty: Geometry = { width: 0, height: 0, trunk: "", mergeTrunk: "", branches: [] };

export function Wires({
  containerRef,
  leadRef,
  summaryRef,
  lanes,
  openId,
  reduced,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
  leadRef: React.RefObject<HTMLSpanElement | null>;
  summaryRef: React.RefObject<HTMLSpanElement | null>;
  lanes: Lane[];
  openId: string | null;
  reduced: boolean;
}) {
  const [geo, setGeo] = useState<Geometry>(empty);
  const [pulses, setPulses] = useState<
    { key: number; from: Point; to: Point }[]
  >([]);
  const prevStatus = useRef<Record<string, string>>({});
  const pulseKey = useRef(0);

  useLayoutEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      const lead = leadRef.current;
      const summary = summaryRef.current;
      if (!container || !lead || !summary) return;
      const base = container.getBoundingClientRect();
      const rel = (r: DOMRect) => ({
        x: r.x - base.x,
        y: r.y - base.y,
        w: r.width,
        h: r.height,
        cx: r.x - base.x + r.width / 2,
        cy: r.y - base.y + r.height / 2,
      });
      const leadR = rel(lead.getBoundingClientRect());
      const summaryR = rel(summary.getBoundingClientRect());
      const laneEls = lanes
        .map((lane) =>
          container.querySelector<HTMLElement>(`[data-lane="${lane.subtask.id}"]`),
        )
        .filter(Boolean) as HTMLElement[];
      if (!laneEls.length) return;
      const rects = laneEls.map((el) => rel(el.getBoundingClientRect()));
      const first = rects[0];
      const second = rects[1];
      if (!first) return;
      const wide = !!second && Math.abs(first.y - second.y) < 4;
      const trunkX = leadR.cx;
      let trunk = "";
      let mergeTrunk = "";
      const branches: Geometry["branches"] = [];
      if (wide) {
        const busY = first.y - 20;
        const mergeY = first.y + first.h + 20;
        const lastCx = (rects[rects.length - 1] ?? first).cx;
        trunk = `M ${trunkX} ${leadR.cy + 10} V ${busY} H ${lastCx}`;
        mergeTrunk = `M ${lastCx} ${mergeY} H ${trunkX} V ${summaryR.cy}`;
        rects.forEach((r, i) => {
          branches.push({
            id: lanes[i]?.subtask.id ?? `${i}`,
            d: `M ${r.cx} ${busY} V ${r.y}`,
            port: { x: r.cx, y: r.y },
            mergeD: `M ${r.cx} ${r.y + r.h} V ${mergeY}`,
            mergePort: { x: r.cx, y: r.y + r.h },
          });
        });
      } else {
        trunk = `M ${trunkX} ${leadR.cy + 10} V ${summaryR.cy}`;
        const rtl = getComputedStyle(container).direction === "rtl";
        rects.forEach((r, i) => {
          const edgeX = rtl ? r.x + r.w : r.x;
          const y = r.y + 20;
          branches.push({
            id: lanes[i]?.subtask.id ?? `${i}`,
            d: `M ${trunkX} ${y} H ${edgeX}`,
            port: { x: edgeX, y },
            mergeD: "",
            mergePort: { x: edgeX, y },
          });
        });
      }
      setGeo((prev) => {
        const next = { width: base.width, height: base.height, trunk, mergeTrunk, branches };
        return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
      });
    };
    measure();
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    container
      .querySelectorAll("[data-lane]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [containerRef, leadRef, summaryRef, lanes, openId]);

  useEffect(() => {
    if (reduced) return;
    for (const lane of lanes) {
      const prev = prevStatus.current[lane.subtask.id];
      const branch = geo.branches.find((b) => b.id === lane.subtask.id);
      if (branch && prev && prev !== lane.status) {
        if (lane.status === "starting")
          setPulses((p) => [
            ...p,
            {
              key: ++pulseKey.current,
              from: { x: branch.port.x, y: branch.port.y - 20 },
              to: branch.port,
            },
          ]);
        if (lane.status === "returned" && branch.mergeD)
          setPulses((p) => [
            ...p,
            {
              key: ++pulseKey.current,
              from: branch.mergePort,
              to: { x: branch.mergePort.x, y: branch.mergePort.y + 20 },
            },
          ]);
      }
      prevStatus.current[lane.subtask.id] = lane.status;
    }
  }, [lanes, geo.branches, reduced]);

  const stroke = "color-mix(in oklab, var(--foreground) 16%, transparent)";
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox={`0 0 ${geo.width} ${geo.height}`}
      preserveAspectRatio="none"
    >
      <path d={geo.trunk} fill="none" stroke={stroke} strokeWidth={1} />
      <path d={geo.mergeTrunk} fill="none" stroke={stroke} strokeWidth={1} />
      {geo.branches.map((branch) => {
        const lane = lanes.find((l) => l.subtask.id === branch.id);
        const active =
          lane && !["waiting", "planned", "queued"].includes(lane.status);
        const returned = lane?.status === "returned";
        return (
          <g key={branch.id}>
            <path
              d={branch.d}
              fill="none"
              stroke={active ? "var(--accent)" : stroke}
              strokeWidth={1}
              strokeDasharray={active ? undefined : "3 3"}
            />
            {branch.mergeD && (
              <path
                d={branch.mergeD}
                fill="none"
                stroke={returned ? "var(--accent)" : stroke}
                strokeWidth={1}
                strokeDasharray={returned ? undefined : "3 3"}
              />
            )}
            <circle
              cx={branch.port.x}
              cy={branch.port.y}
              r={3.5}
              fill={active ? "var(--accent)" : "var(--surface)"}
              stroke={active ? "var(--accent)" : stroke}
            />
            {branch.mergeD && (
              <circle
                cx={branch.mergePort.x}
                cy={branch.mergePort.y}
                r={3.5}
                fill={returned ? "var(--accent)" : "var(--surface)"}
                stroke={returned ? "var(--accent)" : stroke}
              />
            )}
          </g>
        );
      })}
      {pulses.map((pulse) => (
        <motion.circle
          key={pulse.key}
          r={3}
          fill="var(--accent)"
          initial={{ cx: pulse.from.x, cy: pulse.from.y, opacity: 1 }}
          animate={{ cx: pulse.to.x, cy: pulse.to.y, opacity: 0.9 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          onAnimationComplete={() =>
            setPulses((p) => p.filter((x) => x.key !== pulse.key))
          }
        />
      ))}
    </svg>
  );
}
