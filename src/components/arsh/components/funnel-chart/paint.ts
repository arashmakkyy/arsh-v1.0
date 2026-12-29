import type { MutableRefObject } from "react";
import {
  bandFill,
  formatCompact,
  formatPct,
  layerPath,
  segColor,
  type FunnelModel,
} from "./funnel-math";
import { layerValues, type Anim } from "./engine";
import { STRINGS } from "./parts";
import type { FunnelGeometry } from "./use-funnel";

export interface PaintRefs {
  layerRefs: MutableRefObject<Array<SVGPathElement | null>>;
  glowRefs: MutableRefObject<Array<SVGPathElement | null>>;
  glowGroupRef: MutableRefObject<SVGGElement | null>;
  clipRectRef: MutableRefObject<SVGRectElement | null>;
  columnRef: MutableRefObject<HTMLDivElement | null>;
  tipRef: MutableRefObject<HTMLDivElement | null>;
  valueRefs: MutableRefObject<Array<HTMLElement | null>>;
  rateRefs: MutableRefObject<Array<HTMLElement | null>>;
  dropRefs: MutableRefObject<Array<HTMLElement | null>>;
}

export interface PaintState {
  model: FunnelModel;
  formatValue?: (value: number) => string;
  geo: FunnelGeometry;
}

/** Write every animated channel to the DOM for one frame. */
export function paintFunnel(a: Anim, refs: PaintRefs, s: PaintState) {
  const g = s.geo;
  if (g.width === 0) return;
  a.layers.forEach((layer, i) => {
    const d = layerPath(
      layerValues(layer.start),
      layerValues(layer.end),
      g.length,
      g.step,
      g.center,
      a.grow.value,
      g.vertical,
    );
    const colorIndex = s.model.split || s.model.isolated >= 0 ? i : 0;
    const path = refs.layerRefs.current[i];
    if (path) {
      path.setAttribute("d", d);
      path.style.fill = bandFill(colorIndex, layer.mix.value);
      path.style.opacity = String(layer.opacity.value);
    }
    const glow = refs.glowRefs.current[i];
    if (glow) {
      glow.setAttribute("d", d);
      glow.style.fill = segColor(colorIndex);
    }
  });
  const clip = refs.clipRectRef.current;
  if (clip) {
    clip.setAttribute("width", String(g.vertical ? g.plotW : g.step));
    clip.setAttribute("height", String(g.vertical ? g.step : g.plotH));
    clip.style.transform = g.vertical
      ? `translateY(${a.column.value}px)`
      : `translateX(${a.column.value}px)`;
  }
  if (refs.glowGroupRef.current) {
    refs.glowGroupRef.current.style.opacity = String(a.columnOpacity.value);
  }
  const column = refs.columnRef.current;
  if (column) {
    column.style.width = g.vertical ? "100%" : `${g.step}px`;
    column.style.height = g.vertical ? `${g.step}px` : "100%";
    column.style.transform = g.vertical
      ? `translateY(${a.column.value}px)`
      : `translateX(${a.column.value}px)`;
    column.style.opacity = String(a.columnOpacity.value * 0.045);
  }
  const tip = refs.tipRef.current;
  if (tip) {
    tip.style.transform = `translate(${a.tipX.value}px, ${a.tipY.value}px)`;
    tip.style.opacity = String(a.tipOpacity.value);
  }
  const first = a.shown[0]?.value ?? 0;
  a.shown.forEach((spring, i) => {
    const valueEl = refs.valueRefs.current[i];
    if (valueEl) {
      valueEl.textContent = s.formatValue
        ? s.formatValue(spring.value)
        : formatCompact(spring.value);
    }
    const rateEl = refs.rateRefs.current[i];
    if (rateEl) {
      rateEl.textContent =
        i === 0
          ? STRINGS.start
          : STRINGS.ofStart(formatPct(spring.value / Math.max(1, first)));
    }
    const dropEl = refs.dropRefs.current[i];
    if (dropEl && i < a.shown.length - 1) {
      const next = a.shown[i + 1]?.value ?? 0;
      dropEl.textContent = formatPct(1 - next / Math.max(1, spring.value));
    }
  });
}
