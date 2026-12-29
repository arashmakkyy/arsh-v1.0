import { ArrowRight, TriangleAlert } from "lucide-react";
import { RollingNumber } from "./number";
import { FIRST, SECOND } from "./parts";
import type { MixtureOfExpertsExpert, PlannedRoute } from "./types";
import type { KeyboardEvent } from "react";

export function Sequence({
  experts,
  routes,
  current,
  highlight,
  narrow,
  tokenTab,
  onHover,
  onFocus,
  onKey,
  onPress,
}: {
  experts: MixtureOfExpertsExpert[];
  routes: PlannedRoute[];
  current: number;
  highlight: number[];
  narrow: boolean;
  tokenTab: number;
  onHover: (index: number | null) => void;
  onFocus: (index: number) => void;
  onKey: (event: KeyboardEvent, index: number) => void;
  onPress: (index: number) => void;
}) {
  return (
    <div
      className="flex gap-1 overflow-x-auto border-t border-border-subtle pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="group"
      aria-label="Token sequence"
    >
      {routes.map((route, i) => {
        const state = i < current ? "done" : i === current ? "current" : "next";
        const picked = highlight.includes(i);
        const label =
          route.active.length === 0
            ? `${route.token}: passes through unchanged, every choice at capacity`
            : `${route.token}: ${route.experts
                .map((e, rank) =>
                  route.dropped.includes(e)
                    ? `${experts[e]?.name} skipped, at capacity`
                    : `${experts[e]?.name} ${Math.round((route.weights[rank] ?? 0) * 100)}%`,
                )
                .join(", ")}`;
        return (
          <button
            key={i}
            type="button"
            data-token={i}
            tabIndex={tokenTab === i ? 0 : -1}
            aria-label={label}
            aria-pressed={picked || undefined}
            onMouseEnter={() => onHover(i)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onFocus(i)}
            onKeyDown={(e) => onKey(e, i)}
            onClick={() => onPress(i)}
            className={`shrink-0 rounded-lg px-2 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--focus-outline)] ${
              narrow ? "h-11 min-w-11" : "h-7"
            } ${
              picked
                ? "bg-surface text-foreground shadow-[inset_0_0_0_1px_var(--moe-first)]"
                : state === "done"
                  ? "bg-surface-muted text-foreground"
                  : state === "current"
                    ? "bg-surface text-foreground shadow-[inset_0_0_0_1px_var(--border-strong)]"
                    : "text-muted hover:text-foreground"
            }`}
          >
            <bdi dir="ltr">{route.token}</bdi>
          </button>
        );
      })}
    </div>
  );
}

export function Footer({
  experts,
  route,
  scoring,
  expertInspect,
  loads,
  capacity,
  balance,
  routes,
  narrow,
}: {
  experts: MixtureOfExpertsExpert[];
  route: PlannedRoute;
  scoring: boolean;
  expertInspect: number | null;
  loads: number[];
  capacity: number;
  balance: number;
  routes: number;
  narrow: boolean;
}) {
  const name = (i: number) => experts[i]?.name ?? `Expert ${i + 1}`;
  let line: React.ReactNode;
  let note: React.ReactNode;
  if (expertInspect !== null) {
    const expert = experts[expertInspect];
    line = (
      <>
        <span className="text-muted">{expert?.icon}</span>
        <bdi dir="ltr" className="font-medium text-foreground">{name(expertInspect)}</bdi>
        <span className="text-secondary">
          <bdi dir="ltr">{loads[expertInspect] ?? 0}</bdi> of{" "}
          <bdi dir="ltr">{capacity === Infinity ? "∞" : capacity}</bdi> tokens
        </span>
      </>
    );
    note = expert?.handles ? (
      <>Tends to handle <bdi dir="ltr">{expert.handles}</bdi>.</>
    ) : (
      <>Handles a share of the sequence.</>
    );
  } else if (scoring) {
    line = (
      <span className="font-medium text-foreground">
        Scoring <bdi dir="ltr">{experts.length}</bdi> experts
      </span>
    );
    note = (
      <>
        The gate scores every expert. The top <bdi dir="ltr">{route.experts.length}</bdi> take
        the token.
      </>
    );
  } else {
    const dropped = route.dropped;
    line = (
      <>
        {!narrow && (
          <>
            <span className="inline-flex h-6 items-center rounded-lg border border-border-subtle px-2 font-medium text-foreground">
              <bdi dir="ltr">{route.token}</bdi>
            </span>
            <ArrowRight size={14} strokeWidth={1.5} className="text-muted rtl:-scale-x-100" aria-hidden />
          </>
        )}
        {route.experts.map((e, rank) =>
          dropped.includes(e) ? (
            <span key={e} className="inline-flex items-center gap-1.5">
              <TriangleAlert size={14} strokeWidth={1.5} style={{ color: "var(--warning)" }} aria-hidden />
              <bdi dir="ltr" className="text-foreground">{name(e)}</bdi>
              <span className="text-secondary">full</span>
            </span>
          ) : (
            <span key={e} className="inline-flex items-center gap-1.5">
              <i
                className="size-1.5 rounded-full"
                style={{ background: rank === 0 ? FIRST : SECOND }}
                aria-hidden
              />
              <bdi dir="ltr" className="text-foreground">{name(e)}</bdi>
              <span className="text-secondary tabular-nums">
                <bdi dir="ltr">{Math.round((route.weights[rank] ?? 0) * 100)}%</bdi>
              </span>
            </span>
          ),
        )}
      </>
    );
    if (route.active.length === 0) {
      note = (
        <>
          <TriangleAlert size={14} strokeWidth={1.5} className="me-1 inline" style={{ color: "var(--warning)" }} aria-hidden />
          <bdi dir="ltr">{route.dropped.map(name).join(" and ")}</bdi> is at capacity, so{" "}
          <bdi dir="ltr">{route.token}</bdi> passes through unchanged.
        </>
      );
    } else if (dropped.length > 0) {
      note = (
        <>
          <TriangleAlert size={14} strokeWidth={1.5} className="me-1 inline" style={{ color: "var(--warning)" }} aria-hidden />
          <bdi dir="ltr">{dropped.map(name).join(" and ")}</bdi> is at capacity, so only{" "}
          <bdi dir="ltr">{route.active.map(name).join(" and ")}</bdi> processes{" "}
          <bdi dir="ltr">{route.token}</bdi>.
        </>
      );
    } else if (route.active.length === 1) {
      note = (
        <>
          <bdi dir="ltr">{name(route.active[0]!)}</bdi> processes <bdi dir="ltr">{route.token}</bdi>{" "}
          alone. The other <bdi dir="ltr">{experts.length - 1}</bdi> experts stay idle.
        </>
      );
    } else {
      note = (
        <>
          <bdi dir="ltr">{route.active.map(name).join(" and ")}</bdi> process{" "}
          <bdi dir="ltr">{route.token}</bdi>. Their outputs blend{" "}
          <bdi dir="ltr">
            {Math.round((route.weights[0] ?? 0) * 100)} to{" "}
            {Math.round((route.weights[1] ?? 0) * 100)}
          </bdi>
          .
        </>
      );
    }
  }
  return (
    <div className={`flex ${narrow ? "flex-col gap-4" : "gap-6"}`}>
      <div className="min-w-0 flex-1">
        <div className="flex h-7 flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">{line}</div>
        <p className="mt-1 min-h-[37px] text-[13px] leading-[18.8px] text-secondary"><bdi dir="ltr">{note}</bdi></p>
      </div>
      <div className={narrow ? "w-full" : "w-[220px] shrink-0"}>
        <div className="flex h-7 items-center justify-between text-[13px]">
          <span className="text-secondary">Load balance</span>
          <bdi dir="ltr" className="font-medium text-foreground">
            <RollingNumber value={balance} />%
          </bdi>
        </div>
        <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-foreground/6" aria-hidden>
          {loads.map((load, i) => (
            <span
              key={i}
              className="h-full transition-all duration-500"
              style={{
                width: routes ? `${(load / routes) * 100}%` : "0%",
                background:
                  route.active[0] === i && routes === route.routesAfter && expertInspect === null
                    ? FIRST
                    : route.active[1] === i && routes === route.routesAfter && expertInspect === null
                      ? SECOND
                      : "color-mix(in oklab, var(--text-muted) 45%, transparent)",
                boxShadow: "inset -2px 0 0 var(--surface)",
              }}
            />
          ))}
        </div>
        <span className="sr-only">
          Load balance {balance} percent across {experts.length} experts, {routes} routes
        </span>
      </div>
    </div>
  );
}
