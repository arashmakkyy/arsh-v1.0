import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { ClaudeLogo, GitHubLogo } from "../../lib/brand-icons";
import { createDemoSuggest } from "./demo-suggest";
import { GhostTextField } from "./field";
import type { GhostTextHandle } from "./types";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function PrCard({ className = "" }: { className?: string }) {
  const [value, setValue] = useState("");
  const [taken, setTaken] = useState(false);
  const [runId, setRunId] = useState(0);
  const handle = useRef<GhostTextHandle>(null);
  const takenRef = useRef(false);
  const reduced = useReducedMotion();
  const suggest = useMemo(() => createDemoSuggest(), []);

  useEffect(() => {
    if (taken) return;
    let alive = true;
    const el = () => handle.current;
    const waitGhost = async () => {
      for (let i = 0; i < 60 && alive && !takenRef.current; i++) {
        if (el()?.getState().suggestion) return true;
        await sleep(120);
      }
      return false;
    };
    const type = async (text: string) => {
      for (const ch of text) {
        if (!alive || takenRef.current) return;
        setValue((v) => v + ch);
        await sleep(ch === "\n" ? 260 : 34);
      }
    };
    const pauseSuggest = async (hold: number) => {
      await sleep(650);
      if (!alive || takenRef.current) return;
      el()?.request();
      if (await waitGhost()) await sleep(hold);
    };
    (async () => {
      await sleep(500);
      el()?.focus();
      await type("Mid-cycle upgrades were ");
      await pauseSuggest(1250);
      if (!alive || takenRef.current) return;
      el()?.acceptAll();
      await sleep(650);
      await type(" Credits used the invoice date instead of the ");
      await pauseSuggest(900);
      for (let i = 0; i < 3; i++) { el()?.acceptWord(); await sleep(700); }
      el()?.acceptAll();
      await sleep(650);
      await type("\n\n## Changes\n- ");
      await pauseSuggest(1300);
      el()?.acceptAll();
      await sleep(600);
      await pauseSuggest(1200);
      el()?.acceptAll();
      await sleep(500);
      await type("Tested against ");
      await pauseSuggest(1200);
      el()?.acceptAll();
      await sleep(reduced ? 400 : 2800);
      if (alive && !takenRef.current && !reduced) {
        setValue("");
        setRunId((n) => n + 1);
      }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId, taken]);

  const takeOver = () => {
    if (!takenRef.current) { takenRef.current = true; setTaken(true); }
  };

  return (
    <article
      onPointerDown={takeOver}
      onKeyDown={takeOver}
      className={`w-full max-w-[680px] overflow-hidden rounded-[20px] border border-border bg-surface font-sans text-foreground max-[520px]:border-transparent max-[520px]:bg-transparent ${className}`}
    >
      <header className="border-b border-border-subtle px-4 pt-3.5 pb-3 max-[520px]:border-transparent max-[520px]:px-0">
        <div className="flex items-center gap-2.5">
          <GitHubLogo size={18} />
          <span className="text-[13px] leading-5 font-medium max-[520px]:text-[15px]">Fix duplicate charges</span>
          <span className="text-[13px] leading-5 text-secondary max-[520px]:text-[15px]">#4127</span>
        </div>
        <div className="ms-7 flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-4 shrink-0 rounded-full shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_14%,transparent),inset_0_-3px_4px_color-mix(in_oklab,oklch(72%_0.05_245)_55%,transparent),inset_2px_0_3px_color-mix(in_oklab,var(--background)_70%,transparent)]"
            style={{ background: "radial-gradient(circle at 34% 26%, oklch(97% 0.012 235), oklch(90% 0.028 238) 42%, oklch(77% 0.05 242) 72%, oklch(62% 0.07 248))" }}
          />
          <span className="text-xs leading-5 text-secondary">
            Daniel Kim · <span className="font-mono text-[color-mix(in_oklab,var(--foreground)_72%,var(--background))]">main</span>
          </span>
        </div>
      </header>
      <GhostTextField
        key={runId}
        ref={handle}
        variant="plain"
        rows={6}
        value={value}
        onValueChange={setValue}
        suggest={suggest}
        aria-label="Pull request description"
        model={{ name: "Claude Haiku 5.5", mark: <ClaudeLogo size={12} /> }}
        footer={
          taken ? (
            <span className="flex items-center gap-4">
              <span>Simulation</span>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 text-[13px] text-foreground"
                onClick={() => { takenRef.current = false; setTaken(false); setValue(""); setRunId((n) => n + 1); }}
              >
                <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                Replay
              </button>
            </span>
          ) : (
            "Type to edit"
          )
        }
      />
    </article>
  );
}
