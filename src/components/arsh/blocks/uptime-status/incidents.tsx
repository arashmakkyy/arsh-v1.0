import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronGlyph, InvestigatingGlyph } from "./glyphs";
import { RollingValue } from "./rolling";
import type { Incident } from "./uptime-data";
import { cn } from "./cn";

function IncidentRow({
  incident,
  open,
  active,
  onToggle,
}: {
  incident: Incident;
  open: boolean;
  active: boolean;
  onToggle: () => void;
}) {
  const reduced = useReducedMotion();
  const panelId = `uptime-incident-${incident.id}`;
  return (
    <li className="overflow-hidden border-b border-border last:border-b-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className="grid w-full grid-cols-[1fr_auto_auto] items-center gap-3 py-2.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-accent/50 rounded-md"
      >
        <span className="grid min-w-0 gap-0.5">
          <span className="block whitespace-nowrap font-medium">
            <span className="sr-only">
              {incident.severity === "major" ? "Major outage" : "Degraded"}:{" "}
            </span>
            <bdi>{incident.title}</bdi>
          </span>
          <span className="text-xs leading-[16.8px] text-muted">
            <bdi>{incident.meta}</bdi>
          </span>
        </span>
        {active ? (
          <span className="block">
            <InvestigatingGlyph className="size-3.5" />
            <span className="block leading-[18.2px]">Investigating</span>
          </span>
        ) : (
          <span className="sr-only">Resolved</span>
        )}
        <span
          aria-hidden="true"
          className={cn(
            "flex size-4 text-muted transition-transform duration-300",
            open && "rotate-180",
          )}
        >
          <ChevronGlyph className="size-4" />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <ol className="grid gap-3.5 pb-4">
              {incident.updates.map((update, index) => (
                <li key={update.label} className="relative ps-[22px]">
                  {index < incident.updates.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="absolute start-[3.5px] top-4 -bottom-3.5 w-px bg-border"
                    />
                  ) : null}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute start-0 top-[5px] size-2 rounded-full",
                      update.label === "Resolved" && "bg-success",
                      update.label === "Investigating" && active && "bg-warning",
                      update.label !== "Resolved" &&
                        !(update.label === "Investigating" && active) &&
                        "border border-border-strong bg-background",
                    )}
                  />
                  <p>
                    <span className="font-semibold">{update.label}</span>{" "}
                    <span className="text-xs leading-[16.8px] text-muted">
                      <bdi>{update.time}</bdi>
                    </span>
                  </p>
                  <p
                    dir="auto"
                    className="text-[color:color-mix(in_oklab,var(--foreground)_78%,var(--background))]"
                  >
                    {update.body}
                  </p>
                </li>
              ))}
            </ol>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}

export function IncidentsPanel({
  incidents,
  openIds,
  simulated,
  onToggle,
}: {
  incidents: Incident[];
  openIds: ReadonlySet<string>;
  simulated: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <section
      aria-label="Incidents"
      className="border-t border-border border-s px-5 pt-4 pb-5 @max-[860px]:border-s-0 @max-[560px]:px-4 @max-[560px]:pt-3.5 @max-[560px]:pb-4"
    >
      <h3 className="font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] font-medium tracking-[-0.03em]">
        Incidents
      </h3>
      <p className="mt-0.5 flex text-muted">
        <bdi dir="ltr" className="flex w-fit items-center gap-[3px]">
          <RollingValue value={String(incidents.length)} lineHeight={18.2} />
          <span>in 90 days</span>
        </bdi>
      </p>
      <ol className="mt-3">
        {incidents.map((incident) => (
          <IncidentRow
            key={incident.id}
            incident={incident}
            open={openIds.has(incident.id)}
            active={simulated && incident.id === "delayed-webhooks"}
            onToggle={() => onToggle(incident.id)}
          />
        ))}
      </ol>
    </section>
  );
}
