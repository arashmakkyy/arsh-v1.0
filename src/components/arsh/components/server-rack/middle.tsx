import { motion } from "motion/react";
import { rand, type UnitTelemetry } from "./telemetry";
import type { RackGeom, ServerRackLiveStatus, ServerRackUnit } from "./types";

const DARK_SLOT = "linear-gradient(180deg, oklch(0.1 0 0), oklch(0.19 0 0))";

export function Middle({ unit, geom, telemetry, status, reduced }: {
  unit: ServerRackUnit;
  geom: RackGeom;
  telemetry: UnitTelemetry;
  status: ServerRackLiveStatus;
  reduced: boolean;
}) {
  const kind = unit.kind ?? "server";
  const size = unit.size ?? 1;
  const ear = Math.max(13, 26 * geom.k * 0.92);
  const readoutW = size === 2 ? 46 : 40;
  const endInset = ear + readoutW + 21 * geom.k;
  const startFrac = kind === "switch" ? 0.328 : kind === "storage" ? 0.31 : size === 2 ? 0.325 : 0.283;
  const style = {
    insetInlineStart: Math.max(geom.w * startFrac, ear + 118 * geom.k),
    insetInlineEnd: endInset,
  } as const;
  if (kind === "switch") {
    return (
      <span aria-hidden className="absolute top-1/2 grid -translate-y-1/2 grid-cols-12" style={{ ...style, gap: 2.5 * geom.k }}>
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} className="relative block rounded-[1.5px]" style={{ height: 11 * geom.k + 1.5, background: DARK_SLOT, boxShadow: "inset 0 1px 2px oklch(0 0 0 / 0.7), 0 1px 0 oklch(1 0 0 / 0.3)" }}>
            <span
              className="absolute bottom-[2px] start-1/2 size-[3px] -translate-x-1/2 rounded-full rtl:translate-x-1/2"
              style={{
                background: i % 5 === 0 ? "oklch(from var(--tone-green) 0.7 0.09 152)" : "oklch(from var(--accent) 0.72 0.09 h)",
                opacity: status === "restarting" ? 0.15 : 0.25 + rand(telemetry.seed, i, 31) * 0.75,
              }}
            />
          </span>
        ))}
      </span>
    );
  }
  if (kind === "storage") {
    return (
      <span aria-hidden className="absolute top-1/2 grid -translate-y-1/2 grid-cols-6" style={{ ...style, gap: 3 * geom.k }}>
        {Array.from({ length: 12 }, (_, i) => (
          <span
            key={i}
            className="relative block rounded-[2px]"
            style={{
              height: geom.u * 0.755,
              background: "linear-gradient(180deg, oklch(0.32 0 0), oklch(0.2 0 0))",
              boxShadow: "inset 0 1px 0 oklch(1 0 0 / 0.14), inset 0 -6px 8px oklch(0 0 0 / 0.45)",
            }}
          >
            <span className="absolute inset-x-[14%] top-[38%] border-t border-dotted" style={{ borderColor: "oklch(1 0 0 / 0.22)" }} />
            <span
              className="absolute bottom-[18%] start-1/2 size-[3px] -translate-x-1/2 rounded-full rtl:translate-x-1/2"
              style={{ background: "oklch(from var(--accent) 0.72 0.09 h)", opacity: status === "restarting" ? 0.12 : 0.3 + rand(telemetry.seed, i, 41) * 0.7 }}
            />
          </span>
        ))}
      </span>
    );
  }
  if (size === 2) {
    const fan = geom.u * 1.67;
    return (
      <span
        aria-hidden
        className="absolute top-1/2 -translate-y-1/2 overflow-hidden rounded-[3px]"
        style={{ ...style, height: geom.u * 1.5, background: "radial-gradient(at 50% 45%, oklch(0.25 0 0), oklch(0.09 0 0) 78%)", boxShadow: "inset 0 2px 8px oklch(0 0 0 / 0.75), 0 1px 0 oklch(1 0 0 / 0.28)" }}
      >
        {[0.24, 0.76].map((fx) => (
          <motion.span
            key={fx}
            className="absolute top-1/2 block rounded-full"
            style={{
              width: fan,
              height: fan,
              insetInlineStart: `calc(${fx * 100}% - ${fan / 2}px)`,
              marginTop: -fan / 2,
              background:
                "repeating-conic-gradient(oklch(0.34 0 0) 0deg, oklch(0.22 0 0) 20deg, oklch(0.12 0 0) 34deg, oklch(0.12 0 0) 64deg, oklch(0.34 0 0) 72deg)",
              maskImage: "radial-gradient(circle, transparent 0 12%, black 13% 68%, transparent 72%)",
              WebkitMaskImage: "radial-gradient(circle, transparent 0 12%, black 13% 68%, transparent 72%)",
              opacity: 0.55,
            }}
            animate={reduced || status === "restarting" ? { rotate: 0 } : { rotate: 360 }}
            transition={{ duration: Math.max(0.7, 2.6 - telemetry.cpu * 1.9), repeat: Infinity, ease: "linear" }}
          />
        ))}
        <span
          className="absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(circle, oklch(0 0 0 / 0.85) 1.1px, transparent 1.6px)",
            backgroundSize: "5px 5px",
          }}
        />
      </span>
    );
  }
  if (geom.w < 380) return null;
  return (
    <span
      aria-hidden
      className="absolute top-1/2 -translate-y-1/2 rounded-[2px]"
      style={{
        ...style,
        height: 23 * geom.k + 3,
        background:
          "repeating-linear-gradient(90deg, oklch(0.19 0 0) 0 2.5px, oklch(1 0 0 / 0.45) 2.5px 3.5px, transparent 3.5px 6px)",
        boxShadow: "inset 0 1px 3px oklch(0 0 0 / 0.35)",
      }}
    />
  );
}

