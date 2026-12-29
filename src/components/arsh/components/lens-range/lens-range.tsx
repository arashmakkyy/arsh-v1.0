import { useEffect } from "react";
import { accentBg, LensBubbles } from "./bubbles";
import type { LensRangeProps } from "./types";
import { useLensRange } from "./use-lens-range";

export type { LensRangePreset, LensRangeProps } from "./types";

const mutedText =
  "text-[light-dark(oklch(from_var(--foreground)_52%_0_0),oklch(from_var(--foreground)_67%_0_0))]";
const mutedBg =
  "bg-[light-dark(oklch(from_var(--foreground)_52%_0_0),oklch(from_var(--foreground)_67%_0_0))]";

/**
 * A two-thumb range on a fine scale that works like a magnifying lens.
 * Ticks near a thumb spread apart and swell like icons in a dock, more
 * while it is hovered and most while it is dragged, and the ticks inside
 * the range take the accent. Presets are soft detents: a dragged thumb is
 * drawn in, held, and has to be pulled free. Value bubbles follow the
 * thumbs on a trailing spring, stretch to fit their text and fuse into
 * one pill when they meet.
 */
export function LensRange(props: LensRangeProps) {
  const {
    label = "Range", min = 0, max = 100, step = 1, presets = [],
    format = (v: number) => String(Math.round(v)),
    thumbLabels, accent, name, disabled = false, className = "", style,
  } = props;
  const m = useLensRange(props);
  const { value, els } = m;
  const gap = (props.minStepsBetweenThumbs ?? 0) * step;
  const texts: [string, string, string] = [
    format(value[0]),
    format(value[1]),
    value[0] === value[1] ? format(value[0]) : `${format(value[0])} – ${format(value[1])}`,
  ];

  useEffect(() => {
    m.setTextWidths([
      els.texts[0]?.offsetWidth ?? 32,
      els.texts[1]?.offsetWidth ?? 32,
      els.texts[2]?.offsetWidth ?? 72,
    ]);
    m.setPresetWidths(presets.map((_, i) => els.presetBtns[i]?.offsetWidth ?? 48));
    // Measure after every render; widths only change with text or font.
  });

  return (
    <div
      ref={m.rootRef}
      role="group"
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={`relative select-none text-[13px] text-foreground ${disabled ? "opacity-50" : ""} ${className}`}
      style={{ "--lens-accent": accent ?? "var(--control-on)", ...style } as React.CSSProperties}
    >
      <span className="block font-medium leading-[1.45]">{label}</span>
      <LensBubbles els={els} texts={texts} />
      <div className="mx-3.5">
        <div
          ref={m.scaleRef}
          className={`relative mt-1.5 h-[68px] touch-pan-y ${disabled ? "" : m.dragThumb >= 0 ? "cursor-grabbing" : "cursor-grab"}`}
          onPointerDown={m.onScalePointerDown}
          onPointerMove={m.onScalePointerMove}
          onPointerUp={m.endDrag}
          onPointerCancel={m.endDrag}
          onPointerLeave={m.onScalePointerLeave}
        >
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-10">
            {Array.from({ length: m.tickCount }, (_, i) => (
              <span
                key={i}
                ref={(el) => { els.ticks[i] = el; }}
                className="absolute bottom-0 start-0 h-2.5 w-0.5 origin-bottom rounded-full bg-[light-dark(oklch(from_var(--foreground)_88.5%_0_0),oklch(from_var(--foreground)_33%_0_0))] will-change-transform"
              >
                <span
                  ref={(el) => { els.ticksOn[i] = el; }}
                  className={`absolute inset-0 rounded-full opacity-0 ${accentBg}`}
                />
              </span>
            ))}
          </div>
          <span aria-hidden="true" className="absolute inset-x-0 top-[53px] h-0.5 rounded-full bg-[var(--control-track)]" />
          <span
            aria-hidden="true"
            ref={(el) => { els.fill = el; }}
            className={`absolute start-0 top-[53px] h-0.5 w-full origin-[0%_50%] rounded-full will-change-transform rtl:origin-[100%_50%] ${accentBg}`}
          />
          {presets.map((preset) => (
            <span
              key={preset.label}
              aria-hidden="true"
              className={`absolute top-[52px] h-1 w-1 -translate-x-1/2 rounded-full rtl:translate-x-1/2 ${mutedBg}`}
              style={{ insetInlineStart: m.valueToAxis(preset.value) }}
            />
          ))}
          {[0, 1].map((i) => (
            <div
              key={i}
              ref={(el) => { els.knobs[i] = el; }}
              role="slider"
              tabIndex={disabled ? -1 : 0}
              aria-label={thumbLabels?.[i] ?? `${label}, ${i === 0 ? "minimum" : "maximum"}`}
              aria-orientation="horizontal"
              aria-valuemin={i === 0 ? min : value[0] + gap}
              aria-valuemax={i === 0 ? value[1] - gap : max}
              aria-valuenow={value[i]!}
              aria-valuetext={format(value[i]!)}
              aria-disabled={disabled || undefined}
              onKeyDown={m.onKnobKeyDown(i)}
              onFocus={() => m.onKnobFocus(i)}
              onBlur={m.onKnobBlur}
              className="group absolute start-0 top-[43px] h-[22px] w-[22px] rounded-full outline-none will-change-transform"
            >
              <span aria-hidden="true" className="absolute -inset-[11px] rounded-full" />
              <span
                aria-hidden="true"
                className={`absolute inset-0 rounded-full bg-control-thumb shadow-[var(--control-thumb-shadow)] transition-transform duration-150 group-focus-visible:shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_55%,transparent),var(--control-thumb-shadow)] ${m.dragThumb === i ? "scale-110" : ""}`}
              />
            </div>
          ))}
        </div>
        {presets.length > 0 && (
          <div className="relative mt-2 h-[22px]">
            {presets.map((preset, i) => (
              <button
                key={preset.label}
                ref={(el) => { els.presetBtns[i] = el; }}
                type="button"
                disabled={disabled}
                aria-label={`${preset.label}, ${format(preset.value)}`}
                onClick={() => m.choosePreset(i)}
                className={`absolute start-0 top-0 h-[22px] whitespace-nowrap rounded-full px-1 text-xs leading-[22px] outline-none transition-colors will-change-transform hover:text-foreground focus-visible:text-foreground focus-visible:shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_35%,transparent)] ${mutedText}`}
              >
                <span
                  aria-hidden="true"
                  ref={(el) => { els.dots[i] = el; }}
                  className={`absolute -start-1 top-1/2 h-1 w-1 -translate-y-1/2 rounded-full opacity-0 ${accentBg}`}
                />
                <bdi>{preset.label}</bdi>
              </button>
            ))}
          </div>
        )}
      </div>
      {name && (
        <>
          <input type="hidden" name={name} value={value[0]} />
          <input type="hidden" name={name} value={value[1]} />
        </>
      )}
    </div>
  );
}
