import { GREEN, mix, RED } from "./parts";

/** Word diff: returns tokens for baseline (removed marked) and candidate (added marked). */
export function wordDiff(a: string, b: string) {
  const aw = a.split(/(\s+)/);
  const bw = b.split(/(\s+)/);
  const aWords = aw.filter((w) => w.trim());
  const bWords = bw.filter((w) => w.trim());
  const dp: number[][] = Array.from({ length: aWords.length + 1 }, () =>
    new Array<number>(bWords.length + 1).fill(0),
  );
  for (let i = aWords.length - 1; i >= 0; i--)
    for (let j = bWords.length - 1; j >= 0; j--)
      dp[i]![j] =
        aWords[i] === bWords[j]
          ? dp[i + 1]![j + 1]! + 1
          : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
  const common = dp[0]![0]!;
  if (common < Math.max(aWords.length, bWords.length) * 0.35) return null;
  const aMark = new Set<number>();
  const bMark = new Set<number>();
  let i = 0;
  let j = 0;
  while (i < aWords.length && j < bWords.length) {
    if (aWords[i] === bWords[j]) {
      i++;
      j++;
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) aMark.add(i++);
    else bMark.add(j++);
  }
  while (i < aWords.length) aMark.add(i++);
  while (j < bWords.length) bMark.add(j++);
  const render = (tokens: string[], marks: Set<number>, kind: "del" | "add") => {
    let wi = -1;
    return tokens.map((t, k) => {
      if (!t.trim()) return <span key={k}>{t}</span>;
      wi++;
      if (!marks.has(wi)) return <span key={k}>{t}</span>;
      return (
        <span
          key={k}
          className="rounded-[3px] px-px"
          style={{
            backgroundColor: mix(kind === "del" ? RED : GREEN, 14),
            textDecoration: kind === "del" ? "line-through" : undefined,
            textDecorationColor: kind === "del" ? RED : undefined,
          }}
        >
          {t}
        </span>
      );
    });
  };
  return { baseline: render(aw, aMark, "del"), candidate: render(bw, bMark, "add") };
}

