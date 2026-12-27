// Tailwind utility map generated for this Arsh UI item. Do not edit by hand.
const styles: Record<string, string> = {
  root: "arsh-ruler-slider-root [--ruler-height:4.5rem] [--tick:color-mix(in_oklab,var(--foreground)_20%,transparent)] [--tick-major:color-mix(in_oklab,var(--foreground)_48%,transparent)] [display:grid] [width:100%] [min-width:0] [justify-items:center] [gap:var(--space-1)] [color:var(--foreground)] [font-size:var(--text-sm)] [line-height:var(--leading-body)] [letter-spacing:var(--tracking-body)] [user-select:none] [-webkit-user-select:none] [&[data-disabled]]:[opacity:.5]",
  label: "arsh-ruler-slider-label [color:var(--text-secondary)]",
  readout: "arsh-ruler-slider-readout [display:inline-flex] [align-items:baseline] [gap:.3em] [margin-bottom:var(--space-3)] [font-size:var(--text-2xl)] [font-weight:500] [line-height:1.1] [font-variant-numeric:tabular-nums]",
  unit: "arsh-ruler-slider-unit [color:var(--text-secondary)] [font-size:var(--text-base)]",
  viewport: "arsh-ruler-slider-viewport [position:relative] [width:100%] [height:var(--ruler-height)] [overflow:hidden] [border:1px_solid_var(--border)] [border-radius:var(--radius-control)] [background:var(--surface)] [cursor:grab] [outline:none] [touch-action:pan-y] [-webkit-tap-highlight-color:transparent] [.arsh-ruler-slider-root[data-dragging]_&]:[cursor:grabbing] [.arsh-ruler-slider-root[data-disabled]_&]:[cursor:not-allowed]",
  fade: "arsh-ruler-slider-fade [position:absolute] [inset:0] [mask-image:linear-gradient(to_right,transparent,#000_22%,#000_78%,transparent)]",
  tape: "arsh-ruler-slider-tape [position:absolute] [top:0] [bottom:0] [inset-inline-start:calc(50%_-_.5px)] [will-change:transform]",
  ticks: "arsh-ruler-slider-ticks [position:absolute] [top:0] [inset-inline-end:0] [inset-inline-start:0] [height:1.75rem] [background-image:linear-gradient(to_right,var(--tick-major)_0_1px,transparent_1px),linear-gradient(to_right,var(--tick)_0_1px,transparent_1px),linear-gradient(to_right,var(--tick)_0_1px,transparent_1px)] [background-repeat:repeat-x] [background-size:var(--major)_1.75rem,var(--half)_1.25rem,var(--spacing)_.75rem]",
  tickLabel: "arsh-ruler-slider-tickLabel [position:absolute] [top:2.25rem] [translate:-50%_0] [color:var(--text-muted)] [font-size:var(--text-xs)] [font-variant-numeric:tabular-nums] [white-space:nowrap] [pointer-events:none]",
  needle: "arsh-ruler-slider-needle [position:absolute] [top:0] [inset-inline-start:calc(50%_-_1px)] [width:2px] [height:2.25rem] [border-start-start-radius:0] [border-start-end-radius:0] [border-end-end-radius:var(--radius-pill)] [border-end-start-radius:var(--radius-pill)] [background:var(--accent)] [pointer-events:none]",
  rolling: "arsh-ruler-slider-rolling [display:inline-flex]",
  column: "arsh-ruler-slider-column [position:relative] [display:inline-block] [height:1.1em] [overflow:hidden] [mask-image:linear-gradient(to_bottom,transparent,#000_10%,#000_90%,transparent)]",
  sizer: "arsh-ruler-slider-sizer [display:block] [visibility:hidden]",
  strip: "arsh-ruler-slider-strip [position:absolute] [top:0] [inset-inline-end:0] [inset-inline-start:0] [display:flex] [flex-direction:column] [text-align:center] [transform:translateY(calc(var(--digit)_*_-1.1em))] [transition:transform_var(--duration-standard)_var(--ease-standard)] [&_>_span]:[height:1.1em] motion-reduce:[transition:none]",
  symbol: "arsh-ruler-slider-symbol [display:inline-block] [overflow:hidden] [white-space:pre]",
};

export default styles;
