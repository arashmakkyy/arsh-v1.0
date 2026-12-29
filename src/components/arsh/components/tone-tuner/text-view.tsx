import { parseToneText } from "./diff";
import { ACCENT } from "./parts";

/** Message text with optional changed-word marks and per-sentence fading. */
export function ToneTextView({ text, marks, fading }: {
  text: string;
  marks: Set<number> | null;
  fading: Set<number> | null;
}) {
  let sentenceIndex = -1;
  return (
    <div dir="auto">
      {parseToneText(text).map((paragraph, pi) => (
        <div key={pi} className={pi > 0 ? "mt-3" : undefined}>
          {paragraph.lines.map((line, li) => (
            <div key={li}>
              {line.sentences.map((sentence, si) => {
                sentenceIndex++;
                const index = sentenceIndex;
                const groups: { text: string; marked: boolean }[] = [];
                sentence.words.forEach((word) => {
                  const marked = !!marks?.has(word.index);
                  const last = groups[groups.length - 1];
                  if (last && last.marked === marked) last.text += ` ${word.text}`;
                  else groups.push({ text: word.text, marked });
                });
                return (
                  <span
                    key={si}
                    className="transition-opacity"
                    style={{
                      opacity: fading?.has(index) ? 0 : 1,
                      transitionDuration: fading ? "100ms" : "160ms",
                    }}
                  >
                    {si > 0 ? " " : null}
                    {groups.map((group, gi) => (
                      <span key={gi}>
                        {gi > 0 ? " " : null}
                        {group.marked ? (
                          <mark
                            className="rounded-[8px] text-inherit"
                            style={{
                              backgroundColor: `color-mix(in oklab, ${ACCENT} 18%, transparent)`,
                              boxShadow: `0 0 0 2px color-mix(in oklab, ${ACCENT} 18%, transparent)`,
                            }}
                          >
                            {group.text}
                          </mark>
                        ) : group.text}
                      </span>
                    ))}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
