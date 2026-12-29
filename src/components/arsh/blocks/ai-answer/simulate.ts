import { SAMPLE_SCRIPTS } from "./sample-data";
import type { AnswerEvent, AnswerRequest } from "./types";

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException("Aborted", "AbortError"));
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });

function scriptFor(question: string) {
  return (
    SAMPLE_SCRIPTS.find(s => s.question === question) ??
    SAMPLE_SCRIPTS[0]!
  );
}

function variant(markdown: string, mode: AnswerRequest["mode"]): string {
  if (mode === "concise") {
    const blocks = markdown.split("\n\n");
    return blocks.slice(0, Math.max(2, Math.ceil(blocks.length / 2))).join("\n\n");
  }
  if (mode === "detailed") {
    return `${markdown}\n\nOne more thing worth writing down: watch the first two weeks closely, and keep the old path one click away until the numbers settle.`;
  }
  return markdown;
}

/** Scripted demo stream used when no `respond` is wired. */
export async function* simulateAnswer(
  request: AnswerRequest,
): AsyncIterable<AnswerEvent> {
  const script = scriptFor(request.question);
  const { signal } = request;
  yield { type: "sources", sources: script.sources };
  const words = script.reasoning.split(" ");
  for (let i = 0; i < words.length; i += 6) {
    await sleep(90, signal);
    yield { type: "reasoning", text: words.slice(i, i + 6).join(" ") + " " };
  }
  await sleep(350, signal);
  yield { type: "thought", seconds: script.thoughtSeconds };
  const text = variant(script.markdown, request.mode);
  const chunks = text.split(/(?<=\s)/);
  for (let i = 0; i < chunks.length; i += 5) {
    await sleep(34, signal);
    yield { type: "text", text: chunks.slice(i, i + 5).join("") };
  }
  yield {
    type: "done",
    tokens: script.tokens,
    seconds: script.seconds,
    followUps: script.followUps,
  };
}
