"use client";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { useReducedMotion } from "motion/react";import { Footer, Sequence } from "./footer";
import { Header } from "./header";
import { Stage } from "./stage";
import { useRoutingClock } from "./use-moe";
import {
  DEFAULT_EXPERTS,
  DEFAULT_TOKENS,
  loadBalance,
  planRoutes,
  type MixtureOfExpertsProps,
} from "./types";

type Inspect = { kind: "token" | "expert"; index: number; pinned: boolean } | null;
export function MixtureOfExperts({
  tokens = DEFAULT_TOKENS,
  experts: expertProp = DEFAULT_EXPERTS,
  topK: topKProp,
  defaultTopK = 2,
  onTopKChange,
  parameters = { total: 671, shared: 5, perExpert: 16 },
  capacityFactor = 1,
  speed = 1,
  paused: pausedProp,
  defaultPaused = false,
  onPausedChange,
  loop = true,
  onRoute,
  label = "Mixture of experts routing",
  className = "",
  style,
}: MixtureOfExpertsProps) {
  const experts = useMemo(() => expertProp.slice(0, 12), [expertProp]);
  const [topKState, setTopKState] = useState<1 | 2>(defaultTopK);
  const topK = topKProp ?? topKState;
  const [pausedState, setPausedState] = useState(defaultPaused);
  const paused = pausedProp ?? pausedState;
  const plan = useMemo(
    () => planRoutes(tokens, experts.length, topK, capacityFactor),
    [tokens, experts.length, topK, capacityFactor],
  );
  const reduced = useReducedMotion();
  const [inspect, setInspect] = useState<Inspect>(null);
  const [width, setWidth] = useState(702);
  const [rtl, setRtl] = useState(false);
  const [inView, setInView] = useState(true);
  const [announce, setAnnounce] = useState("");
  const [expertTab, setExpertTab] = useState(0);
  const [tokenTab, setTokenTab] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  const narrow = width < 528;
  const clockPlaying = !paused && !inspect && speed > 0;
  const { index, phase, summary, restart } = useRoutingClock({
    plan,
    playing: clockPlaying,
    inView,
    speed,
    loop,
    reduced,
    onRoute,
  });
  useEffect(() => setInspect(null), [plan]);
  const finished = summary && (reduced || !loop);
  // Hover freeze is not a pause; only pause/pin flips the icon to Play.
  const playing = !paused && !inspect?.pinned && speed > 0 && !finished;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      setWidth(Math.max(0, el.clientWidth - (el.clientWidth < 568 ? 32 : 40)));
      setRtl(getComputedStyle(el).direction === "rtl");
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry?.isIntersecting ?? true),
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);
  const setPaused = (value: boolean) => {
    if (pausedProp === undefined) setPausedState(value);
    onPausedChange?.(value);
  };
  const togglePlay = () => {
    if (finished) {
      restart();
      setPaused(false);
      setAnnounce("Replaying routing.");
    } else {
      setPaused(!paused);
      setAnnounce(paused ? "Routing resumed." : "Routing paused.");
    }
  };
  const changeTopK = (k: 1 | 2) => {
    if (k === topK) return;
    if (topKProp === undefined) setTopKState(k);
    onTopKChange?.(k);
    setAnnounce(`Top ${k} routing.`);
  };
  const hover = (kind: "token" | "expert") => (i: number | null) =>
    setInspect((cur) => {
      if (cur?.pinned) return cur;
      return i === null ? null : { kind, index: i, pinned: false };
    });
  const press = (kind: "token" | "expert") => (i: number) =>
    setInspect((cur) => {
      if (cur?.pinned && cur.kind === kind && cur.index === i) {
        setAnnounce("Unpinned, routing resumes");
        return null;
      }
      const name = kind === "token" ? plan.routes[i]?.token : experts[i]?.name;
      setAnnounce(`Pinned ${name}. Press Escape to resume.`);
      return { kind, index: i, pinned: true };
    });
  const roving =
    (kind: "token" | "expert", count: number, setTab: (i: number) => void) =>
    (event: KeyboardEvent, i: number) => {
      const forward = rtl ? "ArrowLeft" : "ArrowRight";
      const back = rtl ? "ArrowRight" : "ArrowLeft";
      let next: number | null = null;
      if (event.key === forward || event.key === "ArrowDown") next = (i + 1) % count;
      else if (event.key === back || event.key === "ArrowUp") next = (i - 1 + count) % count;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = count - 1;
      else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        press(kind)(i);
        return;
      } else if (event.key === "Escape") {
        setInspect(null);
        setAnnounce("Unpinned, routing resumes");
        return;
      }
      if (next === null) return;
      event.preventDefault();
      setTab(next);
      rootRef.current?.querySelector<HTMLElement>(`[data-${kind}="${next}"]`)?.focus();
    };
  const shownIndex = inspect?.kind === "token" ? inspect.index : index;
  const route = plan.routes[shownIndex] ?? plan.routes[0]!;
  const previous = shownIndex > 0 ? plan.routes[shownIndex - 1]! : null;
  const frozen = inspect !== null || summary || reduced === true;
  // Expert inspection freezes phase in place; token inspection lands.
  const landed = inspect?.kind === "token" || summary || reduced === true || phase >= 0.7;
  const loads = landed ? route.loadsAfter : (previous?.loadsAfter ?? experts.map(() => 0));
  const routesDone = landed ? route.routesAfter : (previous?.routesAfter ?? 0);
  const balance = landed ? route.balanceAfter : loadBalance(loads, routesDone);
  const scoring = !frozen && phase < 0.5;
  const highlight =
    inspect?.kind === "expert"
      ? plan.routes.filter((r) => r.active.includes(inspect.index)).map((r) => r.index)
      : inspect?.kind === "token" ? [inspect.index] : [];
  const rootStyle = {
    "--moe-first": "var(--accent)",
    "--moe-second": "oklch(from var(--moe-first) calc(l * 0.68) calc(c * 0.52) h)",
    ...style,
  } as CSSProperties;
  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={label}
      className={`flex flex-col gap-[18px] bg-surface text-foreground ${
        narrow
          ? "rounded-none border border-transparent p-4"
          : "rounded-[24px] border border-border-subtle p-5"
      } ${className}`}
      style={rootStyle}
      onMouseLeave={() => setInspect((cur) => (cur?.pinned ? cur : null))}
    >
      <Header
        topK={topK}
        onTopK={changeTopK}
        activeParams={parameters.shared + topK * parameters.perExpert}
        totalParams={parameters.total}
        playing={playing}
        finished={finished}
        narrow={narrow}
        onTogglePlay={togglePlay}
      />
      <Stage
        experts={experts}
        route={route}
        previous={inspect?.kind === "token" ? route : previous}
        loads={loads}
        capacity={plan.capacity}
        phase={landed && inspect?.kind !== "expert" ? 1 : phase}
        frozen={frozen}
        landed={landed}
        narrow={narrow}
        width={width}
        rtl={rtl}
        expertTab={expertTab}
        onExpertHover={hover("expert")}
        onExpertFocus={(i) => {
          setExpertTab(i);
          hover("expert")(i);
        }}
        onExpertKey={roving("expert", experts.length, setExpertTab)}
        onExpertPress={press("expert")}
      />
      <Sequence
        experts={experts}
        routes={plan.routes}
        current={shownIndex}
        highlight={highlight}
        narrow={narrow}
        tokenTab={tokenTab}
        onHover={hover("token")}
        onFocus={(i) => {
          setTokenTab(i);
          hover("token")(i);
        }}
        onKey={roving("token", plan.routes.length, setTokenTab)}
        onPress={press("token")}
      />
      <Footer
        experts={experts}
        route={route}
        scoring={scoring}
        expertInspect={inspect?.kind === "expert" ? inspect.index : null}
        loads={loads}
        capacity={plan.capacity}
        balance={balance}
        routes={routesDone}
        narrow={narrow}
      />
      <span className="sr-only" role="status" aria-live="polite">
        {announce}
      </span>
    </div>
  );
}
