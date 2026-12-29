import { useEffect, useRef, useState } from "react";
import {
  RealtimeStream,
  type StreamPoint,
} from "../../components/arsh/components/realtime-stream";

const INTERVAL = 500;

/** Deterministic walk so the demo shape is stable between loads. */
function makeFeed() {
  let seed = 42;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  let level = 126;
  let tick = 0;
  const next = (t: number): StreamPoint => {
    tick += 1;
    const phase = tick % 44;
    if (phase === 30 || phase === 31) {
      return {
        t,
        value: Math.round(355 + rand() * 55),
        anomaly: "Spike",
      };
    }
    level += (rand() - 0.5) * 9 + (132 - level) * 0.04;
    level = Math.min(168, Math.max(108, level));
    return { t, value: Math.round(level + (rand() - 0.5) * 6) };
  };
  return next;
}

export function RealtimeStreamDemo() {
  const feedRef = useRef<ReturnType<typeof makeFeed> | null>(null);
  if (!feedRef.current) feedRef.current = makeFeed();
  const [points, setPoints] = useState<StreamPoint[]>(() => {
    const now = Date.now();
    const seed: StreamPoint[] = [];
    for (let i = 64; i >= 0; i--) {
      seed.push(feedRef.current!(now - i * INTERVAL));
    }
    return seed;
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      setPoints((list) =>
        [...list.slice(-119), feedRef.current!(Date.now())],
      );
    }, INTERVAL);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="grid min-h-full w-full place-items-center bg-[color-mix(in_oklab,var(--foreground)_1%,var(--surface))] p-6 text-foreground sm:p-8">
      <section
        aria-labelledby="realtime-stream-demo-title"
        className="w-full max-w-[640px] p-3 sm:rounded-[24px] sm:border sm:border-border sm:bg-surface sm:p-5"
      >
        <div>
          <h3
            id="realtime-stream-demo-title"
            className="font-display text-[15px] font-medium leading-[16.5px]"
          >
            Checkout API
          </h3>
          <p className="mt-0.5 text-xs leading-[17.4px] text-muted">
            <bdi>p95 latency, simulated feed</bdi>
          </p>
        </div>
        <div className="mt-4">
          <RealtimeStream
            points={points}
            label="Checkout API p95 latency"
            unit="ms"
            windowMs={30000}
            interval={INTERVAL}
          />
        </div>
      </section>
    </div>
  );
}
