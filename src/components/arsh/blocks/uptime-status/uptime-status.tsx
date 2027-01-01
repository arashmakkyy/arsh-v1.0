import { useState } from "react";
import { ResponsePanel } from "./chart";
import { StatusDisc } from "./glyphs";
import { IncidentsPanel } from "./incidents";
import { SwapText } from "./rolling";
import { ServiceRow } from "./strip";
import { INCIDENTS, SERVICES, SIMULATED_INCIDENT } from "./uptime-data";

/**
 * Status page block: overall health header with a simulated incident toggle,
 * 90-day uptime strips per service, a morphing response-time chart for the
 * selected service, and an expandable incident timeline.
 */
export function UptimeStatus() {
  const [selectedId, setSelectedId] = useState("api");
  const [simulated, setSimulated] = useState(false);
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set());
  const selected = SERVICES.find((service) => service.id === selectedId) ?? SERVICES[0]!;
  const incidents = simulated ? [SIMULATED_INCIDENT, ...INCIDENTS] : INCIDENTS;

  const toggleIncident = (id: string) =>
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleSimulation = () => {
    if (simulated) {
      setSimulated(false);
      setOpenIds((current) => {
        const next = new Set(current);
        next.delete(SIMULATED_INCIDENT.id);
        return next;
      });
    } else {
      setSimulated(true);
      setSelectedId("webhooks");
      setOpenIds((current) => new Set(current).add(SIMULATED_INCIDENT.id));
    }
  };

  return (
    <section
      aria-label="Service status"
      className="@container grid font-[family-name:var(--font-body)] text-[13px] leading-[18.2px] tracking-[-0.01em] text-foreground"
    >
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-5 pt-4 pb-4 @max-[560px]:px-4 @max-[560px]:pt-3.5 @max-[560px]:pb-3.5">
        <div className="flex items-center gap-4">
          <StatusDisc degraded={simulated} className="size-7 shrink-0" />
          <div>
            <h2 className="text-[15px] leading-[16.5px] font-medium tracking-[-0.01em]">
              <SwapText text={simulated ? "Degraded performance" : "All systems operational"} />
            </h2>
            <p className="mt-0.5 text-secondary">
              <SwapText text={simulated ? "Webhooks slowed at 13:58 UTC" : "Updated 14:32 UTC"} />
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleSimulation}
          className="h-8 shrink-0 rounded-xl border border-border bg-surface px-3 font-medium shadow-[var(--shadow-resting)] outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          {simulated ? "Resolve incident" : "Simulate incident"}
        </button>
      </header>
      <p aria-live="polite" className="sr-only">
        {simulated
          ? "Degraded performance. Webhooks slowed at 13:58 UTC."
          : "All systems operational. Updated 14:32 UTC."}
      </p>

      <section
        aria-label="Uptime"
        className="relative px-5 pt-4 pb-5 @max-[560px]:px-4 @max-[560px]:pt-3.5 @max-[560px]:pb-4"
      >
        <h3 className="font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] font-medium tracking-[-0.03em]">
          Uptime
        </h3>
        <p className="mt-0.5 text-muted">Last 90 days</p>
        <div className="mt-3 -mx-2.5 grid gap-px">
          {SERVICES.map((service) => (
            <ServiceRow
              key={service.id}
              service={service}
              selected={service.id === selectedId}
              simulated={simulated}
              onSelect={() => setSelectedId(service.id)}
            />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="flex justify-between pt-2 text-xs leading-[16.8px] text-muted"
        >
          <span>Jun 25</span>
          <span>Today</span>
        </div>
      </section>

      <div className="grid grid-cols-[1.2fr_1fr] @max-[860px]:grid-cols-1">
        <ResponsePanel service={selected} simulated={simulated} />
        <IncidentsPanel
          incidents={incidents}
          openIds={openIds}
          simulated={simulated}
          onToggle={toggleIncident}
        />
      </div>
    </section>
  );
}

export default UptimeStatus;
