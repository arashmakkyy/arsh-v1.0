import { useEffect, useRef, type RefObject } from "react";
import { createMeshGL } from "./gl";
import { hexToRgb, type MeshPoint } from "./types";

type Pt = Required<MeshPoint>;
interface Cur {
  x: number; y: number; spread: number;
  rgb: [number, number, number]; scale: number;
}

export interface LoopState {
  points: Pt[];
  base: string;
  grain: number;
  animate: boolean;
  selected: string | "base";
}

export function useMeshLoop(opts: {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  stageRef: RefObject<HTMLDivElement | null>;
  ellipseRef: RefObject<SVGEllipseElement | null>;
  handleRefs: RefObject<Map<string, HTMLButtonElement>>;
  stateRef: RefObject<LoopState>;
  dragRef: RefObject<string | null>;
  paused: boolean;
  speed: number;
  reduced: boolean;
  onGl: (ok: boolean) => void;
  onSize: (w: number, h: number) => void;
}) {
  const cur = useRef(new Map<string, Cur>());
  const baseCur = useRef<[number, number, number] | null>(null);
  const driftAmt = useRef(0);
  const { paused, speed, reduced } = opts;
  useEffect(() => {
    const canvas = opts.canvasRef.current!;
    const stage = opts.stageRef.current!;
    const renderer = createMeshGL(canvas);
    opts.onGl(!!renderer);
    let raf = 0;
    let last = performance.now();
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
    });
    io.observe(stage);
    const ro = new ResizeObserver(() => {
      const r = stage.getBoundingClientRect();
      opts.onSize(r.width, r.height);
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
    });
    ro.observe(stage);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || document.hidden) return;
      const s = opts.stateRef.current;
      const driftOn = s.animate && !paused && !reduced && speed > 0;
      driftAmt.current +=
        ((driftOn ? 1 : 0) - driftAmt.current) * (1 - Math.exp(-dt * 2));
      const t = (now / 1000) * speed * ((Math.PI * 2) / 20);
      if (!baseCur.current) baseCur.current = hexToRgb(s.base);
      const baseTarget = hexToRgb(s.base);
      baseCur.current = baseCur.current.map(
        (v, i) => v + (baseTarget[i]! - v) * (1 - Math.exp(-dt * 6)),
      ) as [number, number, number];
      const rect = stage.getBoundingClientRect();
      const render = s.points.map((p, i) => {
        let c = cur.current.get(p.id);
        if (!c) {
          c = {
            x: p.x, y: p.y, spread: p.spread,
            rgb: hexToRgb(p.color), scale: 0,
          };
          cur.current.set(p.id, c);
        }
        const held = opts.dragRef.current === p.id;
        const amp = 0.032 * driftAmt.current * (held ? 0 : 1);
        const tx = p.x + Math.sin(t * (1 + (i % 3)) + i * 1.7) * amp;
        const ty =
          p.y + Math.cos(t * (1 + ((i + 1) % 3)) + i * 2.3) * amp * 0.8;
        const k = reduced ? 1 : 1 - Math.exp(-dt * (held ? 30 : 7));
        c.x += (tx - c.x) * k;
        c.y += (ty - c.y) * k;
        c.spread +=
          (p.spread * (1 + Math.sin(t * 2 + i) * 0.03 * driftAmt.current) -
            c.spread) * k;
        const rgb = hexToRgb(p.color);
        c.rgb = c.rgb.map(
          (v, j) =>
            v + (rgb[j]! - v) * (reduced ? 1 : 1 - Math.exp(-dt * 6)),
        ) as [number, number, number];
        c.scale += (1 - c.scale) * (reduced ? 1 : 1 - Math.exp(-dt * 8));
        const el = opts.handleRefs.current.get(p.id);
        if (el)
          el.style.transform = `translate(${c.x * rect.width - 22}px, ${c.y * rect.height - 22}px)`;
        if (s.selected === p.id && opts.ellipseRef.current) {
          const e = opts.ellipseRef.current;
          e.setAttribute("cx", `${c.x * 100}%`);
          e.setAttribute("cy", `${c.y * 100}%`);
          e.setAttribute("rx", `${c.spread * 53.3}%`);
          e.setAttribute("ry", `${c.spread * 53.3}%`);
        }
        return { x: c.x, y: c.y, spread: c.spread, rgb: c.rgb, scale: c.scale };
      });
      renderer?.draw(render, baseCur.current, s.grain);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      renderer?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, speed, reduced]);
}
