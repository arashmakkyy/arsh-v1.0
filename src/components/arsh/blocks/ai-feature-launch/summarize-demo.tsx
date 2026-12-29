import { Calendar, Check, CircleHelp, Hash, UserRound } from "lucide-react";
import { cn } from "./cn";
import { Panel, PanelHeader, Shimmer, fade } from "./panel";

const MESSAGES = [
  { name: "Sofia", text: "Can we move launch to Tuesday? Pricing still needs a pass.", tone: "var(--tone-orchid)" },
  { name: "Daniel", text: "Tuesday works. I'll update the changelog tonight.", tone: "var(--tone-sky)" },
  { name: "Chloe", text: "Are we doing 15% or 20% off annual plans?", tone: "var(--tone-amber)" },
];

const SUMMARY = [
  { icon: Calendar, text: "Launch moves to Tuesday, Nov 3" },
  { icon: UserRound, text: "Sofia owns the final pricing check" },
  { icon: CircleHelp, text: "Open: 15% or 20% off annual plans" },
];

export function SummarizeDemo(time: number) {
  const summarizing = time >= 700 && time < 5600;
  const summarized = time >= 1350 && time < 5600;
  return (
    <Panel>
      <PanelHeader>
        <Hash className="size-3.5 shrink-0 text-muted" aria-hidden />
        <span className="truncate font-medium">launch-q4</span>
        <span className="shrink-0 text-muted">42 replies</span>
        <span
          className={cn(
            "ms-auto flex h-6 shrink-0 items-center gap-1 rounded-full border px-2.5 text-[11px] leading-none",
            summarized
              ? "border-success/35 bg-success/5 font-medium text-success"
              : "border-border text-secondary",
          )}
        >
          {summarized ? (
            <>
              <Check className="size-3" aria-hidden />
              Summarized
            </>
          ) : summarizing ? (
            <Shimmer>Summarizing</Shimmer>
          ) : (
            "Summarize"
          )}
        </span>
      </PanelHeader>
      <div className="relative px-4 pt-3">
        <div
          className="absolute inset-x-4 top-3 space-y-2.5"
          style={{ opacity: summarizing ? 0 : 1 }}
          aria-hidden={summarizing}
        >
          {MESSAGES.map((m) => (
            <div key={m.name} className="flex items-start gap-2">
              <span
                aria-hidden
                className="mt-px size-5 shrink-0 rounded-full shadow-[inset_0_0_0_1px_oklch(0_0_0/0.06)]"
                style={{
                  background: `radial-gradient(circle at 32% 28%, color-mix(in oklab, ${m.tone} 35%, white), ${m.tone} 78%)`,
                }}
              />
              <p dir="ltr" className="min-w-0 truncate">
                <span className="font-medium">{m.name}</span>{" "}
                <span className="text-secondary">{m.text}</span>
              </p>
            </div>
          ))}
        </div>
        <div className="space-y-2.5" style={{ opacity: summarizing ? 1 : 0 }} aria-hidden={!summarizing}>
          {SUMMARY.map((line, i) => {
            const o = fade(time, 1350 + i * 320, 1550 + i * 320);
            return (
              <div
                key={line.text}
                className="flex items-center gap-2"
                style={{ opacity: o, transform: `translateY(${(1 - o) * 3}px)` }}
              >
                <line.icon className="size-3.5 shrink-0 text-muted" aria-hidden />
                <span dir="ltr" className="truncate">{line.text}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}

