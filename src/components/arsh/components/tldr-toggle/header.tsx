import { useReducedMotion } from "motion/react";
import type { TldrArticle } from "./types";

export const ACCENT_TEXT =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.17), 0.72)) c h))";
export const ACCENT_FILL =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.08), 0.63)) c h))";

export function RollingValue({ value }: { value: string }) {
  const reduced = useReducedMotion();
  return (
    <span aria-hidden="true" dir="ltr" className="inline-flex tabular-nums">
      {value.split("").map((char, index) =>
        /\d/.test(char) ? (
          <span key={index} className="relative inline-block h-[1em] w-[1ch] overflow-hidden">
            <span
              className="absolute inset-x-0 top-0 flex flex-col transition-transform duration-500 ease-out"
              style={{
                transform: `translateY(-${Number(char)}em)`,
                transitionDuration: reduced ? "0ms" : undefined,
              }}
            >
              {"0123456789".split("").map((digit) => (
                <span key={digit} className="h-[1em] leading-none">
                  {digit}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span key={index} className="whitespace-pre">
            {char}
          </span>
        ),
      )}
    </span>
  );
}

export function ArticleHeader({
  article,
  readingTime,
}: {
  article: TldrArticle;
  readingTime: string | null;
}) {
  const initials = article.author?.name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
  return (
    <header className="grid gap-2 px-6 pt-6 max-[440px]:px-4 max-[440px]:pt-4">
      {article.source ? (
        <div className="flex items-center gap-2 text-[12px] leading-4 text-secondary">
          {article.source.mark ? (
            <span className="grid size-[14px] shrink-0 place-items-center [&_svg]:size-[14px]">
              {article.source.mark}
            </span>
          ) : null}
          <bdi dir="ltr">{article.source.name}</bdi>
        </div>
      ) : null}
      <h3 className="text-balance font-[Geist] text-[15px] font-medium leading-[16.5px] tracking-[-0.015em] text-foreground">
        <bdi dir="auto">{article.title}</bdi>
      </h3>
      {article.author || article.date ? (
        <div className="mt-1 flex items-center gap-1.5 text-[12px] leading-4">
          {article.author ? (
            <>
              <span className="me-0.5 grid size-6 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-surface-muted text-[10px] font-medium text-secondary">
                {article.author.avatar ? (
                  <img src={article.author.avatar} alt="" className="size-full object-cover" />
                ) : (
                  initials
                )}
              </span>
              <span className="text-secondary">
                <bdi dir="ltr">{article.author.name}</bdi>
              </span>
            </>
          ) : null}
          {article.date || readingTime ? (
            <>
              <span aria-hidden="true" className="text-muted">
                ·
              </span>
              <span className="text-muted">
                <bdi dir="ltr">
                  {[article.date, readingTime].filter(Boolean).join(" · ")}
                </bdi>
              </span>
            </>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}

