import { CABLE_LENGTH, PACK, cableAt, curveFactor, fmtCost, fmtKwh, fmtKw, fmtMinutes, minutesToLimit, packX, powerAt } from "./math";
import { PACKET_COUNT, type SceneRefs } from "./scene";
import { curveY, type CurveRefs } from "./curve";
import type { ChargeSessionLabels, ChargeState } from "./types";
import type { TextRefs } from "./use-charge-session";

export interface Packet { dist: number; alive: boolean; inside: boolean }
export interface SimState {
  soc: number; energy: number; avail: number; flash: number; spawnAcc: number;
  completed: boolean; packets: Packet[]; cache: Map<string, string>;
}
export interface RenderOpts {
  capacity: number; maxPower: number; startCharge: number; taperAt: number;
  rate: number; currency: string; locale: string; reducedMotion: boolean;
  mode: ChargeState; limit: number; labels: ChargeSessionLabels;
  scene: SceneRefs; curve: CurveRefs; text: TextRefs;
}
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Writes one frame of the session to the DOM, caching unchanged values. */
export function createRenderer(s: SimState, getOpts: () => RenderOpts) {
const setText = (el: HTMLElement | null, key: string, value: string) => {
  if (!el || s.cache.get(key) === value) return;
  s.cache.set(key, value);
  el.textContent = value;
};
const setAttr = (el: Element | null, key: string, attr: string, value: string) => {
  if (!el || s.cache.get(key) === value) return;
  s.cache.set(key, value);
  el.setAttribute(attr, value);
};

const render = () => {
  const p = getOpts();
  const front = packX(s.soc);
  const kw = powerAt(s.soc, p.maxPower, p.taperAt) * s.avail;
  setAttr(p.scene.fill.current, "fillW", "width", ((PACK.width * s.soc) / 100).toFixed(2));
  setAttr(p.scene.beyond.current, "beyondX", "x", packX(p.limit).toFixed(2));
  setAttr(p.scene.beyond.current, "beyondW", "width", (PACK.x + PACK.width - packX(p.limit)).toFixed(2));
  setAttr(p.scene.front.current, "frontX", "x1", front.toFixed(2));
  setAttr(p.scene.front.current, "frontX2", "x2", front.toFixed(2));
  setAttr(p.scene.front.current, "frontO", "opacity", (0.45 + 0.55 * s.flash).toFixed(3));
  setAttr(p.scene.limitLine.current, "limitX", "x1", packX(p.limit).toFixed(2));
  setAttr(p.scene.limitLine.current, "limitX2", "x2", packX(p.limit).toFixed(2));
  setAttr(p.scene.led.current, "ledO", "opacity", (0.18 + 0.82 * s.avail).toFixed(3));
  setAttr(p.scene.core.current, "coreO", "opacity", (0.55 * s.avail).toFixed(3));
  setAttr(p.curve.clip.current, "clipX", "x", (p.startCharge * 10).toFixed(2));
  setAttr(p.curve.clip.current, "clipW", "width", Math.max(0, (s.soc - p.startCharge) * 10).toFixed(2));
  setAttr(p.curve.beyond.current, "cBeyondX", "x", (p.limit * 10).toFixed(2));
  setAttr(p.curve.beyond.current, "cBeyondW", "width", ((100 - p.limit) * 10).toFixed(2));
  setAttr(p.curve.limitLine.current, "cLimitX", "x1", (p.limit * 10).toFixed(2));
  setAttr(p.curve.limitLine.current, "cLimitX2", "x2", (p.limit * 10).toFixed(2));
  const point = p.curve.point.current;
  if (point) {
    const top = `${(curveY(curveFactor(s.soc, p.taperAt) * s.avail) / 300) * 100}%`;
    const start = `${s.soc}%`;
    if (s.cache.get("pointTop") !== top) { s.cache.set("pointTop", top); point.style.top = top; }
    if (s.cache.get("pointStart") !== start) { s.cache.set("pointStart", start); point.style.insetInlineStart = start; }
  }
  renderPackets(front);
  setText(p.text.percent.current, "pct", `${Math.round(s.soc)}%`);
  setText(p.curve.readout.current, "readout", `${fmtKw(kw)} at ${Math.round(s.soc)}%`);
  setText(p.text.power.current, "power", fmtKw(kw));
  setText(p.text.energy.current, "energy", fmtKwh(s.energy));
  setText(p.text.cost.current, "cost", fmtCost(s.energy * p.rate, p.currency, p.locale));
  const minutes = minutesToLimit(s.soc, p.limit, p.capacity, p.maxPower, p.taperAt);
  setText(
    p.text.time.current,
    "time",
    p.mode === "complete" ? p.labels.done : p.mode === "stopped" ? p.labels.paused : fmtMinutes(minutes),
  );
  const slider = p.text.slider.current;
  if (slider) {
    const valueText = `${p.labels.chargeLimit} ${Math.round(p.limit)}%, about ${Math.round(minutes)} minutes to go`;
    if (s.cache.get("valueText") !== valueText) {
      s.cache.set("valueText", valueText);
      slider.setAttribute("aria-valuetext", valueText);
      slider.setAttribute("aria-valuenow", String(Math.round(p.limit)));
    }
  }
};

const renderPackets = (front: number) => {
  const p = getOpts();
  const els = p.scene.packets.current ?? [];
  if (p.reducedMotion) {
    const total = CABLE_LENGTH + Math.max(0, front - 212);
    els.forEach((el, i) => {
      if (!el) return;
      const dist = (total * (i + 0.5)) / PACKET_COUNT;
      placePacket(el, dist, front, 0.9);
    });
    return;
  }
  s.packets.forEach((pk, i) => {
    const el = els[i];
    if (!el) return;
    if (!pk.alive) {
      // placePacket writes opacity directly, so bypass the cache here too.
      el.setAttribute("opacity", "0");
      s.cache.set(`pk${i}o`, "0");
      return;
    }
    const fadeIn = clamp(pk.dist / 30, 0, 1);
    const x = pk.dist <= CABLE_LENGTH ? cableAt(pk.dist)[0] : 212 + (pk.dist - CABLE_LENGTH);
    const fadeOut = clamp((front - x) / 18, 0, 1);
    placePacket(el, pk.dist, front, Math.min(fadeIn, fadeOut));
  });
};

const placePacket = (el: SVGCircleElement, dist: number, front: number, opacity: number) => {
  const [cx, cy] = dist <= CABLE_LENGTH ? cableAt(dist) : [212 + (dist - CABLE_LENGTH), 120];
  const inside = cx > 252;
  const r = inside ? 4.5 : 5.5 - clamp((cx - 200) / 52, 0, 1);
  el.setAttribute("cx", cx.toFixed(2));
  el.setAttribute("cy", cy.toFixed(2));
  el.setAttribute("r", r.toFixed(2));
  el.setAttribute("opacity", opacity.toFixed(3));
  el.style.fill = inside && cx < front ? "var(--neutral-0)" : "var(--charge-energy, var(--charge-accent, var(--accent)))";
};

  return render;
}
