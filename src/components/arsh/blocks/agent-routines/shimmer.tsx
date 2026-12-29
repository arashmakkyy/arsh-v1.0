import { motion, useReducedMotion } from "motion/react";

export function Shimmer({ text }: { text: string }) {
  const reduced = useReducedMotion();
  if (reduced) return <bdi dir="ltr">{text}</bdi>;
  return (
    <motion.bdi
      dir="ltr"
      className="bg-clip-text text-transparent"
      style={{
        backgroundImage:
          "linear-gradient(100deg, var(--text-muted) 35%, var(--foreground) 50%, var(--text-muted) 65%)",
        backgroundSize: "200% 100%",
      }}
      animate={{ backgroundPosition: ["120% 0", "-80% 0"] }}
      transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
    >
      {text}
    </motion.bdi>
  );
}
