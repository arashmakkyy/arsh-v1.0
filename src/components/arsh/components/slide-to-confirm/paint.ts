import { clamp, fillPath, inkPath, trackPath, type Spring } from "./engine";

export interface SlideState {
  x: Spring;
  tail: Spring;
  swell: Spring;
  collapse: Spring;
  morph: Spring;
  spin: number;
  rtl: boolean;
}

export type Phase = "idle" | "pending" | "success" | "error";

/** Write every SVG attribute for the current spring state. */
export function paintSlide(
  el: Record<string, SVGElement | null>,
  s: SlideState,
  width: number,
  height: number,
  max: number,
  phase: Phase,
  root: HTMLElement | null,
) {
  if (!width || !el.track) return;
  const cy = height / 2 + 8;
  const r = (height - 10) / 2;
  const startCx = 5 + r;
  const thumbLogical = startCx + s.x.value;
  const mirror = (x: number) => (s.rtl ? width - x : x);
  const stretch = Math.max(0, s.x.value - max);
  const track = trackPath({
    width, height, collapse: s.collapse.value,
    thumbX: thumbLogical, swell: s.swell.value, stretch,
  });
  const fill = fillPath({
    height, thumbX: thumbLogical,
    tailX: startCx + s.tail.value, collapse: s.collapse.value,
  });
  const flip = s.rtl ? `translate(${width} 0) scale(-1 1)` : "";
  for (const key of ["track", "trackClip", "success"]) {
    el[key]?.setAttribute("d", track);
    el[key]?.setAttribute("transform", flip);
  }
  el.inset?.setAttribute("d", track);
  el.inset?.setAttribute("transform", `${flip} translate(0 1.5)`);
  el.success?.setAttribute("opacity", String(s.morph.value));
  el.fill?.setAttribute("d", fill);
  el.fill?.setAttribute("transform", flip);
  el.clipPath?.setAttribute("d", fill);
  el.clipPath?.setAttribute("transform", flip);
  const labelX = mirror(width / 2 + startCx);
  const labelOpacity = (1 - s.collapse.value) * 0.97;
  for (const key of ["label", "labelOnFill"]) {
    el[key]?.setAttribute("transform", `translate(${labelX} ${cy})`);
    el[key]?.setAttribute("opacity", String(labelOpacity));
  }
  const statusX = mirror(width - height - 14 - (1 - s.collapse.value) * 44);
  el.status?.setAttribute("transform", `translate(${statusX} ${cy})`);
  el.status?.setAttribute("opacity", String(s.collapse.value));
  el.status?.setAttribute("text-anchor", s.rtl ? "start" : "end");
  const speed = clamp(Math.abs(s.x.velocity) / 2600, 0, 0.16);
  const swellScale = 1 + s.swell.value * 0.045;
  el.thumb?.setAttribute(
    "transform",
    `translate(${mirror(thumbLogical)} ${cy}) scale(${s.rtl ? -1 : 1} 1)`,
  );
  el.disc?.setAttribute("rx", String(r * (1 + speed) * swellScale));
  el.disc?.setAttribute("ry", String(r * (1 - speed * 0.55) * swellScale));
  el.disc?.setAttribute("opacity", String(1 - s.morph.value));
  el.spinner?.setAttribute("transform", `rotate(${s.spin})`);
  el.spinner?.setAttribute("opacity", phase === "pending" ? "1" : "0");
  const ink = inkPath(s.morph.value);
  el.ink?.setAttribute("d", ink);
  el.ink?.setAttribute(
    "opacity",
    phase === "pending" ? "0" : String(1 - s.morph.value),
  );
  el.inkDone?.setAttribute("d", ink);
  el.inkDone?.setAttribute("opacity", String(s.morph.value));
  const pct = max > 0 ? Math.round(clamp(s.x.value / max, 0, 1) * 100) : 0;
  root?.setAttribute("aria-valuenow", String(pct));
  root?.setAttribute("aria-valuetext", `${pct}%`);
}
