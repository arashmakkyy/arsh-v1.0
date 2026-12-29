import {
  memo,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { KeyDef } from "./layout";

export const KEYCAP_VARS = {
  "--kk-accent":
    "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.08), 0.63)) c h))",
  "--kk-board":
    "light-dark(var(--surface-muted), oklch(from var(--background) calc(l - 0.015) c h))",
  "--kk-board-border":
    "light-dark(oklch(0% 0 0 / 0.07), oklch(100% 0 0 / 0.07))",
  "--kk-housing":
    "light-dark(var(--neutral-5), oklch(from var(--neutral-11) calc(l - 0.04) c h))",
  "--kk-face-top":
    "light-dark(var(--neutral-0), oklch(from var(--neutral-11) calc(l + 0.14) c h))",
  "--kk-face-bottom":
    "light-dark(color-mix(in oklab, var(--neutral-2) 72%, var(--neutral-4)), oklch(from var(--neutral-11) calc(l + 0.105) c h))",
  "--kk-dish-top":
    "light-dark(var(--neutral-2), oklch(from var(--neutral-11) calc(l + 0.115) c h))",
  "--kk-dish-bottom":
    "light-dark(var(--neutral-1), oklch(from var(--neutral-11) calc(l + 0.145) c h))",
  "--kk-legend": "color-mix(in oklab, var(--foreground) 72%, var(--surface))",
  "--kk-legend-mod":
    "light-dark(color-mix(in oklab, var(--foreground) 52%, var(--surface)), color-mix(in oklab, var(--foreground) 68%, var(--surface)))",
  "--kk-shadow":
    "light-dark(oklch(0% 0 0 / 0.1), oklch(0% 0 0 / 0.4))",
  "--kk-edge":
    "light-dark(oklch(0% 0 0 / 0.09), oklch(100% 0 0 / 0.07))",
  "--kk-dish-edge":
    "light-dark(oklch(0% 0 0 / 0.1), oklch(0% 0 0 / 0.35))",
  "--kk-dish-light":
    "light-dark(oklch(100% 0 0 / 0.5), oklch(100% 0 0 / 0.05))",
} as CSSProperties;

export interface CapProps {
  def: KeyDef;
  accent: boolean;
  upper: boolean;
  register: (id: string, el: HTMLButtonElement | null) => void;
  onPress: (def: KeyDef, source: "pointer" | "button") => void;
  onRelease: (def: KeyDef) => void;
}

export const Cap = memo(function Cap({
  def,
  accent,
  upper,
  register,
  onPress,
  onRelease,
}: CapProps) {
  const legend =
    upper && /^[a-z]$/.test(def.label) ? def.label.toUpperCase() : def.label;
  const face = accent
    ? "linear-gradient(oklch(from var(--kk-accent) calc(l + 0.064) c h), var(--kk-accent))"
    : "linear-gradient(var(--kk-face-top), var(--kk-face-bottom))";
  const dish = accent
    ? "linear-gradient(oklch(from var(--kk-accent) calc(l - 0.043) c h), oklch(from var(--kk-accent) calc(l + 0.055) c h))"
    : "linear-gradient(var(--kk-dish-top), var(--kk-dish-bottom))";
  return (
    <button
      type="button"
      ref={(el) => register(def.id, el)}
      aria-label={def.aria}
      data-pressed="false"
      className="group relative shrink-0 cursor-pointer touch-none select-none rounded-[calc(var(--u)*0.2)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--kk-accent)] focus-visible:ring-offset-1"
      style={{
        width: `calc(var(--u) * ${def.w} + var(--u) * 0.14 * ${def.w - 1})`,
        height: "calc(var(--u) * 1.084)",
      }}
      onPointerDown={(e: ReactPointerEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        onPress(def, "pointer");
      }}
      onPointerUp={() => onRelease(def)}
      onPointerCancel={() => onRelease(def)}
      onClick={(e) => e.preventDefault()}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-[45%] rounded-full opacity-0 transition-opacity duration-700 group-data-[pressed=true]:opacity-100 group-data-[pressed=true]:duration-75 motion-reduce:duration-150"
        style={{
          background:
            "radial-gradient(closest-side, oklch(from var(--kk-accent) l c h / 0.3), transparent)",
        }}
      />
      <span
        aria-hidden
        className="absolute inset-x-0 top-[calc(var(--u)*0.085)] h-[var(--u)] rounded-[max(8px,calc(var(--u)*0.2))]"
        style={{
          background: "var(--kk-housing)",
          boxShadow:
            "0 1px 2px var(--kk-shadow), 0 calc(var(--u) * 0.068) calc(var(--u) * 0.17) var(--kk-shadow)",
        }}
      />
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-[var(--u)] rounded-[max(8px,calc(var(--u)*0.2))] transition-transform duration-200 [transition-timing-function:cubic-bezier(0.34,1.4,0.64,1)] group-data-[pressed=true]:translate-y-[calc(var(--u)*0.078)] group-data-[pressed=true]:duration-[35ms] group-data-[pressed=true]:[transition-timing-function:ease-out] motion-reduce:transition-none motion-reduce:group-data-[pressed=true]:translate-y-0"
        style={{
          background: face,
          boxShadow:
            "inset 0 0 0 1px var(--kk-edge), inset 0 calc(var(--u) * -0.07) 0 var(--kk-shadow)",
        }}
      >
        <span
          className="absolute inset-x-[calc(var(--u)*0.09)] top-[calc(var(--u)*0.05)] h-[calc(var(--u)*0.8)] rounded-[calc(var(--u)*0.156)]"
          style={{
            background: dish,
            boxShadow:
              "inset 0 1px 1.5px var(--kk-dish-edge), inset 0 -1px 0 var(--kk-dish-light)",
          }}
        />
        {legend ? (
          <span
            className={
              def.kind === "char"
                ? "absolute inset-0 grid place-items-center leading-none"
                : "absolute bottom-[calc(var(--u)*0.25)] start-[calc(var(--u)*0.22)] leading-none"
            }
            style={{
              fontSize:
                def.kind === "char"
                  ? "calc(var(--u) * 0.3)"
                  : "calc(var(--u) * 0.21)",
              color: accent
                ? "var(--accent-foreground, white)"
                : def.kind === "char"
                  ? "var(--kk-legend)"
                  : "var(--kk-legend-mod)",
            }}
          >
            {legend}
          </span>
        ) : null}
      </span>
    </button>
  );
});

