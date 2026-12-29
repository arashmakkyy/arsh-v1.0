import { motion } from "motion/react";
function Connector({ lanes, target, review }: { lanes: number; target: number; review: boolean }) {
  const centers = Array.from({ length: lanes }, (_, i) => ((i + 0.5) / lanes) * 100);
  const color = review ? "var(--tone-amber)" : "var(--accent)";
  return (
    <div aria-hidden="true" className="relative h-4 @max-[600px]:hidden">
      <span
        className="absolute top-2 h-px bg-border"
        style={{ insetInlineStart: `${(centers[0] ?? 0)}%`, insetInlineEnd: `${100 - (centers[lanes - 1] ?? 100)}%` }}
      />
      <span className="absolute top-0 h-2 w-px bg-border" style={{ insetInlineStart: "50%" }} />
      {centers.map((c, i) => (
        <span
          key={i}
          className="absolute top-2 h-2 w-px transition-colors duration-300"
          style={{ insetInlineStart: `${c}%`, background: i === target ? color : "var(--border)" }}
        />
      ))}
      {target >= 0 ? (
        <motion.span
          key={target}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="absolute top-2 h-px origin-left rtl:origin-right"
          style={{
            insetInlineStart: `${Math.min(50, centers[target] ?? 50)}%`,
            width: `${Math.abs((centers[target] ?? 50) - 50)}%`,
            background: color,
          }}
        />
      ) : null}
    </div>
  );
}

export { Connector };
