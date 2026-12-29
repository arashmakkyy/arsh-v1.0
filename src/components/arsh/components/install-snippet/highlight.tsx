import { memo, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

const KEYWORDS =
  /^(import|from|export|default|function|return|const|let|var|new|await|async|if|else|for|of|in|typeof)$/;
const TOKEN =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(<\/?[A-Za-z][\w.-]*|\/>|>)|(@[\w-]+\/[\w.-]+)|([A-Za-z_$][\w$-]*)(?==)|([A-Z][A-Z0-9_]{2,})|\b(\d[\d_]*(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)|(\s+)|(.)/g;
const PACKAGE_MANAGERS = /^(npm|pnpm|yarn|bun)$/;

function tokenColor(m: RegExpExecArray, rest: string): string | undefined {
  const [, comment, str, tag, pkg, attr, envVar, num, word] = m;
  if (comment) return "var(--text-muted)";
  if (str) return "var(--tone-teal)";
  if (tag) return "var(--tone-violet)";
  if (pkg) return "var(--tone-teal)";
  if (attr) return "var(--tone-amber)";
  if (envVar) return "var(--tone-amber)";
  if (num) return "var(--tone-sky)";
  if (word) {
    if (KEYWORDS.test(word)) return "var(--tone-violet)";
    if (PACKAGE_MANAGERS.test(word)) return "var(--tone-sky)";
    if (/^[A-Z]/.test(word)) return "var(--tone-sky)";
    if (rest.startsWith("(")) return "var(--tone-sky)";
  }
  return undefined;
}

/** Tiny regex tokenizer; memoized per line. No highlighter dependency. */
export const Highlighted = memo(function Highlighted({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let match: RegExpExecArray | null;
  let key = 0;
  TOKEN.lastIndex = 0;
  while ((match = TOKEN.exec(text))) {
    const full = match[0];
    const color = tokenColor(match, text.slice(match.index + full.length));
    parts.push(
      color ? (
        <span key={key++} style={{ color }}>
          {full}
        </span>
      ) : (
        <span key={key++}>{full}</span>
      ),
    );
    if (full.length === 0) TOKEN.lastIndex++;
  }
  return <>{parts}</>;
});

/**
 * The {{key}} slot: tinted placeholder, then the generated key wipes in
 * while the slot eases from placeholder width to key width (exact, in ch).
 */
export function KeySlot({ value, isPlaceholder }: { value: string; isPlaceholder: boolean }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      animate={{ width: `${value.length}ch` }}
      transition={pickTransition(reduced, { duration: 0.34, ease: motionTokens.ease.standard })}
      className="inline-block align-baseline whitespace-nowrap"
      style={{
        color: isPlaceholder ? "var(--accent)" : "var(--tone-teal)",
        background: isPlaceholder
          ? "color-mix(in oklab, var(--accent) 13%, transparent)"
          : "transparent",
        boxShadow: isPlaceholder
          ? "0 0 0 2px color-mix(in oklab, var(--accent) 13%, transparent)"
          : "0 0 0 2px transparent",
        borderRadius: 8,
        transition: "background-color .34s, box-shadow .34s, color .34s",
      }}
    >
      <motion.span
        key={value}
        initial={reduced || isPlaceholder ? false : { clipPath: "inset(0 100% 0 0)" }}
        animate={{ clipPath: "inset(0 0% 0 0)" }}
        transition={{ duration: 0.34, ease: motionTokens.ease.standard }}
        className="inline-block"
      >
        {value}
      </motion.span>
    </motion.span>
  );
}

/** One code line, splitting out any {{key}} slots. */
export function CodeLine({
  text,
  keyValue,
  keyIsPlaceholder,
}: {
  text: string;
  keyValue: string;
  keyIsPlaceholder: boolean;
}) {
  const segments = text.split("{{key}}");
  if (segments.length === 1) return <Highlighted text={text} />;
  return (
    <>
      {segments.map((segment, i) => (
        <span key={i}>
          {i > 0 && <KeySlot value={keyValue} isPlaceholder={keyIsPlaceholder} />}
          <Highlighted text={segment} />
        </span>
      ))}
    </>
  );
}
