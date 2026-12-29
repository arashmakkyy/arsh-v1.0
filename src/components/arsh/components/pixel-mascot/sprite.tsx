import { forwardRef } from "react";
import type { Pose } from "./pose";

const INK = "light-dark(oklch(27% 0 0), color-mix(in oklab, var(--foreground) 72%, var(--background)))";
const BODY = "light-dark(var(--control-thumb), color-mix(in oklab, var(--foreground) 13%, var(--background)))";
const EYE = "var(--control-thumb)";
const SHADE = "light-dark(color-mix(in oklab, var(--control-thumb) 90%, oklch(27% 0 0)), color-mix(in oklab, var(--foreground) 6%, var(--background)))";
const ACCENT = "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.08, 0.63)) c h))";
const SCREEN_ERR = "color-mix(in oklab, var(--danger) 18%, var(--control-thumb))";
const CROSS = "oklch(from var(--danger) 0.54 0.21 25)";
const CHEEK = "color-mix(in oklab, var(--accent) 38%, var(--control-thumb))";
const SHADOW = "color-mix(in oklab, var(--foreground) 12%, transparent)";

const px = (cells: [number, number][]) =>
  cells.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join("");

/** Paint a pose onto the SVG by writing only changed attributes. */
export function paint(root: SVGSVGElement, p: Pose, error: boolean) {
  const set = (part: string, attrs: Record<string, string>) => {
    const el = root.querySelector(`[data-part="${part}"]`);
    if (!el) return;
    for (const [k, v] of Object.entries(attrs))
      if (el.getAttribute(k) !== v) el.setAttribute(k, v);
  };
  const vis = (on: boolean) => (on ? "visible" : "hidden");
  set("shadow", { x: String(p.shadowX), width: String(p.shadowW) });
  set("body", { transform: `translate(${p.bodyX} ${p.bodyY})` });
  set("tailNear", { visibility: vis(p.cloud > 0.33) });
  set("tailFar", { visibility: vis(p.cloud > 0.66) });
  set("cloud", { visibility: vis(p.cloud > 0.99) });
  for (let i = 0; i < 3; i++)
    set(`dot${i}`, { opacity: p.dot === i ? "1" : "0.3" });
  for (const side of ["L", "R"] as const) {
    set(`arm${side}0`, { y: String(p.armY) });
    set(`arm${side}1`, { y: String(p.armY + 1) });
  }
  const eyes = !p.happy && !p.cross;
  set("eyeL", { x: String(p.eyeX), y: String(p.eyeY + (2 - p.eyeH)), height: String(p.eyeH), visibility: vis(eyes) });
  set("eyeR", { x: String(p.eyeX + 4), y: String(p.eyeY + (2 - p.eyeH)), height: String(p.eyeH), visibility: vis(eyes) });
  set("happy", { visibility: vis(p.happy) });
  set("cross", { visibility: vis(p.cross) });
  set("cheeks", { visibility: vis(p.cheeks) });
  set("screen", { fill: error ? SCREEN_ERR : ACCENT });
  set("tip", { fill: error ? CHEEK : ACCENT });
  set("keyboard", { visibility: vis(p.keyboard > 0.99) });
  const keyX = [1, 3, 5, 8, 10, 12, 5, 8][p.key] ?? 1;
  set("key", { x: String(keyX), visibility: vis(p.key >= 0 && p.keyboard > 0.99) });
  for (let s = 0; s < 3; s++) {
    set(`spark${s}core`, { visibility: vis(p.spark === s || p.spark === 3) });
    set(`spark${s}near`, { visibility: vis(p.spark === s + 1) });
    set(`spark${s}far`, { visibility: vis(p.spark === s + 2) });
  }
}

export const Sprite = forwardRef<SVGSVGElement, { px: number; label: string }>(
  function Sprite({ px: size, label }, ref) {
    return (
      <svg
        ref={ref}
        viewBox="0 0 24 24"
        width={size}
        height={size}
        shapeRendering="crispEdges"
        role="img"
        aria-label={label}
        className="block"
      >
        <rect data-part="shadow" y={22} height={1} x={7} width={10} fill={SHADOW} />
        <path data-part="tailNear" fill={INK} d={px([[15, 8]])} visibility="hidden" />
        <path data-part="tailFar" fill={INK} d={px([[16, 6]])} visibility="hidden" />
        <g data-part="cloud" visibility="hidden">
          <path fill={BODY} d="M15 1h7v3h-7z" />
          <path fill={INK} d="M15 0h7v1h-7zM15 4h7v1h-7zM14 1h1v3h-1zM22 1h1v3h-1z" />
          {[16, 18, 20].map((x, i) => (
            <rect key={x} data-part={`dot${i}`} x={x} y={2} width={1} height={1} fill={INK} opacity={0.3} />
          ))}
        </g>
        <g data-part="body" transform="translate(5 9)">
          {(["L", "R"] as const).map((side) => {
            const x = side === "L" ? -1 : 14;
            return (
              <g key={side} fill={INK}>
                <rect data-part={`arm${side}0`} width={1} height={1} x={x} y={6} />
                <rect data-part={`arm${side}1`} width={1} height={1} x={x} y={7} />
              </g>
            );
          })}
          <path data-part="tip" fill={ACCENT} d="M6 0h2v1h-2z" />
          <path fill={BODY} d="M1 3h12v8h-12z" />
          <path fill={SHADE} d="M1 10h12v1h-12zM12 3h1v7h-1z" />
          <path fill={INK} d="M6 1h2v1h-2zM1 2h12v1h-12zM1 11h12v1h-12zM0 3h1v8h-1zM13 3h1v8h-1z" />
          <path data-part="screen" fill={ACCENT} d="M3 4h8v1h-8zM2 5h10v3h-10zM3 8h8v1h-8z" />
          <rect data-part="eyeL" width={2} x={4} y={5} height={2} fill={EYE} />
          <rect data-part="eyeR" width={2} x={8} y={5} height={2} fill={EYE} />
          <path data-part="happy" fill={EYE} visibility="hidden"
            d={px([[3, 6], [4, 5], [5, 6], [8, 6], [9, 5], [10, 6]])} />
          <path data-part="cross" fill={CROSS} visibility="hidden"
            d={px([[3, 5], [5, 5], [4, 6], [3, 7], [5, 7], [8, 5], [10, 5], [9, 6], [8, 7], [10, 7]])} />
          <path data-part="cheeks" fill={CHEEK} visibility="hidden" d={px([[2, 9], [11, 9]])} />
          <g data-part="keyboard" visibility="hidden">
            <path fill={BODY} d={px([[1, 12], [3, 12], [5, 12], [8, 12], [10, 12], [12, 12]])} />
            <path fill={SHADE} d="M0 12h1v1h-1zM2 12h1v1h-1zM4 12h1v1h-1zM6 12h2v1h-2zM9 12h1v1h-1zM11 12h1v1h-1zM13 12h1v1h-1z" />
            <path fill={INK} d="M-1 11h16v1h-16zM-1 12h1v1h-1zM14 12h1v1h-1zM0 13h14v1h-14z" />
            <rect data-part="key" y={12} width={1} height={1} x={1} fill={ACCENT} visibility="hidden" />
          </g>
        </g>
        {([[2, 5], [21, 4], [7, 2]] as const).map(([cx, cy], s) => (
          <g key={s} fill={ACCENT}>
            <path data-part={`spark${s}core`} d={px([[cx, cy]])} visibility="hidden" />
            <path data-part={`spark${s}near`} visibility="hidden"
              d={px([[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]])} />
            {s < 2 && (
              <path data-part={`spark${s}far`} visibility="hidden"
                d={px([[cx - 2, cy], [cx + 2, cy], [cx, cy - 2], [cx, cy + 2]])} />
            )}
          </g>
        ))}
      </svg>
    );
  },
);
