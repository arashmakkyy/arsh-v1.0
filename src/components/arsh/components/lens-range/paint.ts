import { clamp, lerp, tickDisplacement, tickSwell } from "./engine";

/** DOM pieces the animation loop writes to, cached by the component. */
export interface LensEls {
  ticks: (HTMLElement | null)[];
  ticksOn: (HTMLElement | null)[];
  knobs: (HTMLElement | null)[];
  caps: (HTMLElement | null)[];
  mids: (HTMLElement | null)[];
  bridge: HTMLElement | null;
  pointers: (HTMLElement | null)[];
  texts: (HTMLElement | null)[];
  fill: HTMLElement | null;
  dots: (HTMLElement | null)[];
  presetBtns: (HTMLElement | null)[];
}

export interface LensFrame {
  /** 1 in LTR, -1 in RTL. Axis positions count from the inline start. */
  dirSign: 1 | -1;
  rootW: number;
  innerW: number;
  tickCount: number;
  /** Animated thumb centers on the scale axis. */
  thumbX: [number, number];
  /** Value thumb centers on the scale axis (for tick tint and fill). */
  valueX: [number, number];
  strength: [number, number];
  /** Animated bubble centers in root coordinates. */
  bubbleX: [number, number];
  bubbleW: [number, number];
  textW: [number, number, number];
  fuse: number;
  heldPreset: number;
  pulse: number[];
  presetCenters: number[];
  presetWidths: number[];
}

const INSET = 14;

function place(el: HTMLElement | null | undefined, dirSign: number, left: number, extra = "") {
  if (el) el.style.transform = `translateX(${dirSign * left}px) ${extra}`;
}

/** Write one animation frame straight to the DOM. Nothing relayouts. */
export function paintFrame(els: LensEls, f: LensFrame) {
  const { dirSign, innerW, tickCount } = f;
  const spacing = tickCount > 1 ? innerW / (tickCount - 1) : innerW;
  for (let i = 0; i < tickCount; i++) {
    const base = i * spacing;
    const x = base + tickDisplacement(base, f.thumbX, f.strength);
    const swell = tickSwell(base, f.thumbX, f.strength);
    place(els.ticks[i], dirSign, x - 1, `scaleY(${swell})`);
    const on = els.ticksOn[i];
    if (on) on.style.opacity = base >= f.valueX[0] - 0.5 && base <= f.valueX[1] + 0.5 ? "1" : "0";
  }

  if (els.fill) {
    const w = Math.max(0, f.valueX[1] - f.valueX[0]);
    els.fill.style.transform = `translateX(${dirSign * f.valueX[0]}px) scaleX(${innerW ? w / innerW : 0})`;
  }
  for (let i = 0; i < 2; i++) place(els.knobs[i], dirSign, f.thumbX[i]! - 11);

  // Bubbles: two caps and a stretched middle per pill, a bridge when fused.
  const fusedW = f.textW[2] + 22;
  const fusedCenter = clamp(
    INSET + (f.thumbX[0] + f.thumbX[1]) / 2,
    fusedW / 2,
    Math.max(fusedW / 2, f.rootW - fusedW / 2),
  );
  for (let i = 0; i < 2; i++) {
    const center = lerp(f.bubbleX[i]!, fusedCenter + (i === 0 ? -fusedW / 4 : fusedW / 4), f.fuse);
    const width = lerp(f.bubbleW[i]!, fusedW / 2, f.fuse);
    place(els.caps[i * 2], dirSign, center - width / 2);
    place(els.caps[i * 2 + 1], dirSign, center + width / 2 - 28);
    place(els.mids[i], dirSign, center - width / 2 + 14, `scaleX(${Math.max(0, width - 28) / 100})`);
    place(els.pointers[i], dirSign, INSET + f.thumbX[i]! - 5);
    const text = els.texts[i];
    if (text) {
      text.style.opacity = String(1 - f.fuse);
      place(text, dirSign, center - f.textW[i]! / 2);
    }
  }
  if (els.bridge) {
    els.bridge.style.opacity = String(f.fuse);
    place(
      els.bridge,
      dirSign,
      fusedCenter - fusedW / 4,
      `scaleX(${fusedW / 200}) scaleY(${f.fuse})`,
    );
  }
  const fusedText = els.texts[2];
  if (fusedText) {
    const scale = 0.94 + 0.06 * f.fuse;
    fusedText.style.opacity = String(f.fuse);
    place(fusedText, dirSign, fusedCenter - (f.textW[2] * scale) / 2, `scale(${scale})`);
  }

  for (let i = 0; i < f.presetCenters.length; i++) {
    const dot = els.dots[i];
    if (dot) dot.style.opacity = i === f.heldPreset ? "1" : "0";
    const btn = els.presetBtns[i];
    if (btn) {
      const left = f.presetCenters[i]! - f.presetWidths[i]! / 2;
      btn.style.transform = `translateX(${dirSign * left}px) scale(${f.pulse[i] ?? 1})`;
    }
  }
}
