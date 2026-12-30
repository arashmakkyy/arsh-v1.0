/** Signed whole percent with a true minus sign; -0.4 reads as 0%. */
export function defaultFormat(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded > 0 ? "+" : rounded < 0 ? "−" : "";
  return `${sign}${Math.abs(rounded)}%`;
}

/** Area path in a unit box: x is the day index, y is -magnitude/extent. */
export function areaPath(values: number[], extent: number, side: 1 | -1): string {
  const points = values.map((value, index) => {
    const magnitude = Math.sign(value) === side ? Math.min(Math.abs(value) / extent, 1) : 0;
    return `L${index},${magnitude === 0 ? 0 : -Number(magnitude.toFixed(4))}`;
  });
  return `M0,0${points.join("")}L${values.length - 1},0Z`;
}

/** Per-layer fill opacity so `bands` stacked layers reach 0.92 together. */
export function layerAlpha(bands: number): number {
  return 1 - Math.pow(0.08, 1 / Math.max(bands, 0.01));
}
