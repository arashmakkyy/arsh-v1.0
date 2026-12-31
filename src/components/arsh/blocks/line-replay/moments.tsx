import { Mail, Newspaper, Rocket, TriangleAlert, Trophy } from "lucide-react";
import { momentEffect } from "./geometry";
import type { ReplayMoment, ReplayMomentKind, ReplayPoint } from "./types";

const MOMENT_ICONS: Record<ReplayMomentKind, typeof Rocket> = {
  launch: Rocket,
  press: Newspaper,
  email: Mail,
  incident: TriangleAlert,
  milestone: Trophy,
};

interface MomentsProps {
  data: ReplayPoint[];
  moments: ReplayMoment[];
  position: number;
  latestId?: string;
  compact: boolean;
  wide: boolean;
  formatTime: (minutes: number) => string;
  formatValue: (value: number) => string;
  onJump: (moment: ReplayMoment) => void;
}

export function Moments(props: MomentsProps) {
  const { data, moments, position, latestId, compact, wide } = props;
  return (
    <aside
      className={
        wide
          ? "grid content-start gap-2 border-s border-border-subtle px-4 py-5"
          : compact
            ? "grid gap-2 border-t border-border-subtle px-2 pt-4 pb-2"
            : "grid gap-2 border-t border-border-subtle px-4 pt-5 pb-4"
      }
    >
      <h3 className="px-2 pb-1 font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] font-medium tracking-[-0.39px]">
        Key moments
      </h3>
      <ol
        className={`grid gap-x-2 gap-y-[2px] ${
          compact || wide ? "grid-cols-1" : "grid-cols-2"
        }`}
      >
        {moments.map((m) => {
          const Icon = MOMENT_ICONS[m.kind];
          const effect = momentEffect(data, m, props.formatValue);
          const revealed = position >= m.time + effect.window;
          const current = m.id === latestId;
          const incident = m.kind === "incident";
          return (
            <li key={m.id}>
              <button
                type="button"
                aria-current={current ? "true" : undefined}
                onClick={() => props.onJump(m)}
                className="flex w-full items-start gap-3 rounded-[14px] px-3 py-[10px] text-start transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                style={
                  current
                    ? { backgroundColor: "color-mix(in oklab, var(--lr-accent) 8%, transparent)" }
                    : undefined
                }
              >
                <Icon
                  size={16}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className={`mt-[2px] shrink-0 ${
                    incident ? "text-warning" : current ? "" : "text-secondary"
                  }`}
                  style={current && !incident ? { color: "var(--lr-accent)" } : undefined}
                />
                <span className="grid min-w-0 flex-1 gap-[2px]">
                  <span className="flex items-baseline gap-3">
                    <span className="min-w-0 flex-1 text-[13px] leading-[18.85px] font-medium">
                      <bdi>{m.title}</bdi>
                    </span>
                    <span className="shrink-0 text-[12px] leading-[17.4px] text-secondary tabular-nums">
                      <bdi dir="ltr">{props.formatTime(m.time)}</bdi>
                    </span>
                  </span>
                  {m.detail && (
                    <span className="text-[12px] leading-[17.4px] text-pretty text-secondary">
                      <bdi>{m.detail}</bdi>
                    </span>
                  )}
                  <span
                    aria-hidden={!revealed}
                    className={`text-[12px] leading-[17.4px] tabular-nums transition-opacity duration-300 ${
                      incident ? "text-warning" : ""
                    } ${revealed ? "opacity-100" : "opacity-0"}`}
                  >
                    <bdi dir="ltr">{effect.text}</bdi>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
