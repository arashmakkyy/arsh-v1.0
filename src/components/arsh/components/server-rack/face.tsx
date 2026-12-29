import { Power } from "lucide-react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { rand, type UnitTelemetry } from "./telemetry";
import { Middle } from "./middle";
import type { RackGeom, RequiredLabels, ServerRackLiveStatus, ServerRackUnit } from "./types";

const METAL =
  "linear-gradient(180deg, light-dark(oklch(0.905 0 0), oklch(0.31 0 0)), light-dark(oklch(0.815 0 0), oklch(0.23 0 0)) 42%, light-dark(oklch(0.735 0 0), oklch(0.19 0 0)) 78%, light-dark(oklch(0.78 0 0), oklch(0.21 0 0)))";
const BRUSHED =
  "repeating-linear-gradient(180deg, oklch(1 0 0 / 0.05) 0 1px, transparent 1px 3px), repeating-linear-gradient(180deg, oklch(0 0 0 / 0.045) 0 1px, transparent 1px 4px)";

function Screw({ size, angle }: { size: number; angle: number }) {
  return (
    <span
      aria-hidden
      className="relative block shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        background:
          "radial-gradient(circle at 38% 32%, light-dark(oklch(0.97 0 0), oklch(0.55 0 0)), light-dark(oklch(0.72 0 0), oklch(0.32 0 0)) 62%, light-dark(oklch(0.52 0 0), oklch(0.2 0 0)))",
        boxShadow: "inset 0 0 0 1px oklch(0 0 0 / 0.18), 0 1px 1px oklch(1 0 0 / 0.25)",
      }}
    >
      <span
        className="absolute inset-x-[18%] top-1/2 h-[1.5px] -translate-y-1/2 rounded-full"
        style={{ background: "oklch(0 0 0 / 0.42)", transform: `translateY(-50%) rotate(${angle}deg)` }}
      />
    </span>
  );
}

function Ear({ geom, size, seed, end }: { geom: RackGeom; size: 1 | 2; seed: number; end?: boolean }) {
  const ear = Math.max(13, 26 * geom.k * 0.92);
  const screw = Math.max(8, 12 * geom.k);
  return (
    <span
      aria-hidden
      className="absolute inset-y-0 flex flex-col items-center justify-center"
      style={{
        width: ear,
        insetInlineStart: end ? undefined : 0,
        insetInlineEnd: end ? 0 : undefined,
        background: `linear-gradient(${end ? "270deg" : "90deg"}, oklch(0 0 0 / 0.14), transparent 70%)`,
        borderInlineEnd: end ? undefined : "1px solid oklch(0 0 0 / 0.14)",
        borderInlineStart: end ? "1px solid oklch(0 0 0 / 0.14)" : undefined,
        gap: size === 2 ? geom.u * 0.34 : 0,
      }}
    >
      <Screw size={screw} angle={Math.round(rand(seed, end ? 7 : 5) * 160 - 80)} />
      {size === 2 && (
        <>
          <span
            className="absolute top-1/2 w-[4px] -translate-y-1/2 rounded-full opacity-80"
            style={{
              height: geom.u * 0.72,
              background:
                "linear-gradient(90deg, light-dark(oklch(0.6 0 0), oklch(0.3 0 0)), light-dark(oklch(0.97 0 0), oklch(0.6 0 0)) 42%, light-dark(oklch(0.78 0 0), oklch(0.4 0 0)) 64%, light-dark(oklch(0.55 0 0), oklch(0.26 0 0)))",
              boxShadow: "0 1px 2px oklch(0 0 0 / 0.3)",
            }}
          />
          <Screw size={screw} angle={Math.round(rand(seed, end ? 8 : 6) * 160 - 80)} />
        </>
      )}
    </span>
  );
}

export interface FaceProps {
  unit: ServerRackUnit;
  status: ServerRackLiveStatus;
  telemetry: UnitTelemetry;
  geom: RackGeom;
  open: boolean;
  /** Face centre sits under the open drawer: controls disabled, hidden from AT. */
  covered?: boolean;
  labels: RequiredLabels;
  reduced: boolean;
  hitRef: (el: HTMLButtonElement | null) => void;
  onHitPointerDown: (e: ReactPointerEvent) => void;
  onHitClick: () => void;
  onHitKeyDown: (e: React.KeyboardEvent) => void;
  onPower: () => void;
}

export function Face(p: FaceProps) {
  const { unit, status, telemetry, geom, labels } = p;
  const size = unit.size ?? 1;
  const ear = Math.max(13, 26 * geom.k * 0.92);
  const ring = Math.max(19, 23 * geom.k + 2);
  const labelX = ear + 62 * geom.k + (geom.compact ? 8 : 0);
  const readout =
    status === "error" ? labels.fault : status === "restarting" ? labels.boot : `${Math.round(telemetry.cpu * 100)}%`;
  const ringColor =
    status === "error"
      ? "oklch(from var(--tone-amber) 0.72 0.1 h)"
      : status === "restarting"
        ? "oklch(from var(--accent) 0.72 0.09 h)"
        : "oklch(from var(--tone-green) 0.7 0.085 152)";
  return (
    <div
      aria-hidden={p.covered || undefined}
      className="relative h-full w-full overflow-hidden rounded-[3px]"
      style={{
        background: METAL,
        boxShadow: p.open
          ? "inset 0 1px 0 oklch(1 0 0 / 0.65), inset 0 -1px 0 oklch(0 0 0 / 0.22), 0 18px 28px oklch(0 0 0 / 0.35)"
          : "inset 0 1px 0 oklch(1 0 0 / 0.5), inset 0 -1px 0 oklch(0 0 0 / 0.28)",
      }}
    >
      <span aria-hidden className="absolute inset-0" style={{ background: BRUSHED }} />
      {p.open && <span aria-hidden className="absolute inset-0 bg-white/15 dark:bg-white/10" />}
      <Ear geom={geom} size={size} seed={telemetry.seed} />
      <Ear geom={geom} size={size} seed={telemetry.seed} end />
      <span
        aria-hidden
        className="absolute top-1/2 grid -translate-y-1/2 place-items-center rounded-full"
        style={{
          width: ring,
          height: ring,
          insetInlineStart: ear + 7 * geom.k,
          border: `2px solid ${ringColor}`,
          boxShadow: "inset 0 0 3px oklch(0 0 0 / 0.15)",
          opacity: status === "restarting" ? 0.65 : 1,
        }}
      />
      <button
        type="button"
        disabled={p.covered}
        aria-label={labels.powerCycleUnit(unit.name)}
        aria-disabled={status === "restarting" || undefined}
        onClick={(e) => {
          e.stopPropagation();
          if (status !== "restarting") p.onPower();
        }}
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute top-1/2 z-20 grid -translate-y-1/2 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]"
        style={{
          width: ring - 7,
          height: ring - 7,
          insetInlineStart: ear + 7 * geom.k + 3.5,
          background:
            "radial-gradient(circle at 42% 34%, light-dark(oklch(0.98 0 0), oklch(0.5 0 0)), light-dark(oklch(0.83 0 0), oklch(0.34 0 0)) 55%, light-dark(oklch(0.6 0 0), oklch(0.22 0 0)))",
          color: "light-dark(oklch(0.46 0 0), oklch(0.72 0 0))",
          boxShadow: "inset 0 0 0 1px oklch(0 0 0 / 0.16), 0 1px 2px oklch(0 0 0 / 0.25)",
        }}
      >
        <Power size={Math.max(9, 11 * geom.k)} strokeWidth={2} aria-hidden />
      </button>
      {[0, 1].map((i) => (
        <span
          key={i}
          aria-hidden
          className="absolute top-1/2 size-[6px] -translate-y-1/2 rounded-full"
          style={{
            insetInlineStart: ear + 7 * geom.k + ring + 6 + i * 11,
            background:
              status === "restarting"
                ? "oklch(0.35 0 0)"
                : i === 0
                  ? status === "error"
                    ? "oklch(from var(--tone-amber) 0.72 0.11 h)"
                    : "oklch(from var(--tone-green) 0.7 0.09 152)"
                  : "oklch(from var(--accent) 0.72 0.09 h)",
            boxShadow: "none",
            opacity:
              status === "restarting"
                ? 0.35
                : i === 0
                  ? status === "error"
                    ? 0.55 + telemetry.blink[0] * 0.45
                    : 0.95
                  : 0.2 + telemetry.blink[1] * (0.25 + telemetry.cpu * 0.75),
          }}
        />
      ))}
      <span
        className="absolute top-1/2 flex -translate-y-1/2 flex-col justify-center"
        style={{ insetInlineStart: labelX, maxWidth: geom.w * 0.2 }}
      >
        <bdi
          dir="ltr"
          className="truncate text-start font-medium leading-[1.15]"
          style={{ fontSize: size === 2 ? 13 : 12, color: "light-dark(oklch(0.29 0 0), oklch(0.8 0 0))" }}
        >
          {unit.name}
        </bdi>
        {unit.role && !geom.compact && (
          <span
            className="truncate text-start leading-[1.15]"
            style={{ fontSize: 12, color: "light-dark(oklch(0.46 0 0), oklch(0.58 0 0))" }}
          >
            <bdi dir="ltr">{unit.role}</bdi>
          </span>
        )}
      </span>
      <Middle unit={unit} geom={geom} telemetry={telemetry} status={status} reduced={p.reduced} />
      <span
        aria-hidden
        className="absolute top-1/2 grid -translate-y-1/2 place-items-center rounded-[4px] px-1.5 text-xs font-medium tabular-nums"
        style={{
          width: size === 2 ? 46 : 40,
          height: 22,
          insetInlineEnd: ear + 11 * geom.k,
          background: "linear-gradient(180deg, oklch(0.22 0 0), oklch(0.13 0 0))",
          color:
            status === "error"
              ? "oklch(from var(--tone-amber) 0.76 0.15 h)"
              : status === "restarting"
                ? "oklch(0.78 0 0)"
                : "oklch(from var(--accent) 0.82 0.09 h)",
          boxShadow: "inset 0 1px 3px oklch(0 0 0 / 0.8), 0 1px 0 oklch(1 0 0 / 0.3)",
        }}
      >
        <bdi dir="ltr">{readout}</bdi>
      </span>
      <button
        ref={p.hitRef}
        type="button"
        disabled={p.covered}
        aria-expanded={p.open}
        aria-controls={`server-rack-lid-${unit.id}`}
        aria-describedby="server-rack-hint"
        aria-label={[unit.name, unit.role, labels.statusWord(status)].filter(Boolean).join(", ")}
        onPointerDown={p.onHitPointerDown}
        onClick={p.onHitClick}
        onKeyDown={p.onHitKeyDown}
        className="absolute inset-0 z-10 cursor-pointer touch-pan-y rounded-[3px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--focus-outline)]"
      />
    </div>
  );
}
