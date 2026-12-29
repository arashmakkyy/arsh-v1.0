const TICK_MS = 34;

export function tokenize(text: string): string[] {
  return text.match(/\S+\s*|\n+/g) ?? [];
}

/**
 * Reveal reply text in chunks of 3–8 words every 34ms on a
 * requestAnimationFrame clock. Async iterables are buffered and drained
 * faster when the backlog grows. Resolves when fully revealed or aborted.
 */
export async function revealText(
  text: string | AsyncIterable<string>,
  signal: AbortSignal,
  seed: number,
  onChunk: (chunk: string) => void,
): Promise<void> {
  let buffer: string[] = [];
  let sourceDone = false;
  if (typeof text === "string") {
    buffer = tokenize(text);
    sourceDone = true;
  } else {
    void (async () => {
      try {
        for await (const delta of text) {
          if (signal.aborted) break;
          buffer.push(...tokenize(delta));
        }
      } catch {
        /* surfaced as a short answer */
      }
      sourceDone = true;
    })();
  }
  await new Promise<void>((resolve) => {
    let last = 0;
    const step = (now: number) => {
      if (signal.aborted) return resolve();
      if (now - last >= TICK_MS) {
        last = now;
        const backlog = buffer.length;
        const take = Math.min(
          backlog,
          backlog > 60 ? Math.ceil(backlog / 6) : 3 + ((seed + backlog) % 6),
        );
        if (take > 0) onChunk(buffer.splice(0, take).join(""));
      }
      if (sourceDone && buffer.length === 0) return resolve();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
