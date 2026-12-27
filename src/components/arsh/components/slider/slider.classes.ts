// Tailwind utility map generated for this Arsh UI item. Do not edit by hand.
const styles: Record<string, string> = {
  root: "arsh-slider-root [--slider-thumb:22px] [--slider-track:6px] [display:grid] [width:100%] [min-width:0] [color:var(--foreground)] [font-size:var(--text-sm)] [line-height:var(--leading-body)] [letter-spacing:var(--tracking-body)] [user-select:none] [-webkit-user-select:none] [&[data-dragging]]:[cursor:grabbing] [&[data-disabled]]:[opacity:.5]",
  header: "arsh-slider-header [display:flex] [min-width:0] [align-items:baseline] [justify-content:space-between] [gap:var(--space-4)]",
  label: "arsh-slider-label [min-width:0] [font-weight:500]",
  readout: "arsh-slider-readout [display:inline-flex] [flex:none] [align-items:center] [gap:.3em] [color:var(--text-secondary)] [font-variant-numeric:tabular-nums] [white-space:nowrap]",
  dash: "arsh-slider-dash [color:var(--text-muted)]",
  body: "arsh-slider-body [display:grid] [grid-template-columns:auto_minmax(0,1fr)_auto] [align-items:center]",
  start: "arsh-slider-start [display:flex] [grid-area:1_/_1] [margin-inline-end:var(--space-3)]",
  end: "arsh-slider-end [display:flex] [grid-area:1_/_3] [margin-inline-start:var(--space-3)]",
  control: "arsh-slider-control [position:relative] [grid-area:1_/_2] [height:var(--control-height-md)] [cursor:pointer] [touch-action:pan-y] [-webkit-tap-highlight-color:transparent] [.arsh-slider-root[data-dragging]_&]:[cursor:grabbing] [.arsh-slider-root[data-disabled]_&]:[cursor:not-allowed]",
  track: "arsh-slider-track [position:absolute] [top:50%] [inset-inline-end:calc(var(--slider-thumb)_/_2)] [inset-inline-start:calc(var(--slider-thumb)_/_2)] [height:var(--slider-track)] [margin-top:calc(var(--slider-track)_/_-2)] [border-radius:var(--radius-pill)] [background:var(--control-track)]",
  fill: "arsh-slider-fill [position:absolute] [inset:0] [border-radius:inherit] [background:var(--control-fill)]",
  tick: "arsh-slider-tick [position:absolute] [top:50%] [width:4px] [height:4px] [margin-block:-2px_0] [margin-inline:-2px_0] [border-radius:var(--radius-pill)] [background:color-mix(in_oklab,var(--foreground)_30%,transparent)] [.arsh-slider-fill_&]:[background:color-mix(in_oklab,var(--control-glyph)_60%,transparent)]",
  thumbs: "arsh-slider-thumbs [position:absolute] [inset-block:0] [inset-inline:calc(var(--slider-thumb)_/_2)] [container-type:inline-size] [pointer-events:none]",
  thumbLayer: "arsh-slider-thumbLayer [position:absolute] [inset:0]",
  thumb: 'arsh-slider-thumb [position:absolute] [top:50%] [inset-inline-end:0] [box-sizing:border-box] [width:var(--slider-thumb)] [height:var(--slider-thumb)] [translate:50%_-50%] [border:0] [border-radius:var(--radius-pill)] [background:var(--control-thumb)] [box-shadow:var(--control-thumb-shadow)] [pointer-events:auto] [cursor:grab] [transition:box-shadow_var(--duration-fast)_var(--ease-standard)] [&::after]:[content:""] [&::after]:[position:absolute] [&::after]:[inset:-11px] [&::after]:[border-radius:inherit] [.arsh-slider-root[data-dragging]_&]:[cursor:grabbing] [.arsh-slider-root[data-disabled]_&]:[cursor:not-allowed] motion-reduce:[transition:none]',
  bubbleAnchor: "arsh-slider-bubbleAnchor [--edge:calc(var(--slider-thumb)_/_2)] [--x:calc(var(--at,0)_*_1cqw)] [position:absolute] [inset-inline-end:0] [bottom:calc(50%_+_var(--slider-thumb)_/_2_+_8px)] [display:flex] [translate:clamp(calc(100%_-_var(--edge)_-_var(--x)),50%,calc(100cqw_+_var(--edge)_-_var(--x)))_0] [pointer-events:none] [@media(pointer:coarse)]:[bottom:calc(50%_+_var(--slider-thumb)_/_2_+_18px)]",
  bubble: "arsh-slider-bubble [display:inline-flex] [min-height:1.75rem] [align-items:center] [padding-block:0] [padding-inline:var(--space-3)] [border:1px_solid_color-mix(in_oklab,var(--background)_14%,var(--foreground))] [border-radius:var(--radius-pill)] [background:var(--foreground)] [color:var(--background)] [box-shadow:var(--shadow-raised)] [font-size:var(--text-sm)] [font-weight:500] [white-space:nowrap] [transform-origin:50%_100%]",
  marks: "arsh-slider-marks [position:relative] [grid-area:2_/_2] [height:1.25rem] [margin-block:calc(var(--space-1)_*_-1)_0] [margin-inline:calc(var(--slider-thumb)_/_2)] [color:var(--text-muted)] [font-size:var(--text-xs)] [font-variant-numeric:tabular-nums]",
  markLabel: "arsh-slider-markLabel [position:absolute] [top:0] [translate:-50%_0] [white-space:nowrap] [cursor:pointer] [transition:color_var(--duration-fast)_var(--ease-standard)] [&[data-edge=start]]:[translate:max(-50%,calc(var(--slider-thumb)_/_-2))_0] [&[data-edge=end]]:[translate:min(-50%,calc(-100%_+_var(--slider-thumb)_/_2))_0] [&[data-on]]:[color:var(--text-secondary)] [@media(hover:hover)_and_(pointer:fine)]:[&:hover]:[color:var(--foreground)] [.arsh-slider-root[data-disabled]_&]:[cursor:not-allowed] motion-reduce:[transition:none]",
  number: "arsh-slider-number [display:inline-flex] [align-items:center] [white-space:nowrap] [font-variant-numeric:tabular-nums]",
  column: "arsh-slider-column [--feather:.2em] [position:relative] [display:inline-block] [overflow-x:visible] [overflow-y:clip] [margin-block:calc(var(--feather)_*_-1)] [padding-block:var(--feather)] [mask-image:linear-gradient(to_bottom,transparent,#000_calc(var(--feather)_*_1.5),#000_calc(100%_-_var(--feather)_*_1.5),transparent)]",
  sizer: "arsh-slider-sizer [visibility:hidden]",
  glyph: "arsh-slider-glyph [position:absolute] [inset-block:var(--feather)] [inset-inline:0] [text-align:center]",
  symbol: "arsh-slider-symbol [display:inline-block] [overflow-x:clip] [white-space:pre]",
};

export default styles;
