import { RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ToolCallGroup,
  sampleGithubCall,
  sampleLinearCall,
  samplePostgresCall,
  sampleSlackCall,
  type ToolCallData,
} from "../../components/arsh/components/tool-call";

const PG_ERROR = "Connection to app_production timed out after 5s";
const ANSWER =
  "Checkout bug #1284 and migration 0047 are blocking 2.8.";

function withStatus(call: ToolCallData, status: ToolCallData["status"]): ToolCallData {
  return { ...call, status };
}

export function ToolCallDemo() {
  const [calls, setCalls] = useState<ToolCallData[]>([
    withStatus(sampleGithubCall, "running"),
  ]);
  const [active, setActive] = useState(true);
  const [answer, setAnswer] = useState<string | null>(null);
  const [runKey, setRunKey] = useState(0);
  const timers = useRef<number[]>([]);

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  const start = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setAnswer(null);
    setActive(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCalls([
        sampleGithubCall,
        sampleLinearCall,
        { ...samplePostgresCall, status: "error", message: PG_ERROR },
      ]);
      setActive(false);
      return;
    }
    setCalls([withStatus(sampleGithubCall, "running")]);
    later(1250, () =>
      setCalls([sampleGithubCall, withStatus(sampleLinearCall, "running")]),
    );
    later(2050, () =>
      setCalls([
        sampleGithubCall,
        sampleLinearCall,
        withStatus(samplePostgresCall, "running"),
      ]),
    );
    later(3450, () => {
      setCalls([
        sampleGithubCall,
        sampleLinearCall,
        { ...samplePostgresCall, status: "error", message: PG_ERROR },
      ]);
      setActive(false);
    });
  }, [later]);

  useEffect(() => {
    start();
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, [start, runKey]);

  const retry = () => {
    setActive(true);
    setCalls((prev) =>
      prev.map((c) => (c.id === samplePostgresCall.id ? withStatus(c, "running") : c)),
    );
    later(1400, () => {
      setCalls([
        sampleGithubCall,
        sampleLinearCall,
        samplePostgresCall,
        { ...sampleSlackCall, status: "approval" },
      ]);
      setActive(false);
    });
  };

  const allow = () => {
    setActive(true);
    setCalls((prev) =>
      prev.map((c) => (c.id === sampleSlackCall.id ? withStatus(c, "running") : c)),
    );
    later(750, () => {
      setCalls((prev) =>
        prev.map((c) => (c.id === sampleSlackCall.id ? sampleSlackCall : c)),
      );
      setActive(false);
      setAnswer(`${ANSWER} Simulated a post to #release.`);
    });
  };

  const deny = () => {
    setCalls((prev) =>
      prev.map((c) => (c.id === sampleSlackCall.id ? withStatus(c, "denied") : c)),
    );
    setAnswer(`${ANSWER} Nothing posted.`);
  };

  return (
    <div className="flex min-h-full w-full flex-col items-center justify-center bg-background px-6 py-10 font-sans text-foreground">
      <div className="flex w-full max-w-[640px] flex-col">
        <p className="self-end rounded-[14px] bg-surface-muted px-4 py-2 text-[13px] leading-[19px]">
          <bdi>What’s blocking 2.8?</bdi>
        </p>
        <p className="mt-5 text-[13px] leading-[19px]">
          <bdi>Checking issues and migrations.</bdi>
        </p>
        <div className="mt-3">
          <ToolCallGroup
            key={runKey}
            calls={calls}
            active={active}
            onRetry={retry}
            onApprove={allow}
            onDeny={deny}
          />
        </div>
        {answer && (
          <>
            <p className="mt-4 text-[13px] leading-[19px]">
              <bdi>{answer}</bdi>
            </p>
            <button
              type="button"
              onClick={() => setRunKey((k) => k + 1)}
              className="mt-4 flex cursor-pointer items-center gap-2 self-start rounded-[10px] py-1 pe-2 text-[13px] leading-[19px] text-secondary transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
            >
              <RotateCcw size={16} strokeWidth={1.5} aria-hidden />
              Run again
            </button>
          </>
        )}
      </div>
    </div>
  );
}
