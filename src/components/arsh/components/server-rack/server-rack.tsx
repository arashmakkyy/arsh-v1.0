import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { RackHeader } from "./chrome";
import { Face } from "./face";
import { Lid } from "./lid";
import { defaultLabels, SERVER_RACK_UNITS, type RackGeom, type ServerRackProps } from "./types";
import { useDrawer } from "./use-drawer";
import { useRack } from "./use-rack";

export type { ServerRackLabels, ServerRackLiveStatus, ServerRackProps, ServerRackUnit, ServerRackUnitKind, ServerRackUnitStatus } from "./types";
export { SERVER_RACK_UNITS } from "./types";

export function ServerRack(props: ServerRackProps) {
  const units = props.units ?? SERVER_RACK_UNITS;
  const title = props.title ?? "Rack B4";
  const location = props.location ?? "Frankfurt, hall 2, row C";
  const labels = useMemo(() => ({ ...defaultLabels, ...props.labels }), [props.labels]);
  const reduced = useReducedMotion() ?? false;
  const rack = useRack(props, units, labels);
  const [rootW, setRootW] = useState(760);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  useEffect(() => {
    const el = rack.rootRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => entry && setRootW(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const compact = rootW < 480;
  const cardPad = compact ? 9 : 24;
  const rackW = Math.max(260, Math.min(640, rootW - cardPad * 2 - (compact ? 0 : 24)));
  const wellW = rackW - 24;
  const u = Math.min(42, Math.max(26, 42 * Math.sqrt(rackW / 640)));
  const geom: RackGeom = { w: wellW, u, k: u / 42, compact, travel: compact ? 210 : 174 };
  const totalU = units.reduce((sum, unit) => sum + (unit.size ?? 1), 0);
  const wellH = u * totalU;
  const slotTops = useMemo(() => {
    const tops: number[] = [];
    let acc = 0;
    for (const unit of units) {
      tops.push(acc);
      acc += u * (unit.size ?? 1);
    }
    return tops;
  }, [units, u]);

  const openIndex = units.findIndex((unit) => unit.id === rack.openId);
  const openTop = openIndex >= 0 ? (slotTops[openIndex] ?? 0) : 0;
  const cameraShift =
    openIndex >= 0
      ? -Math.min(
          Math.max(0, openTop + geom.travel + u * (units[openIndex]?.size ?? 1) - (wellH + 26)),
          openTop,
        )
      : 0;
  const powerKw = 0.48 + units.reduce((sum, unit) => sum + (rack.telemetry[unit.id]?.cpu ?? unit.load ?? 0.4), 0) * 0.4;
  const faults = units.length - rack.healthyCount;

  const { drag, hitRefs, suppressClick, onPointerDown, onKeyDown } = useDrawer(
    units,
    rack.openId,
    rack.setOpen,
    geom.travel,
  );

  // The open drawer lid + slid face cover neighbouring units; those faces are
  // unreachable, so their controls are disabled (and hidden from AT) below.
  const openFaceH = openIndex >= 0 ? u * (units[openIndex]?.size ?? 1) - 1 : 0;
  const bandTop = openTop + (reduced ? -geom.travel : 0);
  const bandBottom = openTop + (reduced ? 0 : geom.travel) + openFaceH;

  return (
    <div
      ref={rack.rootRef}
      role="group"
      aria-label={props.label ?? title}
      className={`@container w-full font-sans text-foreground ${props.className ?? ""}`}
      style={props.style}
    >
      <div
        className="rounded-[24px] border border-border bg-surface"
        style={{ padding: compact ? "17px 9px" : 24 }}
      >
        <RackHeader
          title={title}
          location={location}
          totalU={totalU}
          faults={faults}
          healthy={rack.healthyCount}
          total={units.length}
          powerKw={powerKw}
          labels={labels}
        />

        <div
          className="relative mt-[18px] overflow-hidden"
          style={{ padding: compact ? "18px 0 22px" : "18px 12px 22px" }}
          onFocus={(e) => {
            const id = units.find((unit) => hitRefs.current.get(unit.id) === (e.target as HTMLElement))?.id;
            setFocusedId(id ?? null);
          }}
          onBlur={() => setFocusedId(null)}
        >
          <motion.div
            className="relative mx-auto"
            style={{ width: rackW }}
            animate={{ y: reduced ? 0 : cameraShift }}
            transition={pickTransition(reduced, motionTokens.spring.gentle)}
          >
            <div
              className="relative"
              style={{
                height: wellH + 38,
                padding: "12px 12px 0",
                borderRadius: "12px 12px 5px 5px",
                background:
                  "linear-gradient(90deg, oklch(1 0 0 / 0.07), transparent 2.5%, transparent 97.5%, oklch(1 0 0 / 0.05)), linear-gradient(180deg, oklch(0.26 0 0), oklch(0.17 0 0))",
                boxShadow: compact ? "inset 0 1px 0 oklch(1 0 0 / 0.14)" : "inset 0 1px 0 oklch(1 0 0 / 0.14), 0 14px 28px oklch(0 0 0 / 0.22)",
              }}
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-60"
                style={{
                  borderRadius: "12px 12px 5px 5px",
                  backgroundImage: "radial-gradient(circle, oklch(1 0 0 / 0.13) 0.6px, transparent 1.1px)",
                  backgroundSize: "4px 4px",
                }}
              />
              <div className="relative rounded-[2px]" style={{ height: wellH, background: "oklch(0.11 0 0)", boxShadow: "inset 0 2px 10px oklch(0 0 0 / 0.8)" }}>
                <ul aria-label={labels.unitsIn(title)} className="relative m-0 list-none p-0">
                  {units.map((unit, index) => {
                    const status = rack.statusOf(unit);
                    const telemetry = rack.telemetry[unit.id];
                    if (!telemetry) return null;
                    const isOpen = rack.openId === unit.id;
                    const offset = drag?.id === unit.id ? drag.offset : isOpen ? geom.travel : 0;
                    const faceH = u * (unit.size ?? 1) - 1;
                    const centerY = (slotTops[index] ?? 0) + faceH / 2;
                    const covered = openIndex >= 0 && !isOpen && centerY >= bandTop && centerY < bandBottom;
                    return (
                      <li
                        key={unit.id}
                        className="relative"
                        style={{ height: u * (unit.size ?? 1), zIndex: isOpen || drag?.id === unit.id ? 30 : 1 }}
                      >
                        <motion.div
                          className="absolute inset-x-0 top-0"
                          style={{ height: faceH }}
                          animate={{
                            y: reduced ? 0 : offset,
                            filter: rack.openId && !isOpen ? "brightness(0.68) saturate(0.75)" : "brightness(1)",
                            scale: isOpen ? 1.02 : focusedId === unit.id ? 1.008 : 1,
                            opacity: reduced && !isOpen && rack.openId ? 0.85 : 1,
                          }}
                          transition={
                            drag?.id === unit.id
                              ? { duration: 0 }
                              : pickTransition(reduced, { type: "spring", stiffness: 300, damping: 26, mass: 1 })
                          }
                        >
                          <Lid
                            unit={unit}
                            status={status}
                            telemetry={telemetry}
                            geom={geom}
                            labels={labels}
                            accent={props.accent}
                            open={isOpen || (drag?.id === unit.id && drag.offset > 24)}
                            noteText={rack.noteFor(unit)}
                            cycleText={status === "restarting" ? labels.restarting : labels.powerCycle}
                            onPower={() => rack.powerCycle(unit)}
                          />
                          <Face
                            unit={unit}
                            status={status}
                            telemetry={telemetry}
                            geom={geom}
                            open={isOpen}
                            covered={covered}
                            labels={labels}
                            reduced={reduced}
                            hitRef={(el) => {
                              if (el) hitRefs.current.set(unit.id, el);
                              else hitRefs.current.delete(unit.id);
                            }}
                            onHitPointerDown={onPointerDown(unit.id)}
                            onHitClick={() => {
                              if (suppressClick.current) {
                                suppressClick.current = false;
                                return;
                              }
                              rack.setOpen(isOpen ? null : unit.id);
                            }}
                            onHitKeyDown={onKeyDown(index)}
                            onPower={() => rack.powerCycle(unit)}
                          />
                        </motion.div>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div
                aria-hidden
                className="absolute inset-x-0 bottom-2 h-[18px]"
                style={{
                  background: "linear-gradient(180deg, oklch(0 0 0 / 0.35), transparent 40%), oklch(0.19 0 0)",
                  borderRadius: "0 0 5px 5px",
                }}
              />
            </div>
            {[0, 1].map((side) => (
              <span
                key={side}
                aria-hidden
                className="absolute -bottom-[5px] h-[6px] w-7 rounded-b-[3px]"
                style={{ insetInlineStart: side === 0 ? 16 : undefined, insetInlineEnd: side === 1 ? 16 : undefined, background: "oklch(0.12 0 0)" }}
              />
            ))}
            {!compact && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-[6%] -bottom-[16px] h-[18px]"
                style={{ background: "radial-gradient(50% 55% at 50% 0, oklch(0 0 0 / 0.3), transparent)" }}
              />
            )}
          </motion.div>
        </div>

        <p id="server-rack-hint" className="mt-[18px] text-[13px] text-muted">
          <bdi>{labels.hint}</bdi>
        </p>
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {rack.announce}
      </p>
    </div>
  );
}

export default ServerRack;
