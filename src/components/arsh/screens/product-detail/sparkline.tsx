export function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(...values, 1);
  const points = values.map(
    (v, i) => `${(i / (values.length - 1)) * 288},${44 - (v / max) * 38}`,
  );
  return (
    <svg viewBox="0 0 288 48" className="mt-2 h-12 w-full" aria-hidden preserveAspectRatio="none">
      <polygon
        points={`0,48 ${points.join(" ")} 288,48`}
        className="fill-accent/10"
      />
      <polyline
        points={points.join(" ")}
        fill="none"
        className="stroke-accent"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

