import { dist, type Pt } from "./geometry";
import type { IntroShape, WhiteboardColor } from "./types";

/** The scripted intro sketch: rough circle and box that snap clean, then a connecting line. */
export function introShapes(vbH: number, colors: WhiteboardColor[]): IntroShape[] {
  const ink = colors[0]!.id;
  const accent = colors[1]?.id ?? ink;
  const rough = (pts: Pt[], amp: number, seed: number) =>
    pts.map((p, i) => ({
      x: p.x + Math.sin(i * 1.7 + seed) * amp,
      y: p.y + Math.cos(i * 2.3 + seed * 2) * amp,
    }));
  const circlePts = (cx: number, cy: number, r: number) =>
    rough(
      Array.from({ length: 56 }, (_, i) => {
        const a = -Math.PI / 2 + (i / 55) * Math.PI * 2.04;
        return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
      }),
      3.2,
      1,
    );
  const boxPts = (x0: number, y0: number, x1: number, y1: number) => {
    const pts: Pt[] = [];
    const edge = (a: Pt, b: Pt) => {
      const n = Math.max(4, Math.round(dist(a, b) / 26));
      for (let i = 0; i < n; i++) pts.push({ x: a.x + (b.x - a.x) * (i / n), y: a.y + (b.y - a.y) * (i / n) });
    };
    edge({ x: x0, y: y0 }, { x: x1, y: y0 + 5 });
    edge({ x: x1, y: y0 + 5 }, { x: x1 - 4, y: y1 });
    edge({ x: x1 - 4, y: y1 }, { x: x0 + 3, y: y1 - 4 });
    edge({ x: x0 + 3, y: y1 - 4 }, { x: x0, y: y0 });
    return rough(pts, 2.4, 4);
  };
  const linePts = (a: Pt, b: Pt) =>
    rough(
      Array.from({ length: 26 }, (_, i) => ({
        x: a.x + (b.x - a.x) * (i / 25),
        y: a.y + (b.y - a.y) * (i / 25),
      })),
      1.1,
      7,
    );

  if (vbH > 900) {
    return [
      { pts: circlePts(506, 402, 130), colorId: ink, dur: 950 },
      { pts: boxPts(294, 684, 700, 914), colorId: ink, dur: 950 },
      { pts: linePts({ x: 500, y: 553 }, { x: 500, y: 657 }), colorId: accent, dur: 520 },
    ];
  }
  return [
    { pts: circlePts(236, 289, 120), colorId: ink, dur: 950 },
    { pts: boxPts(590, 192, 886, 383), colorId: ink, dur: 950 },
    { pts: linePts({ x: 379, y: 287 }, { x: 567, y: 287 }), colorId: accent, dur: 520 },
  ];
}

/** Where the intro laser comes to rest, pointing at the sketch. */
export function introLaserRest(vbH: number): { from: Pt; to: Pt } {
  return vbH > 900
    ? { from: { x: 600, y: 980 }, to: { x: 652, y: 955 } }
    : { from: { x: 640, y: 470 }, to: { x: 681, y: 447 } };
}
