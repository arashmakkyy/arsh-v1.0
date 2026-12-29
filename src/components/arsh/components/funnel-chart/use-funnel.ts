import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { layerTargets, type FunnelModel } from "./funnel-math";
import { drawFlow, layerValues,
  makeAnim, makeLayerState,
  retargetLayer, Spring,
  stepLayer,
  type Anim,
} from "./engine";
import { paintFunnel, type PaintRefs } from "./paint";
export interface FunnelGeometry { width: number;
  vertical: boolean;
  length: number;
  step: number;
  center: number;
  usable: number;
  plotW: number;
  plotH: number;
  headerH: number;
  bandAreaW: number;
}
/**
 * Spring engine + imperative paint loop. Band paths, glow clip, column
 * highlight, tooltip, rolling headings and flow dots are all written
 * directly to the DOM; React never re-renders during a morph.
 */
export function useFunnel(opts: { model: FunnelModel;
  active: number | null;
  flow: boolean;
  reduced: boolean | null;
  formatValue?: (value: number) => string;
  geo: FunnelGeometry;
  onWidth: (width: number) => void;
}) { const { model, active, flow, reduced, formatValue, geo, onWidth } = opts;
  const figureRef = useRef<HTMLElement | null>(null);
  const [rtl, setRtl] = useState(false);
  const [tipStage, setTipStage] = useState(0);
  const anim = useRef<Anim | null>(null);
  if (!anim.current) anim.current = makeAnim();
  const layerRefs = useRef<Array<SVGPathElement | null>>([]);
  const glowRefs = useRef<Array<SVGPathElement | null>>([]);
  const glowGroupRef = useRef<SVGGElement | null>(null);
  const clipRectRef = useRef<SVGRectElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const columnRef = useRef<HTMLDivElement | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const valueRefs = useRef<Array<HTMLElement | null>>([]);
  const rateRefs = useRef<Array<HTMLElement | null>>([]);
  const dropRefs = useRef<Array<HTMLElement | null>>([]);
  const stateRef = useRef({ model, active, flow, reduced, formatValue, geo });
  stateRef.current = { model, active, flow, reduced, formatValue, geo };
  const refs: PaintRefs = { layerRefs, glowRefs,
    glowGroupRef, clipRectRef,
    columnRef, tipRef,
    valueRefs, rateRefs,
    dropRefs,
  };
  const paint = useCallback(() => { const a = anim.current;
    if (a) paintFunnel(a, refs, stateRef.current);
    // refs object identity is stable enough: every entry is a ref object.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const kick = useCallback(() => { const a = anim.current;
    if (!a || a.raf) return;
    a.last = performance.now();
    const tick = (now: number) => { const dt = Math.min(0.033, Math.max(0.001, (now - a.last) / 1000));
      a.last = now;
      const s = stateRef.current;
      const g = s.geo;
      let moving = false;
      if (a.grow.step(dt, 90, 20)) moving = true;
      for (const layer of a.layers) if (stepLayer(layer, dt)) moving = true;
      for (const spring of a.shown) if (spring.step(dt, 150, 26)) moving = true;
      for (const spring of [a.column, a.tipX, a.tipY]) { if (spring.step(dt, 320, 32)) moving = true;
      }
      for (const spring of [a.columnOpacity, a.tipOpacity]) { if (spring.step(dt, 200, 28)) moving = true;
      }
      paint();
      let flowing = false;
      const canvas = canvasRef.current;
      if (s.flow && !s.reduced && a.visible && canvas && !document.hidden) { const ctx = canvas.getContext("2d");
        if (ctx) { const dpr = Math.min(2, window.devicePixelRatio || 1);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const ink = figureRef.current
            ? getComputedStyle(figureRef.current).color
            : "currentColor";
          const iso = s.model.isolated;
          const firstLayer = iso >= 0 ? a.layers[iso] : a.layers[0];
          const lastLayer = iso >= 0 ? a.layers[iso] : a.layers[a.layers.length - 1];
          flowing = drawFlow(
            ctx,
            a.flow,
            { length: g.length,
              step: g.step,
              center: g.center,
              vertical: g.vertical,
              bandStart: firstLayer ? layerValues(firstLayer.start) : [],
              bandEnd: lastLayer ? layerValues(lastLayer.end) : [],
              shown: s.model.shown,
              grow: a.grow.value,
            },
            dt, ink,
            now / 1000,
          );
        }
      }
      if (moving || flowing || (s.flow && !s.reduced && a.visible)) { a.raf = requestAnimationFrame(tick);
      } else { a.raf = 0;
      }
    };
    a.raf = requestAnimationFrame(tick);
  }, [paint]);
  useLayoutEffect(() => { const figure = figureRef.current;
    if (!figure) return;
    const measure = () => { onWidth(figure.clientWidth);
      setRtl(getComputedStyle(figure).direction === "rtl");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(figure);
    return () => observer.disconnect();
  }, [onWidth]);
  useEffect(() => { const a = anim.current;
    if (!a || geo.width === 0) return;
    const targets = layerTargets(model, geo.usable);
    if (a.layers.length !== targets.length) { a.layers = targets.map((t) => makeLayerState(t, !a.grown));
    } else { targets.forEach((t, i) => { const layer = a.layers[i];
        if (layer) retargetLayer(layer, t);
      });
    }
    if (a.shown.length !== model.shown.length) { a.shown = model.shown.map((v) => new Spring(a.grown ? v : 0));
    }
    model.shown.forEach((v, i) => { if (a.shown[i]) a.shown[i].target = v;
    });
    if (reduced) { a.grow.value = 1;
      a.grow.target = 1;
      for (const layer of a.layers) { for (const spring of [...layer.start, ...layer.end, layer.mix, layer.opacity]) { spring.snap();
        }
      }
      for (const spring of a.shown) spring.snap();
    }
    paint();
    kick();
  }, [model, geo.usable, geo.width, reduced, paint, kick]);
  useEffect(() => { const a = anim.current;
    const figure = figureRef.current;
    if (!a || !figure) return;
    const observer = new IntersectionObserver(
      (entries) => { const entry = entries[0];
        if (!entry) return;
        a.visible = entry.isIntersecting;
        if (entry.isIntersecting && !a.grown) { a.grown = true;
          a.grow.target = 1;
        }
        kick();
      },
      { threshold: 0.15 },
    );
    observer.observe(figure);
    return () => observer.disconnect();
  }, [kick]);
  useEffect(() => { const a = anim.current;
    if (!a) return;
    if (active !== null) setTipStage(active);
    if (active === null) { a.columnOpacity.target = 0;
      a.tipOpacity.target = 0;
    } else { a.column.target = active * geo.step;
      a.columnOpacity.target = 1;
      a.tipOpacity.target = 1;
      const tip = tipRef.current;
      const tipW = tip?.offsetWidth ?? 190;
      const tipH = tip?.offsetHeight ?? 86;
      if (geo.vertical) { a.tipX.target = Math.max(4, Math.min(geo.width - tipW - 4, geo.bandAreaW + 8));
        a.tipY.target = Math.max(
          4,
          Math.min(geo.length - tipH - 4, active * geo.step + geo.step / 2 - tipH / 2),
        );
      } else { let x = (active + 1) * geo.step - 6;
        if (x + tipW > geo.width - 4) x = active * geo.step - tipW + 6;
        a.tipX.target = Math.max(4, x);
        a.tipY.target = Math.max(4, geo.headerH + geo.center - tipH / 2);
      }
      if (a.tipOpacity.value < 0.05) { a.tipX.value = a.tipX.target;
        a.tipY.value = a.tipY.target;
        a.column.value = a.column.target;
      }
    }
    if (reduced) { for (const spring of [a.column, a.columnOpacity, a.tipX, a.tipY, a.tipOpacity]) { spring.snap();
      }
    }
    paint();
    kick();
  }, [active, geo, reduced, paint, kick]);
  useEffect(() => { const a = anim.current;
    return () => { if (a?.raf) { cancelAnimationFrame(a.raf); a.raf = 0; }
    };
  }, []);
  return { figureRef, rtl,
    tipStage, layerRefs,
    glowRefs, glowGroupRef,
    clipRectRef, canvasRef,
    columnRef, tipRef,
    valueRefs, rateRefs,
    dropRefs,
  };
}
