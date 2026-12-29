export const LOOP = 15;
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const ease = (p: number) => p * p * (3 - 2 * p);

export type Tone = "muted" | "accent" | "success";
export interface NodeState { text: string; tone: Tone; ring: Tone | null }
export interface Frame {
  /** Auth chip position in node units 0..3, or -1 when hidden. */
  authS: number;
  /** Approved chip position 3..0, or -1. */
  apprS: number;
  /** Settlement rail progress 0..1, or -1. */
  railU: number;
  /** 0 = gross amount, 1 = net amount on the settlement chip. */
  netMix: number;
  authP: number;
  settleP: number;
  countP: number;
  states: NodeState[];
}

const S = (text: string, tone: Tone = "muted", ring: Tone | null = null): NodeState => ({ text, tone, ring });

export function frameAt(t: number, feeText: string): Frame {
  // Authorization chip: travel, dwell under each node, travel on.
  let authS = -1;
  if (t >= 0.8 && t < 5.1) {
    const hops: Array<[number, number, number, number]> = [
      [0.8, 1.5, 0, 1], [1.5, 2.2, 1, 1], [2.2, 2.9, 1, 2],
      [2.9, 3.6, 2, 2], [3.6, 4.3, 2, 3], [4.3, 5.1, 3, 3],
    ];
    for (const [a, b, from, to] of hops) if (t >= a && t < b) authS = from + (to - from) * ease(seg(t, a, b));
  }
  const apprS = t >= 5.1 && t < 6.6 ? 3 - 3 * ease(seg(t, 5.1, 6.6)) : -1;

  // Settlement rail: bank -> network waypoint -> processor waypoint -> balance.
  let railU = -1;
  if (t >= 7.2 && t < 14.4) {
    // Holds at 1 through the settled rest so the rail, drops and waypoint
    // dots stay accent-filled (chip rests behind the balance card).
    const legs: Array<[number, number, number, number]> = [
      [7.2, 8.6, 0, 0.42], [8.6, 9.2, 0.42, 0.42],
      [9.2, 10.4, 0.42, 0.71], [10.4, 11.0, 0.71, 0.71], [11.0, 12.2, 0.71, 1],
      [12.2, 14.4, 1, 1],
    ];
    for (const [a, b, from, to] of legs) if (t >= a && t < b) railU = from + (to - from) * ease(seg(t, a, b));
  }
  const reset = t >= 14.4;
  const states: NodeState[] = [
    reset || t < 0.8 ? S("Tap to pay")
      : t < 6.6 ? S("Authorizing", "accent", "accent")
      : S("Approved", "success", "success"),
    reset || t < 1.5 ? S("Processor")
      : t < 2.2 ? S("Checking risk", "accent", "accent")
      : t < 10.4 ? S("Risk checked", "success")
      : S(`Fee ${feeText}`, "success"),
    reset || t < 2.9 ? S("Card network")
      : t < 3.6 ? S("Routing", "accent", "accent")
      : t < 7.2 ? S("Routed to bank", "success")
      : t < 8.6 ? S("Clearing", "accent", "accent")
      : S("Cleared", "success"),
    reset || t < 4.3 ? S("Card issuer")
      : t < 5.1 ? S("Funds held", "accent", "accent")
      : t < 7.2 ? S("Approved", "success", "success")
      : S("Settled", "success", "success"),
    // Merchant text is the balance itself; tone/ring only.
    reset || t < 12.2 ? S("", "muted")
      : S("", "success", "success"),
  ];
  return {
    authS, apprS, railU,
    netMix: seg(t, 10.4, 11.0),
    authP: seg(t, 0.8, 6.6),
    settleP: seg(t, 7.2, 13.2),
    countP: ease(seg(t, 12.2, 13.2)),
    states,
  };
}

/** Point along a polyline at fraction u of its total length. */
export function pointAt(pts: Array<[number, number]>, u: number): [number, number] {
  const lens = pts.slice(1).map((p, i) => {
    const q = pts[i] as [number, number];
    return Math.hypot(p[0] - q[0], p[1] - q[1]);
  });
  const total = lens.reduce((a, b) => a + b, 0);
  let d = clamp01(u) * total;
  for (let i = 0; i < lens.length; i++) {
    const len = lens[i] as number;
    const a = pts[i] as [number, number];
    const b = pts[i + 1] as [number, number];
    if (d <= len || i === lens.length - 1) {
      const p = len === 0 ? 0 : d / len;
      return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
    }
    d -= len;
  }
  return pts[pts.length - 1] as [number, number];
}
