"use client";

import { normalizeCode } from "./tokenize";
import { defaultSteps } from "./sample-data";
import { Footer, Header } from "./parts";
import { useMagicMove } from "./use-magic-move";
import type { CodeMagicMoveProps, TokenKind } from "./types";

const KIND_CLASS: Record<TokenKind, string> = {
  keyword: "[color:oklch(48%_.15_285)] dark:[color:oklch(78%_.16_285)]",
  string: "[color:oklch(46%_.13_150)] dark:[color:oklch(77%_.15_150)]",
  number: "[color:oklch(50%_.14_55)] dark:[color:oklch(80%_.14_75)]",
  comment: "italic [color:var(--text-muted)]",
  tag: "[color:oklch(46%_.13_230)] dark:[color:oklch(79%_.13_230)]",
  property: "[color:oklch(44%_.12_85)] dark:[color:oklch(79%_.12_85)]",
  function: "[color:oklch(43%_.12_25)] dark:[color:oklch(80%_.13_25)]",
  punctuation: "[color:var(--text-secondary)]",
  plain: "[color:var(--foreground)]",
};
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function CodeMagicMove(props: CodeMagicMoveProps) {
  const {
    steps = defaultSteps,
    filename = "save-button.tsx",
    interval = 3.2,
    paused = false,
    accent,
    label = "Code walkthrough",
    className,
    style,
  } = props;
  const m = useMagicMove(steps, props);
  const { index, anim, progress: p } = m;
  const step = steps[index]!;
  const fontPx = m.width ? Math.min(13, Math.max(10.5, (m.width - 74) / (m.maxCol * 0.6))) : 13;
  const lineCount = lerp(m.parsed[anim.from]!.lines, m.parsed[anim.to]!.lines, easeInOut(seg(p, 0.1, 0.9)));
  const totalType = Math.max(1, ...m.items.map((i) => i.typeAt + i.text.length));
  const reveal = seg(p, 0.4, 1) * totalType;
  const caret = m.items.find(
    (i) => i.typeAt >= 0 && reveal >= i.typeAt && reveal < i.typeAt + i.text.length,
  );

  return (
    <div className="@container w-full" style={{ ["--cmm-accent" as string]: accent ?? "var(--accent)" }}>
      <section
        ref={m.rootRef}
        aria-label={label}
        className={`overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--surface)] text-[13px] text-[var(--foreground)] @max-[520px]:rounded-none @max-[520px]:border-0 ${className ?? ""}`}
        style={style}
        onMouseEnter={() => m.setHover(true)}
        onMouseLeave={() => m.setHover(false)}
      >
        <Header
          filename={step.filename ?? filename}
          counts={m.counts}
          playing={m.playing}
          onTogglePlay={() => m.setPlaying((v) => !v)}
        />
        <div
          role="group"
          aria-label={`${label}, step ${index + 1} of ${steps.length}`}
          tabIndex={0}
          className="relative touch-pan-y px-5 py-[18px] outline-none focus-visible:outline-2 focus-visible:outline-[var(--cmm-accent)]"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowDown") m.goTo(index + 1);
            else if (e.key === "ArrowLeft" || e.key === "ArrowUp") m.goTo(index - 1);
            else if (e.key === "Home") m.goTo(0);
            else if (e.key === "End") m.goTo(steps.length - 1);
            else return;
            e.preventDefault();
          }}
          {...m.drag}
          onPointerCancel={m.drag.onPointerUp}
        >
          <pre className="sr-only">{normalizeCode(step.code)}</pre>
          <div
            aria-hidden
            dir="ltr"
            className="relative font-[family-name:var(--font-mono)] [font-variant-ligatures:none]"
            style={{
              fontSize: fontPx,
              lineHeight: 1.7,
              height: `${lineCount * 1.7}em`,
              transform: m.rubber ? `translateX(${m.rubber}px)` : undefined,
              transition: m.rubber ? "none" : "transform .45s cubic-bezier(.22,1,.36,1)",
            }}
          >
            {m.highlights.map((line) => (
              <div
                key={line}
                className="absolute h-[1.7em]"
                style={{
                  top: `${line * 1.7}em`,
                  insetInline: "-20px",
                  background: "color-mix(in oklab, var(--cmm-accent) 7%, transparent)",
                  opacity: seg(p, 0.5, 1),
                }}
              />
            ))}
            {Array.from({ length: m.maxLines }, (_, i) => (
              <span
                key={i}
                className="absolute w-[2ch] text-end text-[var(--text-muted)]"
                style={{ top: `${i * 1.7}em`, insetInlineStart: 0, opacity: clamp01(lineCount - i) }}
              >
                {i + 1}
              </span>
            ))}
            <div className="absolute inset-y-0" style={{ insetInlineStart: "calc(2ch + 19px)", insetInlineEnd: 0 }}>
              {m.items.map((item, i) => {
                let x = 0;
                let y = 0;
                let opacity = 1;
                let clip: string | undefined;
                if (item.from && item.to) {
                  const delay = Math.min(0.12, item.to.line * 0.015);
                  const e = easeInOut(seg(p, 0.12 + delay, 0.88));
                  x = lerp(item.from.col, item.to.col, e);
                  y = lerp(item.from.line, item.to.line, e);
                } else if (item.from) {
                  const e = seg(p, 0, 0.35);
                  x = item.from.col;
                  y = item.from.line - e * 0.4;
                  opacity = 1 - e;
                } else if (item.to) {
                  const visible = Math.min(item.text.length, Math.max(0, reveal - item.typeAt));
                  x = item.to.col;
                  y = item.to.line;
                  opacity = visible > 0 ? 1 : 0;
                  clip = `inset(0 ${item.text.length - visible}ch 0 0)`;
                }
                return (
                  <span
                    key={i}
                    className={`absolute whitespace-pre will-change-transform ${KIND_CLASS[item.kind]}`}
                    style={{ transform: `translate(${x}ch, ${y * 1.7}em)`, opacity, clipPath: clip }}
                  >
                    {item.text}
                  </span>
                );
              })}
              {caret?.to && p > 0.4 && p < 1 && (
                <span
                  className="absolute w-[2px] rounded-full"
                  style={{
                    height: "1.15em",
                    top: "0.28em",
                    background: "var(--cmm-accent)",
                    transform: `translate(${caret.to.col + Math.max(0, reveal - caret.typeAt)}ch, ${caret.to.line * 1.7}em)`,
                  }}
                />
              )}
            </div>
          </div>
        </div>
        <Footer
          steps={steps}
          index={index}
          reduced={m.reduced}
          filling={m.playing && !paused && !m.hover && !m.reduced && p >= 1}
          interval={interval}
          goTo={(i) => m.goTo(i)}
        />
        <span aria-live="polite" className="sr-only">
          {m.announce}
        </span>
      </section>
    </div>
  );
}
