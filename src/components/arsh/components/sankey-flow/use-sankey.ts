import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  computeLayout,
  type Layout,
  type LinkGeom,
  type NodeGeom,
} from "./layout";
import { traceFlow, type Focus, type Trace } from "./trace";
import type { SankeyLink, SankeyNode } from "./types";

export interface Geom {
  nodes: Map<string, NodeGeom>;
  links: Map<string, LinkGeom>;
}

const snapshot = (layout: Layout): Geom => ({
  nodes: new Map(layout.nodes.map((n) => [n.id, { ...n }])),
  links: new Map(layout.links.map((l) => [l.key, { ...l }])),
});

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function blend(from: Geom, to: Layout, t: number): Geom {
  const nodes = new Map<string, NodeGeom>();
  for (const n of to.nodes) {
    const f = from.nodes.get(n.id) ?? {
      ...n,
      cross: n.cross + n.size / 2,
      size: 0,
    };
    nodes.set(n.id, {
      ...n,
      main: lerp(f.main, n.main, t),
      cross: lerp(f.cross, n.cross, t),
      size: Math.max(0, lerp(f.size, n.size, t)),
    });
  }
  const links = new Map<string, LinkGeom>();
  for (const l of to.links) {
    const f = from.links.get(l.key) ?? {
      ...l,
      s0: l.s0 + l.thick / 2,
      t0: l.t0 + l.thick / 2,
      thick: 0,
    };
    links.set(l.key, {
      ...l,
      sMain: lerp(f.sMain, l.sMain, t),
      tMain: lerp(f.tMain, l.tMain, t),
      s0: lerp(f.s0, l.s0, t),
      t0: lerp(f.t0, l.t0, t),
      thick: Math.max(0, lerp(f.thick, l.thick, t)),
    });
  }
  return { nodes, links };
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function useSankey(
  nodes: SankeyNode[],
  links: SankeyLink[],
  height: number,
  labelGutter: number,
  reduced: boolean,
) {
  const figureRef = useRef<HTMLElement | null>(null);
  const [width, setWidth] = useState(0);
  const [rtl, setRtl] = useState(false);
  const [visible, setVisible] = useState(false);
  const [focus, setFocus] = useState<Focus | null>(null);
  const [trace, setTrace] = useState<Trace | null>(null);
  const [pour, setPour] = useState(0);
  const pourRef = useRef(0);

  useLayoutEffect(() => {
    const figure = figureRef.current;
    if (!figure) return;
    const measure = () => {
      setWidth(figure.clientWidth);
      setRtl(getComputedStyle(figure).direction === "rtl");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(figure);
    const io = new IntersectionObserver(
      (entries) => setVisible(entries.some((e) => e.isIntersecting)),
      { threshold: 0.05 },
    );
    io.observe(figure);
    return () => {
      observer.disconnect();
      io.disconnect();
    };
  }, []);

  const upright = width > 0 && width < 420;
  const plotHeight = upright ? Math.max(480, height) : height;
  const layout = useMemo(
    () =>
      width > 0
        ? computeLayout(nodes, links, width, plotHeight, upright, labelGutter)
        : null,
    [nodes, links, width, plotHeight, upright, labelGutter],
  );

  // Morph geometry from whatever is on screen to the new layout.
  const [geom, setGeom] = useState<Geom | null>(null);
  const geomRef = useRef<Geom | null>(null);
  const firstRef = useRef(true);
  useEffect(() => {
    if (!layout) return;
    if (reduced) {
      const snap = snapshot(layout);
      geomRef.current = snap;
      setGeom(snap);
      firstRef.current = false;
      return;
    }
    const from: Geom =
      geomRef.current ??
      ({
        nodes: new Map(
          layout.nodes.map((n) => [
            n.id,
            { ...n, cross: n.cross + n.size / 2, size: 0 },
          ]),
        ),
        links: new Map(
          layout.links.map((l) => [
            l.key,
            { ...l, s0: l.s0 + l.thick / 2, t0: l.t0 + l.thick / 2, thick: 0 },
          ]),
        ),
      } satisfies Geom);
    const duration = firstRef.current ? 720 : 620;
    firstRef.current = false;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const next = blend(from, layout, easeOut(t));
      geomRef.current = next;
      setGeom(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [layout, reduced]);

  // Trace pour: spring the traced share in, drain it back out.
  useEffect(() => {
    if (focus && layout) setTrace(traceFlow(layout, focus));
    const target = focus ? 1 : 0;
    if (reduced) {
      pourRef.current = target;
      setPour(target);
      if (!focus) setTrace(null);
      return;
    }
    let raf = 0;
    const from = pourRef.current;
    const start = performance.now();
    const duration = 380;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const value = lerp(from, target, easeOut(t));
      pourRef.current = value;
      setPour(value);
      if (t < 1) raf = requestAnimationFrame(tick);
      else if (!focus) setTrace(null);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [focus, layout, reduced]);

  return {
    figureRef,
    width,
    rtl,
    visible,
    upright,
    plotHeight,
    layout,
    geom,
    focus,
    setFocus,
    trace,
    pour,
  };
}
