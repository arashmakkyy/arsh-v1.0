import { useEffect, useRef, useState } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Pause, Play } from "lucide-react";
import { VisitorMap } from "./map";
import { EventRows, PageRows, PanelHead, StateBadge } from "./parts";
import { RollingNumber } from "./rolling";
import { useLiveVisitorsSimulation } from "./simulation";
import type { LiveVisitorEvent, LiveVisitorsProps } from "./types";

export function LiveVisitors(props: LiveVisitorsProps) {
  const {
    connection = "live",
    hidePause = false,
    label = (count: number) =>
      count === 1 ? "person on the site now" : "people on the site now",
    maxPages = 4,
    maxEvents = 4,
    title = "Live visitors",
  } = props;
  const simulated = props.count === undefined;
  const [internalPaused, setInternalPaused] = useState(props.defaultPaused ?? false);
  const paused = props.paused ?? internalPaused;
  const rootRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(true);
  const [now, setNow] = useState(() => Date.now());
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry?.isIntersecting ?? true),
      { threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const stream = useLiveVisitorsSimulation(simulated && !paused && inView);
  const live = simulated
    ? stream
    : {
        count: props.count ?? 0,
        pages: props.pages ?? [],
        visitors: props.visitors ?? [],
        events: props.events ?? [],
      };
  const frozenRef = useRef(live);
  if (!paused) frozenRef.current = live;
  const data = paused ? frozenRef.current : live;
  const connecting = connection === "connecting";

  useEffect(() => {
    if (paused || !inView) return;
    const clock = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(clock);
  }, [paused, inView]);

  const newest = data.events[0] ?? null;
  const [labelled, setLabelled] = useState<LiveVisitorEvent | null>(null);
  const labelledId = useRef<string | null>(null);
  useEffect(() => {
    if (!newest || newest.id === labelledId.current) return;
    labelledId.current = newest.id;
    setLabelled(newest);
    const timer = window.setTimeout(() => setLabelled(null), 2000);
    return () => window.clearTimeout(timer);
  }, [newest]);

  const state = paused
    ? "Paused"
    : connection === "live"
      ? "Live"
      : connection === "connecting"
        ? "Connecting"
        : "Reconnecting";

  const togglePaused = () => {
    const next = !paused;
    if (props.paused === undefined) setInternalPaused(next);
    props.onPausedChange?.(next);
    setAnnouncement(
      next
        ? "Live updates paused."
        : simulated
          ? "Live updates resumed. Showing simulated data."
          : "Live updates resumed.",
    );
  };

  return (
    <div className="@container mx-auto w-full max-w-[640px]">
    <section
      ref={rootRef}
      aria-label={title}
      tabIndex={0}
      className={`w-full overflow-hidden rounded-[20px] border border-border bg-surface text-[13px] leading-5 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent @max-[520px]:rounded-none @max-[520px]:border-0 ${props.className ?? ""}`}
    >
      <h2 className="sr-only">{title}</h2>
      <header className="flex items-start justify-between gap-4 px-5 pt-5 @max-[520px]:px-4 @max-[520px]:pt-4">
        <div>
          <div className="flex h-[22px] items-start">
            <StateBadge state={state} />
          </div>
          <p className="mt-[3px] flex h-[25px] items-baseline gap-2">
            {connecting ? (
              <span
                aria-hidden="true"
                className="inline-block h-6 w-[58px] translate-y-[3px] animate-pulse rounded-lg bg-surface-muted"
              />
            ) : (
              <>
                <span className="sr-only">
                  {data.count} {label(data.count)}
                </span>
                <RollingNumber
                  value={data.count}
                  height={25}
                  className="font-display text-xl font-medium leading-[25px]"
                />
              </>
            )}
            <span className="text-[13px] leading-5 text-secondary">
              <bdi>{label(data.count)}</bdi>
            </span>
          </p>
        </div>
        <div className="-mt-1.5 flex flex-none items-center gap-2">
          {simulated ? (
            <span className="text-xs leading-4 text-muted">Sample data</span>
          ) : null}
          {!hidePause ? (
            <Tooltip.Provider delayDuration={300}>
              <Tooltip.Root>
                <Tooltip.Trigger asChild>
                  <button
                    type="button"
                    aria-pressed={paused}
                    aria-label={paused ? "Resume live updates" : "Pause live updates"}
                    onClick={togglePaused}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {paused ? (
                      <Play size={16} strokeWidth={1.5} aria-hidden="true" />
                    ) : (
                      <Pause size={16} strokeWidth={1.5} aria-hidden="true" />
                    )}
                  </button>
                </Tooltip.Trigger>
                <Tooltip.Portal>
                  <Tooltip.Content
                    side="top"
                    sideOffset={8}
                    className="z-50 rounded-full bg-foreground px-3 py-1.5 text-[13px] leading-5 text-background shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.24)]"
                  >
                    {paused ? "Resume updates" : "Pause updates"}
                  </Tooltip.Content>
                </Tooltip.Portal>
              </Tooltip.Root>
            </Tooltip.Provider>
          ) : null}
        </div>
      </header>

      <VisitorMap visitors={connecting ? [] : data.visitors} labelled={paused ? null : labelled} />

      <div className="mt-4 grid grid-cols-2 gap-6 border-t border-border-subtle px-2.5 py-4 @max-[520px]:grid-cols-1 @max-[520px]:gap-4 @max-[520px]:border-t-0 @max-[520px]:px-1.5 @max-[520px]:py-3">
        <div>
          <PanelHead title="Top pages" meta="Visitors" />
          <PageRows pages={data.pages} max={maxPages} connecting={connecting} />
        </div>
        <div>
          <PanelHead title="Just now" meta="Activity" />
          <EventRows
            events={data.events}
            max={maxEvents}
            now={now}
            connecting={connecting}
          />
        </div>
      </div>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </section>
    </div>
  );
}
