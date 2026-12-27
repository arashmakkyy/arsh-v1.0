// Tailwind utility map generated for this Arsh UI item. Do not edit by hand.
const styles: Record<string, string> = {
  figure: "arsh-gauge-figure [display:grid] [justify-items:center] [min-width:0] [gap:10px] [margin:0] [text-align:center] [&_figcaption]:[display:grid] [&_figcaption]:[gap:3px] [&_figcaption]:[min-width:0] [&_strong]:[font-size:var(--text-sm)] [&_strong]:[font-weight:500]",
  detail: "arsh-gauge-detail [color:var(--text-muted)] [font-size:var(--text-xs)] [font-variant-numeric:tabular-nums]",
  accent: "arsh-gauge-accent [--gauge-color:var(--accent)] [--gauge-text:var(--accent-strong)]",
  success: "arsh-gauge-success [--gauge-color:var(--success)] [--gauge-text:var(--success)]",
  warning: "arsh-gauge-warning [--gauge-color:var(--warning)] [--gauge-text:var(--warning)]",
  danger: "arsh-gauge-danger [--gauge-color:var(--danger)] [--gauge-text:var(--danger)]",
  visual: "arsh-gauge-visual [position:relative] [width:min(100%,176px)] [aspect-ratio:100_/_90] [&_svg]:[display:block] [&_svg]:[width:100%] [&_svg]:[height:100%] [&_svg]:[overflow:visible]",
  track: "arsh-gauge-track [fill:none] [stroke-width:9] [stroke-linecap:round] [transition:stroke_var(--duration-standard)_var(--ease-standard)] [stroke:color-mix(in_oklab,var(--gauge-color)_13%,transparent)] motion-reduce:[transition:none]",
  arc: "arsh-gauge-arc [fill:none] [stroke-width:9] [stroke-linecap:round] [transition:stroke_var(--duration-standard)_var(--ease-standard)] [stroke:var(--gauge-color)] motion-reduce:[transition:none]",
  readout: "arsh-gauge-readout [position:absolute] [top:0] [inset-inline-start:0] [display:grid] [width:100%] [aspect-ratio:1] [place-content:center] [justify-items:center] [gap:4px] [pointer-events:none]",
  number: "arsh-gauge-number [position:relative] [display:inline-flex] [align-items:baseline] [color:var(--foreground)] [font-family:var(--font-display)] [font-size:var(--text-3xl)] [font-weight:500] [letter-spacing:var(--tracking-display)] [line-height:1] [font-variant-numeric:tabular-nums]",
  digits: "arsh-gauge-digits [display:inline-flex] [justify-content:flex-end] [white-space:nowrap]",
  unit: "arsh-gauge-unit [margin-inline-start:1px] [color:var(--text-secondary)] [font-family:var(--font-body)] [font-size:.5em] [letter-spacing:0]",
  sizer: "arsh-gauge-sizer [position:absolute] [top:0] [inset-inline-start:0] [visibility:hidden] [white-space:nowrap] [pointer-events:none]",
  status: "arsh-gauge-status [min-width:100px] [min-height:1.4em] [color:var(--gauge-text)] [font-size:var(--text-xs)] [font-weight:500] [line-height:1.4] [transition:color_var(--duration-standard)_var(--ease-standard)] motion-reduce:[transition:none]",
  swap: "arsh-gauge-swap [position:relative] [display:block]",
  text: "arsh-gauge-text [.arsh-gauge-swap_>_&]:[display:inline-block]",
};

export default styles;
