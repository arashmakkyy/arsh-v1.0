/** Shared painterly helpers for the demo scenes: seeded dabs, strokes, foam,
 * caustics, foliage and rock facets so flat shapes read as textured media. */

export function rand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function Grain({ id, opacity = 0.09 }: { id: string; opacity?: number }) {
  return (
    <>
      <filter id={id}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="744" height="480" filter={`url(#${id})`} opacity={opacity} />
    </>
  );
}

/** Turbulence mottle overlay: breaks flat fills with cloudy light/shade. */
export function Mottle({ id, dark, light, freq = 0.012, opacity = 0.5 }: {
  id: string; dark: string; light: string; freq?: number; opacity?: number;
}) {
  return (
    <>
      <filter id={`${id}-d`} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves="4" seed="7" />
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.6 1.6 1.6 0 -2.2" />
        <feComposite operator="in" in2="SourceGraphic" />
      </filter>
      <filter id={`${id}-l`} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency={freq * 1.7} numOctaves="4" seed="13" />
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.7 -1.7 -1.7 0 2.4" />
        <feComposite operator="in" in2="SourceGraphic" />
      </filter>
      <rect width="744" height="480" fill={dark} filter={`url(#${id}-d)`} opacity={opacity} />
      <rect width="744" height="480" fill={light} filter={`url(#${id}-l)`} opacity={opacity * 0.8} />
    </>
  );
}

/** Soft-edged colour dabs inside a box (clip in the scene when needed). */
export function dabs(seed: number, n: number, x0: number, y0: number, x1: number, y1: number,
  colors: string[], rMax = 30, opacity = 0.16, flat = 0.42) {
  const r = rand(seed);
  return Array.from({ length: n }, (_, i) => {
    const rx = 3 + r() * rMax * 0.72;
    return (
      <ellipse key={i} cx={x0 + r() * (x1 - x0)} cy={y0 + r() * (y1 - y0)} rx={rx}
        ry={rx * (flat * 0.6 + r() * flat)} fill={colors[Math.floor(r() * colors.length)]}
        opacity={opacity * (0.3 + r() * 0.75)} />
    );
  });
}

/** Fine speckle grain inside a box. */
export function speckle(seed: number, n: number, x0: number, y0: number, x1: number, y1: number,
  colors: string[], rMax = 2.6, opacity = 0.5) {
  const r = rand(seed);
  return Array.from({ length: n }, (_, i) => (
    <circle key={i} cx={x0 + r() * (x1 - x0)} cy={y0 + r() * (y1 - y0)}
      r={0.7 + r() * rMax} fill={colors[Math.floor(r() * colors.length)]}
      opacity={opacity * (0.4 + r())} />
  ));
}

/** Short directional brush strokes (water chop, grass, bark, cloth). */
export function strokes(seed: number, n: number, x0: number, y0: number, x1: number, y1: number,
  colors: string[], len = 26, angle = 0, width = 2.2, opacity = 0.4) {
  const r = rand(seed);
  return Array.from({ length: n }, (_, i) => {
    const x = x0 + r() * (x1 - x0);
    const y = y0 + r() * (y1 - y0);
    const l = len * (0.35 + r());
    const a = angle + (r() - 0.5) * 0.5;
    return (
      <path key={i} d={`M${x} ${y} q ${Math.cos(a) * l * 0.5} ${Math.sin(a) * l * 0.5 - 1 - r() * 2.4} ${Math.cos(a) * l} ${Math.sin(a) * l}`}
        stroke={colors[Math.floor(r() * colors.length)]} strokeWidth={width * (0.5 + r())}
        fill="none" strokeLinecap="round" opacity={opacity * (0.4 + r())} />
    );
  });
}

/** Turbulent foam: clustered bright dabs + spray dots along a band. */
export function foam(seed: number, n: number, x0: number, y0: number, x1: number, y1: number,
  rMax = 12, spread = 34) {
  const r = rand(seed);
  return Array.from({ length: n }, (_, i) => {
    const t = Math.pow(r(), 0.8);
    const cx = x0 + (x1 - x0) * t + (r() - 0.5) * spread * 2;
    const cy = y0 + (y1 - y0) * t + (r() - 0.5) * spread;
    const rx = 1 + r() * rMax * 0.52;
    return (
      <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={rx * (0.3 + r() * 0.3)}
        fill={r() > 0.3 ? "oklch(97% 0.012 225)" : "oklch(88% 0.05 215)"}
        opacity={0.22 + r() * 0.62} />
    );
  });
}

/** Pool caustics: jittered light network in perspective rows. */
export function caustics(seed: number, x0: number, y0: number, x1: number, y1: number, rows = 9) {
  const r = rand(seed);
  const cells = [];
  for (let row = 0; row < rows; row++) {
    const t = row / (rows - 1);
    const y = y0 + (y1 - y0) * Math.pow(t, 1.35);
    const h = 4 + t * 16;
    const cols = Math.round(26 - t * 12);
    for (let c = 0; c < cols; c++) {
      const x = x0 + ((x1 - x0) / cols) * (c + r() * 0.7);
      const w = ((x1 - x0) / cols) * (0.7 + r() * 0.7);
      cells.push(
        <path key={`${row}-${c}`}
          d={`M${x} ${y} q ${w * 0.5} ${-h * (0.4 + r() * 0.5)} ${w} 0 q ${-w * 0.5} ${h * (0.5 + r() * 0.6)} ${-w} 0`}
          fill="none" stroke="oklch(96% 0.03 195)" strokeWidth={0.8 + t * 1.6}
          opacity={0.1 + r() * 0.26} />,
      );
    }
  }
  return cells;
}

/** Bougainvillea: dark leaf mass with dense magenta flower dabs. */
export function bougainvillea(seed: number, n: number, x0: number, y0: number, x1: number, y1: number, big = 1) {
  const r = rand(seed);
  const leaves = Array.from({ length: Math.round(n * 0.55) }, (_, i) => (
    <ellipse key={`l${i}`} cx={x0 + r() * (x1 - x0)} cy={y0 + r() * (y1 - y0)}
      rx={(5 + r() * 13) * big} ry={(3 + r() * 7) * big}
      fill={r() > 0.45 ? "oklch(36% 0.11 146)" : "oklch(26% 0.09 148)"} opacity={0.75 + r() * 0.25} />
  ));
  const flowers = Array.from({ length: n }, (_, i) => {
    const cx = x0 + r() * (x1 - x0);
    const cy = y0 + r() * (y1 - y0);
    const rad = (1.3 + r() * 3.1) * big;
    return (
      <g key={`f${i}`}>
        <circle cx={cx} cy={cy} r={rad} fill={r() > 0.3 ? "oklch(50% 0.24 352)" : "oklch(60% 0.23 348)"} opacity={0.8 + r() * 0.2} />
        <circle cx={cx - rad * 0.3} cy={cy - rad * 0.3} r={rad * 0.45} fill="oklch(70% 0.2 346)" opacity="0.65" />
      </g>
    );
  });
  return [...leaves, ...flowers];
}

/** Pine canopy: drooping needle strokes in tufts along branch lines. */
export function needles(seed: number, tufts: [number, number, number][]) {
  const r = rand(seed);
  const out = [];
  let k = 0;
  for (const [tx, ty, spread] of tufts) {
    const n = Math.round(spread * 2.4);
    for (let i = 0; i < n; i++) {
      const x = tx + (r() - 0.5) * spread * 2.4;
      const y = ty + (r() - 0.5) * spread * 0.9;
      const l = 7 + r() * 14;
      const droop = 3 + r() * 8;
      out.push(
        <path key={k++} d={`M${x} ${y} q ${(r() - 0.5) * 26} ${droop * 0.5} ${(r() - 0.5) * 40} ${l * 0.72}`}
          stroke={r() > 0.4 ? "oklch(38% 0.1 142)" : "oklch(52% 0.12 138)"}
          strokeWidth={1.1 + r() * 1.3} fill="none" strokeLinecap="round" opacity={0.55 + r() * 0.45} />,
      );
    }
  }
  return out;
}

/** Faceted rocks: shaded polygons with lit tops and crack strokes. */
export function rocks(seed: number, n: number, x0: number, y0: number, x1: number, y1: number,
  tones = ["oklch(26% 0.03 60)", "oklch(34% 0.035 62)", "oklch(44% 0.04 64)", "oklch(56% 0.045 66)"], scale = 1) {
  const r = rand(seed);
  return Array.from({ length: n }, (_, i) => {
    const x = x0 + r() * (x1 - x0);
    const y = y0 + r() * (y1 - y0);
    const w = (22 + r() * 62) * scale;
    const h = (13 + r() * 36) * scale;
    const peak = x + w * (0.25 + r() * 0.4);
    return (
      <g key={i}>
        <path d={`M${x} ${y} L${peak} ${y - h} L${x + w} ${y - h * 0.35} L${x + w * 0.82} ${y + 10} L${x + w * 0.18} ${y + 10} Z`}
          fill={tones[Math.floor(r() * tones.length)]} />
        <path d={`M${peak} ${y - h} L${x + w} ${y - h * 0.35} L${peak + w * 0.12} ${y + 6} Z`}
          fill="oklch(62% 0.05 68)" opacity={0.16 + r() * 0.26} />
        <path d={`M${x + w * 0.2} ${y - h * 0.3} L${peak} ${y - h} L${x + w * 0.55} ${y - h * 0.42}`}
          stroke="oklch(78% 0.05 72)" strokeWidth="2" fill="none" opacity={0.4 + r() * 0.4} />
      </g>
    );
  });
}
